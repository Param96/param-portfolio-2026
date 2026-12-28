import "server-only";
import { connected, db } from "./db";

/** Who changed what, and when. Records can be added but never edited or removed: the database refuses. */
export interface Record { id: string; at: string; admin: string; act: string; kind: string | null; key: string | null; name: string | null }

/** For changes made outside a database transaction, such as content still kept in files. It never stops the work it describes. */
export async function note(admin: string, act: string, { kind = null, key = null, name = null }: { kind?: string | null; key?: string | null; name?: string | null } = {}) {
  if (!connected()) return;
  try { await db()`insert into audit_log (admin, act, kind, key, name) values (${admin}, ${act}, ${kind}, ${key}, ${name?.slice(0, 160) ?? null})`; }
  catch (error) { console.error("A change was saved, but could not be written in the audit log.", (error as { code?: string }).code ?? ""); }
}
export async function recent(most = 50, before?: string): Promise<Record[] | null> {
  if (!connected()) return null;
  try {
    const rows = await db()<(Omit<Record, "at"> & { at: Date })[]>`select id::text, at, admin, act, kind, key, name from audit_log ${before && /^\d{1,18}$/.test(before) ? db()`where id < ${before}` : db()``} order by audit_log.id desc limit ${most}`;
    return rows.map((row) => ({ ...row, at: row.at.toISOString() }));
  } catch { return null; }
}
