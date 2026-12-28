/**
 * npm run content:move   fills an empty database: from the private one on this computer if there is one, with its
 *                        drafts, earlier versions and pictures, or else from the files in content/
 * npm run content:pull   copies what is published into content/ (run before every build)
 */
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postgres, { type Sql } from "postgres";
import { addressOf } from "../src/lib/cms/address";
import { loadAll, moved } from "../src/lib/cms/archive";
import { asDesk, asFile, fileOf, type Desk } from "../src/lib/cms/desk";
import { keyOf, KINDS } from "../src/lib/cms/kinds";
import { b2, computer, remote } from "../src/lib/cms/storage";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const open = (url: string) => postgres(addressOf(url), { max: 1, prepare: false, onnotice: () => {}, connect_timeout: 15 });
const inFiles = () => asDesk((file) => (existsSync(path.join(ROOT, file)) ? JSON.parse(readFileSync(path.join(ROOT, file), "utf8")) : null));
const same = (a: Desk, b: Desk, kinds = KINDS) => { for (const { id, name } of kinds) if (JSON.stringify(a.published[id]) !== JSON.stringify(b.published[id])) throw new Error(`${name} did not come out as it went in. Nothing was moved.`); };

/** Files into the database, compared word for word before anything counts as moved. All or nothing. Kinds that have moved already are left alone, so a new one can join later. */
export async function moveFiles(sql: Sql, desk = inFiles()) {
  await sql.begin(async (transaction) => {
    const tx = transaction as unknown as Sql;
    const already = new Set((await tx<{ kind: string }[]>`select kind from switched_kinds`).map(({ kind }) => kind)), left = KINDS.filter(({ id }) => !already.has(id));
    for (const kind of left) for (const [position, entry] of desk.published[kind.id].entries()) await tx`insert into entries (kind, key, published, position) values (${kind.id}, ${kind.single ? "text" : keyOf(entry)}, ${JSON.stringify(entry)}::text::json, ${position})`;
    for (const { id, fields } of left) for (const { name } of fields.filter(({ type }) => type === "entries")) await tx`insert into entry_links (kind, key, field, to_kind, to_key) select from_.kind, from_.key, ${name}, to_.kind, to_.key from entries from_ cross join lateral json_array_elements_text(coalesce(from_.published -> ${name}::text, '[]'::json)) as link join entries to_ on to_.kind = from_.kind and to_.slug = link where from_.kind = ${id}`;
    same(desk, await loadAll(tx), left);
    for (const { id } of left) await tx`insert into switched_kinds (kind) values (${id})`;
  });
}
const TABLES = ["entries", "revisions", "entry_links", "media", "media_old", "media_uses", "switched_kinds"] as const;
/** One database into another empty one, with the files its pictures are kept in. */
export async function moveDatabase(from: Sql, to: Sql, files: { get: (key: string) => Promise<Buffer | null>; put: (key: string, data: Buffer, type: string) => Promise<void> } | null, say: (line: string) => void) {
  const pictures = await from<{ file: string; original: string | null; type: string }[]>`select file, original, type from media`;
  if (pictures.length && !files) throw new Error(`There are ${pictures.length} pictures to move too. Add the five B2 settings first.`);
  for (const [i, { file, original, type }] of pictures.entries()) for (const key of [file, original]) {
    const data = key && (await files!.get(key));
    if (key && !data) { if (key === file) throw new Error(`The picture ${file} is missing.`); continue; }
    if (key) await files!.put(key, data as Buffer, key === file ? type : "application/octet-stream");
    if (key === file) say(`Picture ${i + 1} of ${pictures.length}`);
  }
  await to.begin(async (transaction) => {
    const tx = transaction as unknown as Sql;
    if ((await tx`select 1 from entries limit 1`).length) throw new Error("That database already holds content, so nothing was changed.");
    for (const table of TABLES) for (const { row } of await from<{ row: string }[]>`select row_to_json(t)::text as row from ${from(table)} t`) {
      const names = Object.keys(JSON.parse(row)).filter((name) => name !== "slug");
      await tx`insert into ${tx(table)} (${tx(names)}) overriding system value select ${tx(names)} from json_populate_record(null::${tx(table)}, ${row}::text::json)`;
    }
    await tx`select setval(pg_get_serial_sequence('revisions', 'id'), coalesce((select max(id) from revisions), 0) + 1, false)`;
    same(await loadAll(from), await loadAll(tx));
  });
}
/** What is published, as files. */
export async function pull(sql: Sql, root = ROOT) {
  if (!(await moved(sql))) return false;
  const desk = await loadAll(sql);
  for (const { id, single, name } of KINDS) {
    if (single && !desk.published[id].length) throw new Error(`${name} is missing from the database.`);
    const file = path.join(root, fileOf(id)); writeFileSync(`${file}.tmp`, asFile(desk, id)); renameSync(`${file}.tmp`, file);
  }
  return true;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { DATABASE_URL: url } = process.env, { LOCAL_URL, localRunning } = await import("./db.mts" as string), what = process.argv[2];
  let sql: Sql | null = null, here: Sql | null = null;
  try {
    if (what === "pull") {
      if (!url) console.log("No database is connected, so the site is built from the files in content/.");
      else { sql = open(url); console.log((await pull(sql)) ? "Copied what is published into content/." : "The database is empty, so the site is built from the files in content/."); }
    } else {
      if (!url) throw new Error("DATABASE_URL is not set. Add it to .env.local first.");
      sql = open(url);
      here = url !== LOCAL_URL && localRunning() ? open(LOCAL_URL) : null;
      if (here && (await moved(here))) {
        const found = b2(), to = remote();
        if (found && "problem" in found) throw new Error(found.problem);
        // A picture that is in the bucket already is left as it is.
        await moveDatabase(here, sql, to && { get: async (key) => (await computer.get(key)) ?? to.get(key), put: async (key, data, type) => { if (!(await to.peek(key))) await to.put(key, data, type); } }, console.log);
        console.log("Moved everything from the private database on this computer: words, drafts, earlier versions and pictures.");
      } else { await moveFiles(sql); console.log("Moved the files in content/ into the database. Every word was compared."); }
    }
  } catch (error) { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; } finally { await sql?.end(); await here?.end(); }
}
