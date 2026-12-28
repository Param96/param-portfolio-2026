// Run by cms-database.test.mjs under the server's own import rules, against a private Postgres made for this test.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import postgres from "postgres";
import { fakeB2, PRETEND } from "./fake-b2";

const folder = mkdtempSync(path.join(tmpdir(), "cms-test-"));
const port = await new Promise<number>((done) => { const server = createServer().listen(0, "127.0.0.1", () => { const { port: free } = server.address() as { port: number }; server.close(() => done(free)); }); });
process.env.CMS_LOCAL_DIR = path.join(folder, "db"); process.env.CMS_LOCAL_PORT = String(port);
const { LOCAL_URL, migrate, startLocal, stopLocal } = await import("../scripts/db.mts" as string);
const quiet = () => {};

try {
  const { databaseHealth, db, SCHEMA } = await import("../src/lib/cms/db");
  assert.equal((await databaseHealth()).state, "off");
  await startLocal(quiet); await migrate(LOCAL_URL, quiet);
  process.env.DATABASE_URL = LOCAL_URL;
  assert.equal(readdirSync(new URL("../db/migrations", import.meta.url)).length, SCHEMA);
  assert.equal((await databaseHealth()).state, "ok", "running the migrations twice changes nothing");

  const { carryOutHere, earlierHere, filesIn, loadAll, loadKind, moved, swapFile } = await import("../src/lib/cms/archive"), { versionOf } = await import("../src/lib/cms/desk"), { KINDS } = await import("../src/lib/cms/kinds");
  const { moveDatabase, moveFiles, pull } = await import("../scripts/content.mts" as string);
  const me = "admin_test", sql = db(), NEW = "new-abc123def", code = (...wanted: string[]) => (error: { code?: string }) => wanted.includes(error.code ?? "");
  /** Postgres 18 has a number of its own for this. */
  const inUse = code("23503", "23001");

  // Everything on the site now went in when the database was made, and comes back the same, in the same order.
  const whole = await loadAll();
  for (const { id, single } of KINDS) { const held = JSON.parse(readFileSync(new URL(`../content/${id}.json`, import.meta.url), "utf8")); assert.equal(JSON.stringify(whole.published[id]), JSON.stringify(single ? [held] : held), id); }
  assert.ok(await moved()); await moveFiles(sql); assert.deepEqual(await loadAll(), whole, "moving twice changes nothing");

  const story = (more = {}) => ({ title: "A new story", slug: "a-new-story", text: "Words.", category: "Thoughts", tags: [], publishedAt: "2026-12-01T00:00:00.000Z", ...more });
  const act = async (order: object) => (await carryOutHere({ kind: "articles", key: NEW, ...order } as never, me)).done;
  const first = (await loadKind("articles")).published.articles[0];
  assert.ok((await act({ act: "save", entry: { title: "Half" }, version: "none" })).ok);
  let desk = await loadKind("articles");
  assert.deepEqual([desk.published.articles.length, desk.drafts.length], [1, 1], "a draft is not published");
  assert.equal((await act({ act: "publish", entry: { title: "Half" } })).ok, false);
  assert.equal((await loadKind("articles")).drafts[0].entry.title, "Half", "a refusal changes nothing");
  const withCat = { act: "publish", entry: story({ related: [first.slug], cover: { src: "/media/cat.webp", alt: "A cat" } }) };
  assert.match((await act(withCat)).message, /no longer in the media library/);
  const [{ id: cat }] = await sql`insert into media (name, type, bytes, sha256, file) values ('Cat', 'image/webp', 10, ${"a".repeat(64)}, 'media/cat.webp') returning id`;
  const done = await act(withCat);
  assert.ok(done.ok); const key = (done as { key: string }).key;
  desk = await loadKind("articles");
  assert.deepEqual([desk.drafts.length, desk.published.articles.map(({ slug }) => slug)], [0, ["a-new-story", first.slug]]);

  // Links and files in use are protected by the database itself.
  assert.equal((await sql`select 1 from entry_links where key = ${key} and to_key = ${String(first.id)}`).length, 1);
  await assert.rejects(sql`delete from entries where key = ${String(first.id)}`, inUse);
  assert.deepEqual(filesIn(desk.published.articles[0]), ["media/cat.webp"]);
  const seen = desk.published.articles[0];
  assert.ok((await act({ act: "publish", key, entry: { ...seen, title: "Second" }, version: versionOf(seen) })).ok);
  await assert.rejects(sql`delete from media where id = ${cat}`, inUse);
  assert.ok((await act({ act: "publish", key, entry: { ...seen, title: "Third", cover: undefined } })).ok);
  await sql`delete from media where id = ${cat}`;

  assert.ok((await act({ act: "publish", key, entry: { ...seen, title: "Third", cover: undefined } })).ok);
  assert.ok((await act({ act: "unpublish", key: String(first.id) })).ok);
  const held = await act({ act: "discard", key: String(first.id) });
  assert.deepEqual([held.ok, (held as { status: number }).status], [false, 409], "another article links to it"); assert.equal((await loadKind("articles")).drafts.length, 1);
  assert.ok((await act({ act: "publish", key: String(first.id), entry: first })).ok);

  // Two windows: the second is refused. At the very same moment, still only one wins.
  const late = await act({ act: "publish", key, entry: { ...seen, title: "Late" }, version: versionOf(seen) });
  assert.deepEqual([late.ok, (late as { status: number }).status], [false, 409]);
  const now = versionOf((await loadKind("articles")).published.articles[0]);
  const race = await Promise.all(["One", "Two", "Three"].map((title) => act({ act: "publish", key, entry: { ...seen, title, cover: undefined }, version: now })));
  assert.equal(race.filter(({ ok }) => ok).length, 1);
  assert.deepEqual((await earlierHere("articles", key)).map(({ entry }) => entry.title), ["Third", "Third", "Second", "A new story", "Half"]);
  assert.ok((await act({ act: "publish", key: "new-zzz999zzz", entry: story({ slug: "A-New-Story" }) }) as { problems?: object }).problems, "an address is never shared");
  await assert.rejects(sql`insert into entries (kind, key, published) values ('articles', 'x', ${'{"slug":"A-NEW-story"}'}::text::json)`, code("23505"));

  assert.ok((await act({ act: "unpublish", key })).ok); assert.ok((await act({ act: "discard", key })).ok);
  assert.equal((await sql`select 1 from entries where key = ${key}`).length, 0); assert.equal((await loadKind("articles")).published.articles.length, 1);
  const names = async () => (await loadKind("projects")).published.projects.map(({ slug }) => String(slug)), [a, b] = await names();
  assert.ok((await act({ act: "down", kind: "projects", key: a })).ok); assert.deepEqual((await names()).slice(0, 2), [b, a]);

  // The archive: off the site, out of the drafts, not lost, and only deleted from there.
  const [, , , , fifth] = (await loadKind("projects")).published.projects, slug = String(fifth.slug), put = (what: string) => act({ act: what, kind: "projects", key: slug });
  assert.equal((await put("delete")).ok, false, "only something in the archive can be deleted"); assert.equal((await act({ act: "archive", kind: "projects", key: "synphi" })).ok, false);
  assert.ok((await put("archive")).ok);
  let shelf = await loadKind("projects"); assert.deepEqual([shelf.archived.map(({ key: one }) => one), shelf.drafts.length, shelf.published.projects.some((one) => one.slug === slug)], [[slug], 0, false]);
  assert.equal((await act({ act: "publish", kind: "projects", key: slug, entry: fifth })).ok, false);
  assert.ok((await put("restore")).ok); shelf = await loadKind("projects"); assert.deepEqual([shelf.archived.length, JSON.stringify(shelf.drafts[0].entry)], [0, JSON.stringify(fifth)]);
  assert.ok((await put("archive")).ok); assert.ok((await put("delete")).ok); assert.equal((await sql`select 1 from entries where key = ${slug}`).length, 0);

  // The media library, with files in a folder of its own.
  process.chdir(folder);
  const media = await import("../src/lib/cms/media"), file = (key: string) => path.join(folder, ".cms/files", key), picture = (text: string, name = "Old Door") => ({ name, data: Buffer.from(text), width: 800, height: 600, admin: me });
  const { item: door, already } = await media.add(picture("door")); assert.match(door.src, /^\/media\/old-door-[0-9a-f]{18}-800x600\.webp$/); assert.equal(already, false); assert.ok(existsSync(file(door.src.slice(1))));
  assert.deepEqual([(await media.add(picture("door", "Again"))).already, (await media.browse({})).total], [true, 1]);
  const trip = { title: "A trip", slug: "a-trip", destination: "Delhi", country: "India", intro: "Words.", pages: [{ story: "One.", photos: [{ src: door.src, alt: "A door", width: 800, height: 600 }] }] }, went = await act({ act: "publish", kind: "travels", entry: trip });
  assert.ok(went.ok, JSON.stringify(went)); const at = (went as { key: string }).key;
  assert.equal(await media.remove(door.id, me), "in use"); assert.ok(existsSync(file(door.src.slice(1)))); assert.deepEqual((await media.one(door.id))!.uses.map(({ name, standing }) => [name, standing]), [["A trip", "published"]]);
  assert.deepEqual([(await media.browse({ words: "old DOOR" })).total, (await media.browse({ words: "100%" })).total, (await media.browse({ unused: true })).total], [1, 0, 0]);
  const swapped = await media.replace(door.id, { ...picture("gate", "Gate"), width: 1000, height: 500 }), fresh = swapped!.item.src; assert.deepEqual(swapped!.kinds, ["travels"]);
  const [{ photos: [shown] }] = (await loadKind("travels")).published.travels[0].pages as { photos: object[] }[]; assert.deepEqual(shown, { src: fresh, alt: "A door", width: 1000, height: 500 });
  assert.ok(!existsSync(file(door.src.slice(1))) && existsSync(file(fresh.slice(1)))); assert.equal(await media.nowAt(door.src.slice(1)), fresh.slice(1));
  assert.ok((await act({ act: "save", kind: "travels", key: at, entry: trip })).ok); assert.match(JSON.stringify((await loadKind("travels")).drafts[0].entry), new RegExp(fresh), "an earlier version is led to the new picture");
  assert.deepEqual(swapFile({ a: ["/media/x.webp"], text: "![x](/media/x.webp)" }, "/media/x.webp", { src: "/media/y.webp", width: 1, height: 1 }), { a: ["/media/y.webp"], text: "![x](/media/y.webp)" });
  assert.ok(await media.keepOriginal(door.id, media.originalKey(door.id, "image/jpeg")!)); assert.equal(media.originalKey(door.id, "text/html"), null); assert.equal(media.OWN_ORIGINAL(door.id, `originals/${door.id}-../../x.jpg`), false);
  await assert.rejects(sql`insert into media_uses (media_id, kind, key, standing) values (${door.id}, 'travels', 'nobody', 'draft')`, inUse);

  // Everything goes to another database, and what is published goes into files.
  execFileSync("createdb", ["-h", "127.0.0.1", "-p", String(port), "-U", "portfolio", "second"]);
  const second = LOCAL_URL.replace(/portfolio$/, "second"); await migrate(second, quiet);
  const to = postgres(second, { max: 1, onnotice: () => {} }), carried = new Map<string, Buffer>();
  await assert.rejects(moveDatabase(sql, to, null, quiet), /B2 settings/); assert.equal((await to`select 1 from entries`).length, 0);
  await moveDatabase(sql, to, { get: async (key: string) => (key.startsWith("media/") ? readFileSync(file(key)) : null), put: async (key: string, data: Buffer) => { carried.set(key, data); } }, quiet);
  assert.deepEqual(await loadAll(to), await loadAll()); assert.deepEqual([...carried.keys()], [fresh.slice(1)]); assert.equal((await to`select 1 from revisions`).length, (await sql`select 1 from revisions`).length);
  await to`insert into revisions (kind, key, act, entry, admin) values ('travels', ${at}, 'save', '{}', 'x')`; await assert.rejects(moveDatabase(sql, to, { get: async () => Buffer.from("x"), put: async () => {} }, quiet), /already holds/);
  mkdirSync(path.join(folder, "content")); assert.ok(await pull(to, folder)); assert.deepEqual(JSON.parse(readFileSync(path.join(folder, "content/travels.json"), "utf8")), (await loadKind("travels")).published.travels); assert.ok(!readFileSync(path.join(folder, "content/travels.json"), "utf8").includes("draft"));
  await to.end();

  // The same pictures copied into B2, twice, and the whole library working from there.
  const cloud = fakeB2(), net = globalThis.fetch, { copyFiles } = await import("../scripts/storage.mts" as string), { b2, computer } = await import("../src/lib/cms/storage");
  await computer.put(`originals/${(await media.originalOf(door.id))!.original!.split("/")[1]}`, Buffer.from("raw"), "image/jpeg");
  globalThis.fetch = cloud.fetch; Object.assign(process.env, PRETEND); const bucket = (b2() as { shelf: never }).shelf;
  assert.deepEqual(await copyFiles(sql, computer, bucket, quiet), { copied: 2, there: 0, lost: [] }); assert.deepEqual(await copyFiles(sql, computer, bucket, quiet), { copied: 0, there: 2, lost: [] }); assert.ok(existsSync(file(fresh.slice(1))), "the files here stay"); assert.ok(cloud.seen.every((one) => !one.startsWith("DELETE")));
  const { GET: picture_ } = await import("../src/app/media/[name]/route"), serve = (src: string) => picture_(new Request(`http://x${src}`), { params: Promise.resolve({ name: src.split("/").pop()! }) });
  const shown_ = await serve(fresh); assert.deepEqual([shown_.status, shown_.headers.get("content-type"), await shown_.text()], [200, "image/webp", "gate"]); assert.equal((await serve(door.src)).headers.get("location"), fresh, "an old address still leads on"); assert.equal((await serve("/media/none-1x1.webp")).status, 404);
  const { item: lamp } = await media.add(picture("lamp", "Lamp")); assert.ok(cloud.now(lamp.src.slice(1))); assert.ok(!existsSync(file(lamp.src.slice(1))), "kept in the bucket only"); assert.ok(await media.replace(lamp.id, picture("lantern", "Lantern"))); assert.equal(cloud.now(lamp.src.slice(1)), null); assert.equal(await media.remove(lamp.id, me), "done");
  // The daily backup: refused without its secret, one copy for the day and one for the month, with drafts and the picture list.
  const { GET: backup } = await import("../src/app/api/cron/backup/route"), knock = (word: string) => backup(new Request("http://x/api/cron/backup", { headers: { authorization: `Bearer ${word}` } }));
  assert.equal((await knock("")).status, 401); process.env.CRON_SECRET = "a-pretend-secret-1"; assert.equal((await knock("wrong")).status, 401); assert.equal((await knock(process.env.CRON_SECRET)).status, 200); assert.equal((await knock(process.env.CRON_SECRET)).status, 200);
  const day = new Date().toISOString(), copies = cloud.keys().filter((one) => one.startsWith("backups/")); assert.deepEqual(copies, [`backups/day-${day.slice(8, 10)}.json`, `backups/month-${day.slice(5, 7)}.json`]);
  const kept = JSON.parse(String(cloud.now(copies[0]))), all = await loadAll(); assert.deepEqual([kept.published, kept.drafts, kept.archived], [all.published, all.drafts, all.archived].map((one) => JSON.parse(JSON.stringify(one)))); assert.deepEqual(kept.pictures.map((one: { file: string }) => one.file), [fresh.slice(1)]);
  globalThis.fetch = net; for (const name of Object.keys(PRETEND)) delete process.env[name];

  assert.ok((await act({ act: "archive", kind: "travels", key: at })).ok); assert.equal(await media.remove(door.id, me), "in use", "the archive still needs it");
  assert.ok((await act({ act: "delete", kind: "travels", key: at })).ok); assert.equal(await media.remove(door.id, me), "done"); assert.ok(!existsSync(file(fresh.slice(1)))); assert.equal(await media.remove(door.id, me), "gone");

  const { note, recent } = await import("../src/lib/cms/audit"), { allowed, LIMITS } = await import("../src/lib/cms/limits");
  await note(me, "download backup");
  const log = (await recent(50))!;
  assert.deepEqual(log.slice(0, 4).map((one) => one.act), ["download backup", "delete picture", "delete", "archive"]); assert.deepEqual([...new Set(log.map(({ admin }) => admin))].sort(), [me, "cron"].sort());
  assert.equal((await recent(50, log[0].id))!.length, log.length - 1);
  await assert.rejects(sql`update audit_log set admin = 'someone else'`, /cannot be changed/); await assert.rejects(sql`delete from audit_log`, /cannot be changed/);
  const tries = []; for (let i = 0; i <= LIMITS.export; i++) tries.push(await allowed(me, "export", 1_800_000_000_000));
  assert.deepEqual([tries.filter(Boolean).length, tries.at(-1)], [LIMITS.export, false]);
  await sql.end();
  process.env.DATABASE_URL = "postgres://nobody@127.0.0.1:1/none";
  assert.equal((await databaseHealth()).state, "down"); assert.equal(await recent(), null); assert.equal(await allowed(me, "export", 1_900_000_000_000), true, "the site's own count takes over");
  console.log("ok");
} finally { stopLocal(); rmSync(folder, { recursive: true, force: true }); }
process.exit(0);
