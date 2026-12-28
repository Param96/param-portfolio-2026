import "server-only";
import type { Sql } from "postgres";
import { db } from "./db";
import { carryOut, type Desk, type Draft, type Order, type Outcome } from "./desk";
import { keyOf, KINDS, kindOf, nameOf, type Entry, type Kind } from "./kinds";

/**
 * Content kept in the database. The rules are the ones in desk.ts, so drafts, conflicts and addresses behave exactly
 * whatever holds them. Each order is one transaction: the entry, its earlier version, its links, the files it uses
 * and the audit record are all saved, or none are.
 */
interface Row { key: string; published: Entry | null; draft: Entry | null; draft_saved_at: Date | null; position: number; archived_at: Date | null }
/** Sent as text: the driver's own JSON would come back with its fields in another order, and look like a change. */
const text = (value: unknown) => (value ? JSON.stringify(value) : null);
const rowsOf = (sql: Sql, kind: string) => sql<Row[]>`select key, published, draft, draft_saved_at, position, archived_at from entries where kind = ${kind} order by position, key`;
const keyIn = (kind: Kind, entry: Entry) => (kind.single ? "text" : keyOf(entry));

export async function loadKind(kind: string, sql: Sql = db()): Promise<Desk> {
  return deskOf(kind, await rowsOf(sql, kind));
}
const deskOf = (kind: string, rows: Row[]): Desk => {
  const held = (all: Row[]): Draft[] => all.flatMap(({ key, draft, draft_saved_at }) => (draft ? [{ kind, key, entry: draft, savedAt: draft_saved_at!.toISOString() }] : []));
  return { published: { [kind]: rows.flatMap(({ published }) => published ?? []) }, drafts: held(rows.filter(({ archived_at }) => !archived_at)), archived: held(rows.filter(({ archived_at }) => archived_at)) };
};
export async function loadAll(sql: Sql = db()): Promise<Desk> {
  const rows = await sql<(Row & { kind: string })[]>`select kind, key, published, draft, draft_saved_at, position, archived_at from entries order by position, key`;
  const all = KINDS.map(({ id }) => deskOf(id, rows.filter(({ kind }) => kind === id)));
  return { published: Object.assign({}, ...all.map(({ published }) => published)), drafts: all.flatMap(({ drafts }) => drafts), archived: all.flatMap(({ archived }) => archived) };
}
/** Whether the words live here yet. Until they have been moved, the files in content/ are the only source. */
export const moved = async (sql: Sql = db()) => (await sql`select 1 from switched_kinds limit 1`).length > 0;

/** Pictures that were replaced since, such as those in an earlier version, are followed to what took their place. */
async function freshened(entry: unknown, sql: Sql): Promise<unknown> {
  const files = filesIn(entry as Entry);
  if (!files.length) return entry;
  const now = await sql<{ old: string; file: string; width: number; height: number }[]>`select old.file as old, media.file, width, height from media_old old join media on media.id = media_id where old.file in ${sql(files)}`;
  return now.reduce<unknown>((held, { old, file, width, height }) => swapFile(held, `/${old}`, { src: `/${file}`, width, height }), entry);
}
/** Puts one picture in the place of another, wherever an entry uses it, and nothing else. */
export function swapFile(held: unknown, from: string, to: { src: string; width: number; height: number }): unknown {
  if (typeof held === "string") return held.split(from).join(to.src);
  if (Array.isArray(held)) return held.map((one) => swapFile(one, from, to));
  if (typeof held !== "object" || held === null) return held;
  const { src } = held as { src?: unknown };
  return { ...Object.fromEntries(Object.entries(held).map(([name, one]) => [name, swapFile(one, from, to)])), ...(src === from ? { width: to.width, height: to.height } : {}) };
}

/** Every address on this site that an entry uses for a picture or file. */
export function filesIn(entry: Entry | null | undefined): string[] {
  return entry ? [...new Set(JSON.stringify(entry).match(/\/media\/[\w-]+\.\w+/g)?.map((address) => address.slice(1)) ?? [])] : [];
}

