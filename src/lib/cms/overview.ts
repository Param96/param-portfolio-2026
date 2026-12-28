import type { Desk } from "./desk";
import { KINDS, type Entry, type Kind } from "./kinds";
import { rowsOf, type Row } from "./rows";

export interface Listed extends Row { kind: string; of: string; href: string }
export interface Concern { href: string; name: string; why: string }
const addressOf = (kind: Kind, key: string) => `/admin/${kind.id}/${encodeURIComponent(key)}`;
const DAY = 86_400_000;

/** Everything there is, for the search on the overview. */
export const listAll = (desk: Desk, now = Date.now()): Listed[] => KINDS.flatMap((kind) => rowsOf(desk, kind, now).map((row) => ({ ...row, kind: kind.id, of: kind.name, href: addressOf(kind, row.key) })));

/** Things worth a look, each one a fact about the content itself. */
export function concerns(desk: Desk, now = Date.now()): Concern[] {
  const found: Concern[] = [];
  for (const kind of KINDS) {
    const say = (key: string, name: string, why: string) => found.push({ href: addressOf(kind, key), name, why });
    for (const row of rowsOf(desk, kind, now)) {
      if (row.tone === "archived") continue;
      const draft = desk.drafts.find((one) => one.kind === kind.id && one.key === row.key), days = draft ? Math.floor((now - Date.parse(draft.savedAt)) / DAY) : 0;
      if (days >= 14) say(row.key, row.name, `${row.tone === "changed" ? "Has unpublished changes" : "Still a draft"} after ${days} days`);
      if (row.tone === "later") say(row.key, row.name, `Will appear on ${row.when}`);
      const entry: Entry | undefined = kind.single ? undefined : desk.published[kind.id]?.find((one) => (one.id ?? one.slug) === row.key);
      if (kind.id === "articles" && entry && !entry.summary) say(row.key, row.name, "Has no summary for its card and search results");
    }
  }
  return found;
}
