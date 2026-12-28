import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Editor from "@/admin/Editor";
import Shell from "@/admin/Shell";
import { find, SINGLE, versionOf } from "@/lib/cms/desk";
import { administrator } from "@/lib/cms/gate";
import { keyOf, kindOf, nameOf, type Entry, type Kind } from "@/lib/cms/kinds";
import { load, place } from "@/lib/cms/store";

export const dynamic = "force-dynamic";

/** A place for something not yet named. */
const newKey = () => `new-${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
/** What a new entry starts with: today's date, and nothing that has to be true. */
const blank = (kind: Kind): Entry => Object.fromEntries(kind.fields.flatMap(({ name, type }): [string, unknown][] => (type === "date" ? [[name, new Date().toISOString()]] : name === "tableOfContents" ? [[name, true]] : [])));

export default async function EntryPage({ params }: { params: Promise<{ kind: string; key: string }> }) {
  const { kind: id, key: raw } = await params, kind = kindOf(id), key = decodeURIComponent(raw);
  if (!kind || !(await administrator())) notFound();
  if (key === "new") { if (kind.single) notFound(); redirect(`/admin/${id}/${newKey()}`); }
  const [where, desk] = await Promise.all([place(), load()]), { published, draft, archived, now } = find(desk, kind, key);
  if (kind.single ? key !== SINGLE : !now && !/^new-[a-z0-9]{6,40}$/.test(key)) notFound();
  const others = desk.published[id].filter((entry) => entry.slug && keyOf(entry) !== key).map((entry) => ({ slug: String(entry.slug), title: nameOf(kind, entry) }));
  return (
    <Shell place={where} at={id} title={now ? nameOf(kind, now) : `New ${kind.one}`} tools={kind.single ? undefined : <Link className="d-small" href={`/admin/${id}`}>All {kind.name.toLowerCase()}</Link>}>
      <Editor key={key} kindId={id} itemKey={key} first={now ?? blank(kind)} version={versionOf(now)} published={!!published} hasDraft={!!draft} canSave={where.canSave} archived={!!archived} others={others} />
    </Shell>
  );
}