export async function carryOutHere(order: Order, admin: string, sql: Sql = db(), now = new Date()): Promise<{ done: Outcome; desk: Desk }> {
  const kind = kindOf(order.kind);
  if (!kind) return { done: { ok: false, status: 404, message: "There is nothing of that kind here." }, desk: { published: {}, drafts: [], archived: [] } };
  return sql.begin(async (transaction) => {
    // The same thing to use, but its own type has lost the part that can be called.
    const tx = transaction as unknown as Sql;
    // One change to a kind at a time, so two windows cannot both think they were first.
    await tx`select pg_advisory_xact_lock(hashtext(${`entries:${kind.id}`}))`;
    const before = new Map((await rowsOf(tx, kind.id)).map((row) => [row.key, row])), desk = await loadKind(kind.id, tx), done = carryOut(desk, { ...order, entry: await freshened(order.entry, tx) }, now);
    if (done.ok === false) return { done, desk };
    if (order.act === "publish" || order.act === "save") {
      const files = filesIn(order.act === "save" ? desk.drafts.find(({ key }) => key === done.key)?.entry : desk.published[kind.id].find((entry) => keyIn(kind, entry) === done.key));
      const there = files.length ? await tx`select file from media where file in ${tx(files)}` : [];
      if (there.length < files.length) return { done: { ok: false, status: 400, message: "A picture here is no longer in the media library. Choose another, or take it out." }, desk };
    }

    if (done.key !== order.key && before.has(order.key)) {
      await tx`update entries set key = ${done.key} where kind = ${kind.id} and key = ${order.key}`;
      before.set(done.key, { ...before.get(order.key)!, key: done.key }); before.delete(order.key);
    }
    const after = new Map<string, Row>();
    desk.published[kind.id].forEach((entry, position) => after.set(keyIn(kind, entry), { key: keyIn(kind, entry), published: entry, draft: null, draft_saved_at: null, position, archived_at: null }));
    for (const { key, entry, savedAt } of desk.drafts) after.set(key, { position: -1, published: null, archived_at: null, ...after.get(key), key, draft: entry, draft_saved_at: new Date(savedAt) });
    for (const { key, entry, savedAt } of desk.archived) after.set(key, { position: -1, published: null, key, draft: entry, draft_saved_at: new Date(savedAt), archived_at: new Date(savedAt) });

    for (const key of before.keys()) if (!after.has(key)) await tx`delete from entries where kind = ${kind.id} and key = ${key}`;
    for (const row of after.values()) {
      const old = before.get(row.key);
      if (old && old.position === row.position && text(old.published) === text(row.published) && text(old.draft) === text(row.draft) && !old.archived_at === !row.archived_at) continue;
      await tx`insert into entries (kind, key, published, draft, draft_saved_at, position, archived_at) values (${kind.id}, ${row.key}, ${text(row.published)}::text::json, ${text(row.draft)}::text::json, ${row.draft_saved_at}, ${row.position}, ${row.archived_at})
        on conflict (kind, key) do update set published = excluded.published, draft = excluded.draft, draft_saved_at = excluded.draft_saved_at, position = excluded.position, archived_at = excluded.archived_at, updated_at = now()`;
    }

    const saved = after.get(done.key), moved = order.act === "up" || order.act === "down";
    if (saved && !moved) {
      if (done.before) await tx`insert into revisions (kind, key, act, entry, admin) values (${kind.id}, ${done.key}, ${order.act}, ${text(done.before)}::text::json, ${admin})`;
      await tx`delete from media_uses where kind = ${kind.id} and key = ${done.key}`;
      for (const [standing, entry] of [["published", saved.published], ["draft", saved.draft]] as const) {
        const files = filesIn(entry);
        if (files.length) await tx`insert into media_uses (media_id, kind, key, standing) select id, ${kind.id}, ${done.key}, ${standing} from media where file in ${tx(files)}`;
      }
      await tx`delete from entry_links where kind = ${kind.id} and key = ${done.key}`;
      for (const { name } of kind.fields.filter(({ type }) => type === "entries")) {
        const to = saved.published?.[name] as string[] | undefined;
        if (to?.length) await tx`insert into entry_links (kind, key, field, to_kind, to_key) select ${kind.id}, ${done.key}, ${name}, kind, key from entries where kind = ${kind.id} and slug in ${tx(to)} and key <> ${done.key}`;
      }
    }
    await tx`insert into audit_log (admin, act, kind, key, name) values (${admin}, ${order.act}, ${kind.id}, ${done.key}, ${nameOf(kind, saved?.draft ?? saved?.published ?? done.before ?? {}).slice(0, 160)})`;
    return { done, desk };
  }).catch(async (error: { code?: string }) => {
    // The database will not let go of something another entry still points to. Nothing has been changed.
    if (error.code !== "23503" && error.code !== "23001") throw error;
    return { done: { ok: false, status: 409, message: "Something else on the site links to this. Remove that link first." }, desk: await loadKind(kind.id, sql) };
  }) as Promise<{ done: Outcome; desk: Desk }>;
}

/** Earlier versions, newest first. */
export const earlierHere = async (kind: string, key: string, sql: Sql = db()) => (await sql<{ id: string; at: Date; entry: Entry }[]>`select id::text, at, entry from revisions where kind = ${kind} and key = ${key} order by revisions.id desc limit 20`).map(({ id, at, entry }) => ({ id, at: at.toISOString(), entry }));
