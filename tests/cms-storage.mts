// Run by cms-database.test.mjs under the server's own import rules. A strict pretend B2 (fake-b2.ts) stands in for the real one.
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fakeB2, PRETEND } from "./fake-b2";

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
const real = globalThis.fetch, B2 = Object.keys(PRETEND), set = (more: Record<string, string> = {}) => { for (const name of B2) delete process.env[name]; Object.assign(process.env, more); };
// A setting with a mistake in it is named, never shown, and nothing falls back to another place.
const { b2 } = await import("../src/lib/cms/storage");
const wrong = async (more: Record<string, string>, says: RegExp) => { set({ ...PRETEND, ...more }); assert.equal(storage(), null); const { state, about } = await storageHealth(); assert.equal(state, "off"); assert.match(about, says); assert.ok(!about.includes(PRETEND.B2_SECRET_ACCESS_KEY)); };
await wrong({ B2_SECRET_ACCESS_KEY: "", B2_REGION: " " }, /missing: B2_REGION, B2_SECRET_ACCESS_KEY\./); await wrong({ B2_ENDPOINT: "https://evil.test" }, /B2_ENDPOINT/); await wrong({ B2_REGION: "us-west-004" }, /B2_REGION/);
await wrong({ B2_BUCKET: "a/b" }, /B2_BUCKET/); await wrong({ B2_ACCESS_KEY_ID: "0123456789ab" }, /master key/);
delete process.env.VERCEL; assert.equal(storage(), null, "not even on this computer"); process.env.VERCEL = "1";
set({ ...PRETEND, B2_ENDPOINT: "s3.eu-central-003.backblazeb2.com/" }); assert.ok("shelf" in b2()!, "with or without https://"); set(PRETEND);
const site = "https://parampatel.in", cloud = fakeB2({ origins: [site] }); globalThis.fetch = cloud.fetch;
const shelf = storage()!; assert.equal(shelf.kind, "b2");
await shelf.put("originals/cat.jpg", Buffer.from("cat"), "image/jpeg"); assert.deepEqual(cloud.keys(), ["originals/cat.jpg"]); assert.equal(String(await shelf.get("originals/cat.jpg")), "cat");
assert.deepEqual(await shelf.peek("originals/cat.jpg"), { size: 3, start: Buffer.from("cat") }); assert.equal(await shelf.peek("originals/dog.jpg"), null); await assert.rejects(shelf.get("../secret.webp"));
await shelf.remove("originals/cat.jpg"); assert.equal(await shelf.get("originals/cat.jpg"), null); assert.equal(cloud.versions.get("originals/cat.jpg")!.length, 2, "hidden, for the lifecycle rule to clear");
// What the browser is given: one file, one kind, ten minutes, no secret.
const to = await shelf.sign!("originals/dog.png", "image/png"), pass = new URL(to), send = (address: string, type = "image/png", method = "PUT") => fetch(address, { method, headers: { "Content-Type": type }, body: "x" }).then(({ status }) => status);
assert.equal(pass.searchParams.get("X-Amz-Expires"), "600"); assert.match(pass.searchParams.get("X-Amz-SignedHeaders")!, /content-type/); assert.ok(!to.includes(PRETEND.B2_SECRET_ACCESS_KEY));
assert.equal(await send(to, "text/html"), 403); assert.equal(await send(to.replace("dog.png", "cow.png")), 403); assert.equal(await send(to, "image/png", "DELETE"), 403); assert.equal(await send(to.split("?")[0]), 403); assert.equal(await send(to), 200);
const link = await shelf.link!("originals/dog.png", "dog.png"); assert.equal(await (await fetch(link)).text(), "x"); assert.equal(new URL(link).searchParams.get("X-Amz-Expires"), "300"); assert.equal((await fetch(link.split("?")[0])).status, 403, "private"); assert.equal(await send(link), 403);
// Originals are looked at once they have arrived, and what is not a picture of that kind is taken out again.
const { arrived } = await import("../src/lib/cms/media"), PNG = Buffer.from("89504e470d0a1a0a0000000d", "hex");
assert.equal(await arrived("originals/dog.png"), false); assert.equal(await shelf.get("originals/dog.png"), null); assert.equal(await arrived("originals/dog.png"), false);
await shelf.put("originals/fox.png", PNG, "image/png"); assert.equal(await arrived("originals/fox.png"), true); await shelf.put("originals/fox.jpg", PNG, "image/jpeg"); assert.equal(await arrived("originals/fox.jpg"), false); await shelf.put("originals/fox.gif", Buffer.alloc(0), "image/gif"); assert.equal(await arrived("originals/fox.gif"), false);
assert.equal(await arrived("originals/big.png", { ...shelf, peek: async () => ({ size: 61 * 1024 * 1024, start: PNG }) }), false);
assert.equal((await storageHealth()).about, "Connected to Backblaze B2.");
// The check command finds what works, and says what does not.
const { check } = await import("../scripts/storage.mts" as string), lines: string[] = [], before = cloud.keys(), tell = (line: string) => lines.push(line);
assert.equal(await check(shelf, tell, [site]), 0, lines.join("\n")); assert.deepEqual(cloud.keys(), before, "it takes its own files away"); assert.doesNotMatch(lines.join(), /X-Amz|pretend-secret/);
assert.equal(await check(shelf, tell, ["https://other.test"]), 1); assert.match(lines.join("\n"), /PROBLEM {2}Uploads allowed from https:\/\/other\.test/);
globalThis.fetch = fakeB2({ isPublic: true, origins: [site] }).fetch; assert.equal(await check(shelf, tell, [site]), 1); assert.match(lines.join("\n"), /The bucket is public/);
globalThis.fetch = cloud.fetch; set({ ...PRETEND, B2_SECRET_ACCESS_KEY: "wrong" }); assert.match((await storageHealth()).about, /did not accept the key/); globalThis.fetch = (async () => { throw new Error("offline"); }) as typeof fetch; assert.match((await storageHealth()).about, /could not be reached/);
globalThis.fetch = real; set();
const { asPicture } = await import("../src/lib/cms/webp"), sharp = (await import("sharp")).default, blank = sharp({ create: { width: 3000, height: 1500, channels: 3, background: "#3a7" } });
const plain = await blank.clone().resize(800).webp().toBuffer(); assert.deepEqual(await asPicture(plain).then((made) => (typeof made === "string" ? made : [made.width, made.height, made.data === plain])), [800, 400, true], "a clean WebP is kept as it is");
const phone = await blank.clone().withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitude: "28/1 32/1 0/1" } }).jpeg().toBuffer(); assert.ok(phone.includes("Phone"));
const made = await asPicture(phone); assert.ok(typeof made !== "string"); if (typeof made !== "string") { assert.equal(made.width, 2560); const { exif, xmp, format } = await sharp(made.data).metadata(); assert.deepEqual([exif, xmp, format], [undefined, undefined, "webp"]); }
assert.equal(typeof (await asPicture(await blank.clone().resize(80).withExif({ IFD0: { Make: "Phone" } }).webp().toBuffer())), "string", "hidden details are turned away");
for (const bad of [Buffer.from("<svg onload=alert(1)>".padEnd(60)), plain.subarray(0, 200), Buffer.alloc(0), await blank.clone().resize(9).png().toBuffer()]) assert.equal(typeof (await asPicture(bad)), "string");
console.log("ok");
