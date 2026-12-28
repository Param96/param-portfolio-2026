import "server-only";
import { createHash, randomBytes } from "node:crypto";
import type { Sql } from "postgres";
import { swapFile } from "./archive";
import { db } from "./db";
import { kindOf, nameOf, slugFrom, type Entry } from "./kinds";
import { storage, type Shelf } from "./storage";

/**
 * The media library. A picture is kept twice: a smaller copy with nothing hidden in it, which pages show, and the
 * original, which only an administrator can download. The database refuses to let go of a picture that is in use.
 */
export interface Held { id: string; name: string; src: string; bytes: number; width: number; height: number; alt: string; caption: string; at: string; original: boolean; used: number }
export interface Use { kind: string; key: string; name: string; standing: "published" | "draft" | "archived" }
interface Row { id: string; name: string; file: string; bytes: string; width: number; height: number; alt: string; caption: string; created_at: Date; original: string | null; used: number }
const asHeld = ({ file, bytes, created_at, original, ...row }: Row): Held => ({ ...row, src: `/${file}`, bytes: Number(bytes), at: created_at.toISOString(), original: !!original });
const columns = (sql: Sql) => sql`id, name, file, bytes, width, height, alt, caption, created_at, original, (select count(distinct (kind, key))::int from media_uses where media_id = media.id) as used`;

export const PAGE = 48;
export async function browse({ words = "", unused = false, page = 0 }: { words?: string; unused?: boolean; page?: number }, sql: Sql = db()) {
  const asked = words.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6).map((word) => `%${word.replace(/[\\%_]/g, "\\$&")}%`);
  const fits = sql`${asked.reduce((sum, word) => sql`${sum} and lower(name || ' ' || alt || ' ' || caption) like ${word}`, sql`true`)} ${unused ? sql`and not exists (select 1 from media_uses where media_id = media.id)` : sql``}`;
  const rows = await sql<Row[]>`select ${columns(sql)} from media where ${fits} order by created_at desc, id limit ${PAGE} offset ${Math.max(0, page) * PAGE}`, [{ total }] = await sql<{ total: number }[]>`select count(*)::int as total from media where ${fits}`;
  return { items: rows.map(asHeld), total };
}
/** Every picture's words and file name, for the backups. The files themselves stay in storage. */
export const listed = async (sql: Sql = db()) => sql<{ id: string; name: string; file: string; original: string | null; alt: string; caption: string }[]>`select id, name, file, original, alt, caption from media order by created_at, id`;
export async function one(id: string, sql: Sql = db()): Promise<(Held & { uses: Use[]; /** Earlier versions that still show it. */ older: number }) | null> {
  const [row] = await sql<Row[]>`select ${columns(sql)} from media where id = ${id}`;
  if (!row) return null;
  const uses = await sql<{ kind: string; key: string; standing: "published" | "draft"; entry: Entry; archived: boolean }[]>`select u.kind, u.key, u.standing, coalesce(e.draft, e.published) as entry, e.archived_at is not null as archived from media_uses u join entries e using (kind, key) where media_id = ${id} order by u.kind, u.key, u.standing desc`;
  const [{ older }] = await sql<{ older: number }[]>`select count(*)::int as older from revisions where position(${`/${row.file}`} in entry::text) > 0`;
  return { ...asHeld(row), older, uses: uses.map(({ kind, key, standing, entry, archived }) => ({ kind, key, name: nameOf(kindOf(kind)!, entry), standing: archived ? "archived" : standing })) };
}

export interface Coming { name: string; data: Buffer; width: number; height: number; admin: string }
const fileFor = ({ name, width, height }: Coming) => `media/${slugFrom(name).slice(0, 50) || "picture"}-${randomBytes(9).toString("hex")}-${width}x${height}.webp`;
const shelf = () => { const found = storage(); if (!found) throw new Error("Storage is not connected."); return found; };
const log = (sql: Sql, admin: string, act: string, name: string) => sql`insert into audit_log (admin, act, name) values (${admin}, ${act}, ${name.slice(0, 160)})`;

/** Adds a picture, or finds the one that is already here. */
export async function add(coming: Coming, sql: Sql = db()): Promise<{ item: Held; already: boolean }> {
  const sha256 = createHash("sha256").update(coming.data).digest("hex"), [same] = await sql<Row[]>`select ${columns(sql)} from media where sha256 = ${sha256} order by created_at limit 1`;
  if (same) return { item: asHeld(same), already: true };
  const file = fileFor(coming), store = shelf();
  await store.put(file, coming.data, "image/webp");
  try {
    const row = await sql.begin(async (transaction) => {
      const tx = transaction as unknown as Sql, [made] = await tx<{ id: string }[]>`insert into media (name, type, bytes, width, height, sha256, file) values (${coming.name.slice(0, 160)}, 'image/webp', ${coming.data.length}, ${coming.width}, ${coming.height}, ${sha256}, ${file}) returning id`;
      await log(tx, coming.admin, "add picture", coming.name);
      return (await tx<Row[]>`select ${columns(tx)} from media where id = ${made.id}`)[0];
    });
    return { item: asHeld(row as Row), already: false };
  } catch (error) { await store.remove(file).catch(() => {}); throw error; }
}

