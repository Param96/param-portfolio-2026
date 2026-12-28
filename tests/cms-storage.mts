// Run by cms-database.test.mjs under the server's own import rules. A pretend R2 stands in for the real one.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const { FILE_KEY, storage, storageHealth } = await import("../src/lib/cms/storage");
for (const bad of ["../.env.local", "media/../../x.webp", "media/x.svg", "media/x.html", "media/A b.webp", "/media/x.webp", "other/x.webp", "media/.webp", "backups/../x.json", "media/x.pdf"]) assert.ok(!FILE_KEY.test(bad), bad);

const folder = mkdtempSync(path.join(tmpdir(), "cms-files-")), home = process.cwd();
process.chdir(folder);
try {
  const here = storage()!;
  assert.equal(here.kind, "computer");
  await here.put("media/cat.webp", Buffer.from("cat"), "image/webp"); assert.equal(String(await here.get("media/cat.webp")), "cat"); assert.ok(existsSync(".cms/files/media/cat.webp"));
  await here.remove("media/cat.webp"); assert.equal(await here.get("media/cat.webp"), null);
  await assert.rejects(here.get("../secret.webp"));
} finally { process.chdir(home); rmSync(folder, { recursive: true, force: true }); }

process.env.VERCEL = "1";
assert.equal(storage(), null, "a hosted site never uses its own disk"); assert.equal((await storageHealth()).state, "off");
const account = "0123456789abcdef0123456789abcdef";
Object.assign(process.env, { R2_ACCOUNT_ID: account, R2_ACCESS_KEY_ID: "pretend", R2_SECRET_ACCESS_KEY: "pretend-secret", R2_BUCKET: "portfolio" });
const kept = new Map<string, Buffer>(); let shut = false;
globalThis.fetch = (async (input: Request | string, init?: RequestInit) => {
  const request = new Request(input, init), url = new URL(request.url);
  assert.equal(url.origin, `https://${account}.r2.cloudflarestorage.com`); assert.match(request.headers.get("authorization") ?? "", /^AWS4-HMAC-SHA256 Credential=pretend\//); assert.ok(!request.url.includes("pretend-secret"));
  if (shut) return new Response("", { status: 403 });
  if (request.method === "PUT") { kept.set(url.pathname, Buffer.from(await request.arrayBuffer())); return new Response(""); }
  if (request.method === "DELETE") { kept.delete(url.pathname); return new Response(null, { status: 204 }); }
  const data = kept.get(url.pathname); return data ? new Response(new Uint8Array(data)) : new Response("", { status: 404 });
}) as typeof fetch;
const r2 = storage()!;
assert.equal(r2.kind, "r2");
await r2.put("originals/cat.jpg", Buffer.from("cat"), "image/jpeg"); assert.deepEqual([...kept.keys()], ["/portfolio/originals/cat.jpg"]); assert.equal(String(await r2.get("originals/cat.jpg")), "cat");
await r2.remove("originals/cat.jpg"); assert.equal(await r2.get("originals/cat.jpg"), null);
const pass = new URL(await r2.sign!("media/cat.webp", "image/webp"));
assert.equal(pass.searchParams.get("X-Amz-Expires"), "600"); assert.match(pass.searchParams.get("X-Amz-SignedHeaders") ?? "", /content-type/); assert.ok(pass.searchParams.get("X-Amz-Signature")); assert.ok(!pass.href.includes("pretend-secret"));
const given = new URL(await r2.link!("originals/cat.jpg", "cat.jpg")); assert.equal(given.searchParams.get("X-Amz-Expires"), "300"); assert.ok(given.searchParams.get("X-Amz-Signature"));
assert.equal((await storageHealth()).state, "ok"); shut = true; assert.equal((await storageHealth()).state, "down");
const { asPicture } = await import("../src/lib/cms/webp"), sharp = (await import("sharp")).default, blank = sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#3a7" } });
const plain = await blank.clone().resize(800).webp().toBuffer(); assert.deepEqual(await asPicture(plain).then((made) => (typeof made === "string" ? made : [made.width, made.height, made.data === plain])), [800, 400, true], "a clean WebP is kept as it is");
const phone = await blank.clone().withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitude: "28/1 32/1 0/1" } }).jpeg().toBuffer(); assert.ok(phone.includes("Phone"));
const made = await asPicture(phone); assert.ok(typeof made !== "string"); if (typeof made !== "string") { assert.equal(made.width, 2560); const { exif, xmp, format } = await sharp(made.data).metadata(); assert.deepEqual([exif, xmp, format], [undefined, undefined, "webp"]); }
assert.equal(typeof (await asPicture(await blank.clone().resize(80).withExif({ IFD0: { Make: "Phone" } }).webp().toBuffer())), "string", "hidden details are turned away");
for (const bad of [Buffer.from("<svg onload=alert(1)>".padEnd(60)), plain.subarray(0, 200), Buffer.alloc(0), await blank.clone().resize(9).png().toBuffer()]) assert.equal(typeof (await asPicture(bad)), "string");
console.log("ok");
