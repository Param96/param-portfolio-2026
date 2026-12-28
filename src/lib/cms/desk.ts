import { createHash } from "node:crypto";
import { check, keyOf, KINDS, kindOf, slugFrom, type Entry, type Kind } from "./kinds";

/** Everything the admin area works on. Drafts are kept apart, and no public page reads them. */
export interface Draft { kind: string; key: string; savedAt: string; entry: Entry }
export interface Desk { published: Record<string, Entry[]>; drafts: Draft[]; /** Put away: not on the site, not among the drafts, and not lost. */ archived: Draft[] }
export type Act = "save" | "publish" | "unpublish" | "discard" | "up" | "down" | "archive" | "restore" | "delete";
export interface Order { act: Act; kind: string; key: string; entry?: unknown; /** What the editor saw when it was opened. */ version?: string }
export type Outcome =
  | { ok: true; key: string; /** The kinds whose files changed, and whether the drafts did. */ kinds: string[]; drafts: boolean; before: Entry | null; message: string }
  | { ok: false; status: 400 | 404 | 409; message: string; problems?: Record<string, string> };

export const SINGLE = "text";
const NEW = /^new-[a-z0-9]{6,40}$/;
export const versionOf = (entry: Entry | null | undefined) => (entry ? createHash("sha256").update(JSON.stringify(entry)).digest("hex").slice(0, 16) : "none");

export function find(desk: Desk, kind: Kind, key: string): { published: Entry | null; draft: Draft | null; archived: Draft | null; now: Entry | null } {
  const list = desk.published[kind.id] ?? [], published = (kind.single ? list[0] : list.find((entry) => keyOf(entry) === key)) ?? null;
  const held = (all: Draft[]) => all.find((one) => one.kind === kind.id && one.key === key) ?? null, draft = held(desk.drafts), archived = held(desk.archived);
  return { published, draft, archived, now: draft?.entry ?? published ?? archived?.entry ?? null };
}
const no = (status: 400 | 404 | 409, message: string, problems?: Record<string, string>): Outcome => ({ ok: false, status, message, problems });

/** Carries out one order on the desk it is given. It touches no files, so all of it can be tested. */
export function carryOut(desk: Desk, { act, kind: id, key, entry: raw, version }: Order, now = new Date()): Outcome {
  const kind = kindOf(id);
  if (!kind) return no(404, "There is nothing of that kind here.");
  const list = (desk.published[id] ??= []), { published, draft, archived, now: current } = find(desk, kind, key), stamp = now.toISOString();
  if (kind.single ? key !== SINGLE : !published && !draft && !archived && !NEW.test(key)) return no(404, "It is no longer here. It may have been taken down in another window.");
  if (version !== undefined && version !== versionOf(current)) return no(409, "This was changed in another window since you opened it. Copy anything you want to keep, then reload.");
  const drop = () => { const at = desk.drafts.findIndex((one) => one === draft); if (at >= 0) desk.drafts.splice(at, 1); return at >= 0; };
  const done = (message: string, kinds: string[], drafts: boolean, to = key): Outcome => ({ ok: true, key: to, kinds, drafts, before: current, message });

  if (archived && act !== "restore" && act !== "delete") return no(409, "This is in the archive. Restore it first.");
  if (act === "restore" || act === "delete") {
    if (!archived) return no(400, "It is not in the archive.");
    desk.archived.splice(desk.archived.indexOf(archived), 1);
    if (act === "delete") return done("Deleted for good.", [], true);
    desk.drafts.push({ ...archived, savedAt: stamp });
    return done("Restored as a draft. Publish it to put it back on the site.", [], true);
  }
  if (act === "archive") {
    if (kind.single || !current) return no(400, "There is nothing here to archive.");
    if (kind.kept?.includes(key)) return no(400, "Other pages of the site are built on this one, so it can be edited but not archived.");
    if (published) list.splice(list.indexOf(published), 1);
    drop();
    desk.archived.push({ kind: id, key, savedAt: stamp, entry: current });
    return { ...done("Archived. It is off the site, and can be restored at any time.", published ? [id] : [], true), before: published ?? current } as Outcome;
  }
  if (act === "discard") {
    if (!draft) return no(404, "There is no draft to delete.");
    drop();
    return done(published ? "Changes thrown away. The published version is as it was." : "Draft deleted.", [], true);
  }
  if (act === "up" || act === "down") {
    const from = list.indexOf(published!), to = from + (act === "up" ? -1 : 1);
    if (!kind.ordered || from < 0 || to < 0 || to >= list.length) return no(400, "It cannot be moved that way.");
    [list[from], list[to]] = [list[to], list[from]];
    return done("Moved.", [id], false);
  }
  if (act === "unpublish") {
    if (!published || kind.single) return no(400, "It is not published.");
    if (kind.kept?.includes(key)) return no(400, "Other pages of the site are built on this one, so it can be edited but not taken down.");
    list.splice(list.indexOf(published), 1);
    if (!draft) desk.drafts.push({ kind: id, key, savedAt: stamp, entry: published });
    return done("Taken down. It is kept here as a draft.", [id], true);
  }

  const { entry, problems } = check(kind.fields, raw);
  // An address, an id and a place in the list belong to the entry, not to the form.
  if (published?.slug) entry.slug = published.slug;
  if (published?.id ?? draft?.entry.id) entry.id = published?.id ?? draft?.entry.id;
  if (act === "save") {
    const kept: Draft = { kind: id, key, savedAt: stamp, entry };
    if (draft) desk.drafts[desk.drafts.indexOf(draft)] = kept; else desk.drafts.push(kept);
    return done("Draft saved. Visitors cannot see it.", [], true);
  }
  if (act !== "publish") return no(400, "That is not something this page can do.");
  const wrong = { ...(Object.keys(problems).length ? {} : kind.also?.(entry)), ...problems };
  if (Object.keys(wrong).length) return no(400, "A few things need attention before this can be published.", wrong);
  if (entry.slug && list.some((other) => other !== published && String(other.slug).toLowerCase() === String(entry.slug).toLowerCase())) return no(400, "That address is taken.", { slug: "Something else already has this address." });
  const hasId = kind.stamped || kind.named;
  if (hasId && !entry.id) {
    const base = kind.stamped ? `${id}-${key.slice(4)}` : slugFrom(String(entry.title)) || key;
    entry.id = list.some((other) => other.id === base) ? `${base}-${key.slice(4, 10)}` : base;
  }
  if (kind.stamped) entry.updatedAt = stamp;
  const { id: own, ...rest } = entry, final: Entry = own ? { id: own, ...rest } : rest;
  if (published) list[list.indexOf(published)] = final;
  else if (kind.dated) list.unshift(final);
  else list.push(final);
  if (kind.dated) list.sort((a, b) => String(b[kind.dated!] ?? "").localeCompare(String(a[kind.dated!] ?? "")));
  return done("Published.", [id], drop(), kind.single ? key : keyOf(final));
}

export const fileOf = (kind: string) => `content/${kind}.json`;
/** A single set of texts is kept as itself, and a list as a list. */
export const asFile = (desk: Desk, id: string) => `${JSON.stringify(kindOf(id)?.single ? desk.published[id][0] : desk.published[id], null, 2)}\n`;
export const asDesk = (read: (file: string) => unknown): Desk => ({
  published: Object.fromEntries(KINDS.map(({ id }) => { const held = read(fileOf(id)); return [id, Array.isArray(held) ? held : held ? [held as Entry] : []]; })),
  drafts: [], archived: [],
});