/** Puts another picture in its place, everywhere it is used, drafts and archive included. Returns the kinds that changed. */
export async function replace(id: string, coming: Coming, sql: Sql = db()): Promise<{ item: Held; kinds: string[] } | null> {
  const file = fileFor(coming), store = shelf(), sha256 = createHash("sha256").update(coming.data).digest("hex");
  await store.put(file, coming.data, "image/webp");
  let old: { file: string; original: string | null } | undefined;
  try {
    const kinds = await sql.begin(async (transaction) => {
      const tx = transaction as unknown as Sql, uses = await tx<{ kind: string; key: string }[]>`select distinct kind, key from media_uses where media_id = ${id} order by kind, key`, touched = [...new Set(uses.map(({ kind }) => kind))];
      // The same lock an editor's save takes, so neither can write over the other.
      for (const kind of touched) await tx`select pg_advisory_xact_lock(hashtext(${`entries:${kind}`}))`;
      [old] = await tx<{ file: string; original: string | null }[]>`select file, original from media where id = ${id} for update`;
      if (!old) return null;
      const to = { src: `/${file}`, width: coming.width, height: coming.height }, swapped = (entry: Entry | null) => (entry ? JSON.stringify(swapFile(entry, `/${old!.file}`, to)) : null);
      for (const { kind, key } of uses) {
        const [{ published, draft }] = await tx<{ published: Entry | null; draft: Entry | null }[]>`select published, draft from entries where kind = ${kind} and key = ${key}`;
        await tx`update entries set published = ${swapped(published)}::text::json, draft = ${swapped(draft)}::text::json, updated_at = now() where kind = ${kind} and key = ${key}`;
      }
      await tx`insert into media_old (file, media_id) values (${old.file}, ${id})`;
      await tx`update media set file = ${file}, bytes = ${coming.data.length}, width = ${coming.width}, height = ${coming.height}, sha256 = ${sha256}, original = null, updated_at = now() where id = ${id}`;
      await log(tx, coming.admin, "replace picture", coming.name);
      return touched;
    });
    if (!kinds) { await store.remove(file); return null; }
    for (const key of [old!.file, old!.original]) if (key) await store.remove(key).catch(() => {});
    return { item: asHeld((await sql<Row[]>`select ${columns(sql)} from media where id = ${id}`)[0]), kinds: kinds as string[] };
  } catch (error) { await store.remove(file).catch(() => {}); throw error; }
}

export async function describe(id: string, { name, alt, caption }: { name: string; alt: string; caption: string }, admin: string, sql: Sql = db()) {
  const rows = await sql`update media set name = ${name}, alt = ${alt}, caption = ${caption}, updated_at = now() where id = ${id} returning id`;
  if (rows.length) await log(sql, admin, "describe picture", name);
  return rows.length > 0;
}

/** Deletes a picture that nothing uses. If something does, the database refuses and nothing changes. */
export async function remove(id: string, admin: string, sql: Sql = db()): Promise<"done" | "in use" | "gone"> {
  try {
    const row = await sql.begin(async (transaction) => {
      const tx = transaction as unknown as Sql, [found] = await tx<{ name: string; file: string; original: string | null }[]>`delete from media where id = ${id} returning name, file, original`;
      if (found) await log(tx, admin, "delete picture", found.name);
      return found;
    }) as { file: string; original: string | null } | undefined;
    if (!row) return "gone";
    const store = shelf();
    for (const key of [row.file, row.original]) if (key) await store.remove(key).catch(() => console.error("A deleted picture's file is still in storage."));
    return "done";
  } catch (error) { if (["23503", "23001"].includes((error as { code?: string }).code ?? "")) return "in use"; throw error; }
}

/* ---- Originals ---- */
const ORIGINALS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif", "image/heic": "heic", "image/heif": "heic" };
export const originalKey = (id: string, type: string) => (ORIGINALS[type] ? `originals/${id}-${randomBytes(4).toString("hex")}.${ORIGINALS[type]}` : null);
export const OWN_ORIGINAL = (id: string, key: string) => key.startsWith(`originals/${id}-`) && /^[0-9a-f]{8}\.(jpg|png|webp|avif|gif|heic)$/.test(key.slice(`originals/${id}-`.length));
/** The first bytes of each kind of picture. A phone's HEIC and an AVIF both begin with "ftyp". */
const BEGINS: Record<string, (start: Buffer) => boolean> = {
  jpg: (start) => start.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])), png: (start) => start.subarray(0, 8).equals(Buffer.from("\x89PNG\r\n\x1a\n", "latin1")), gif: (start) => /^GIF8[79]a/.test(start.toString("latin1", 0, 6)),
  webp: (start) => start.toString("latin1", 0, 4) === "RIFF" && start.toString("latin1", 8, 12) === "WEBP",
  avif: (start) => /^ftyp(avif|avis|mif1)/.test(start.toString("latin1", 4, 12)), heic: (start) => /^ftyp(hei|hev|mif1|msf1)/.test(start.toString("latin1", 4, 12)),
};
export const MOST_ORIGINAL = 60 * 1024 * 1024;
/** Whether a file that was sent as an original is there, is a picture of the kind it says, and is not too large. What fails is taken out again. */
export async function arrived(key: string, store: Shelf = shelf()): Promise<boolean> {
  const seen = await store.peek(key);
  if (!seen) return false;
  if (seen.size > 0 && seen.size <= MOST_ORIGINAL && BEGINS[key.split(".").pop()!]?.(seen.start)) return true;
  await store.remove(key);
  return false;
}
export const keepOriginal = async (id: string, key: string, sql: Sql = db()) => (await sql`update media set original = ${key} where id = ${id} and original is null returning id`).length > 0;
export const originalOf = async (id: string, sql: Sql = db()) => (await sql<{ name: string; original: string | null }[]>`select name, original from media where id = ${id}`)[0] ?? null;

/** Where a picture that has been replaced can be found now. */
export const nowAt = async (file: string, sql: Sql = db()) => (await sql<{ file: string }[]>`select media.file from media_old join media on media.id = media_id where media_old.file = ${file}`)[0]?.file ?? null;

