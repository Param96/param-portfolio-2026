import type { Desk } from "./desk";
import { keyOf, nameOf, type Kind } from "./kinds";

export interface Row { key: string; name: string; status: string; tone: "out" | "draft" | "changed" | "later" | "archived"; when?: string; movable: boolean }
const day = (value: unknown) => (typeof value === "string" && !Number.isNaN(Date.parse(value)) ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : undefined);

/** Everything of one kind, drafts first and the archive last, each with how it stands. */
export function rowsOf(desk: Desk, kind: Kind, now = Date.now()): Row[] {
  const drafts = desk.drafts.filter((draft) => draft.kind === kind.id), list = desk.published[kind.id] ?? [], changed = new Set(drafts.map(({ key }) => key)), out = new Set(kind.single ? drafts.map(({ key }) => key) : list.map(keyOf));
  return [
    ...drafts.filter(({ key }) => !out.has(key)).map(({ key, entry, savedAt }): Row => ({ key, name: nameOf(kind, entry), status: "Draft", tone: "draft", when: day(savedAt), movable: false })),
    ...list.map((entry): Row => {
      const key = kind.single ? "text" : keyOf(entry), date = kind.dated && entry[kind.dated], later = typeof date === "string" && Date.parse(date) > now;
      return { key, name: nameOf(kind, entry), when: day(date), movable: !!kind.ordered, ...(changed.has(key) ? { status: "Published, with a newer draft", tone: "changed" } : later ? { status: "Appears on its date", tone: "later" } : { status: "Published", tone: "out" }) };
    }),
    ...desk.archived.filter((one) => one.kind === kind.id).map(({ key, entry, savedAt }): Row => ({ key, name: nameOf(kind, entry), status: "Archived", tone: "archived", when: day(savedAt), movable: false })),
  ];
}
