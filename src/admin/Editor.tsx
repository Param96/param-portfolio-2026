"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { Act } from "@/lib/cms/desk";
import { kindOf, slugFrom, type Entry, type Field } from "@/lib/cms/kinds";
import FieldBox, { type Other } from "./Fields";
import { post } from "./post";

const Preview = dynamic(() => import("./Preview"), { ssr: false, loading: () => <p>Setting the page…</p> });
const PREVIEWS = ["travels", "articles", "journal", "notes", "projects", "research"];
interface Version { id: string; at: string; entry: Entry }
interface Given { kindId: string; itemKey: string; first: Entry; version: string; published: boolean; hasDraft: boolean; archived: boolean; canSave: boolean; others: Other[] }

const when = (at: string) => new Date(at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/** A copy of unsaved words, kept in this browser in case the window is closed. */
const shelf = {
  read: (name: string) => { try { return JSON.parse(localStorage.getItem(name) ?? "null") as { at: string; entry: Entry } | null; } catch { return null; } },
  keep: (name: string, entry: Entry) => { try { localStorage.setItem(name, JSON.stringify({ at: new Date().toISOString(), entry })); } catch { /* Full, or not allowed. The words are still in the window. */ } },
  clear: (name: string) => { try { localStorage.removeItem(name); } catch { /* As above. */ } },
};

/** A field's label, with those of the parts it sits in. */
function named(fields: readonly Field[] | undefined, path: string): string {
  const [first, ...rest] = path.split("."), field = fields?.find(({ name }) => name === first);
  return [field?.label ?? first, ...(rest.length ? [named(field?.of, rest.join("."))] : [])].join(", ");
}

/** What was just said, for the page that opens when something new is given its address. */
let carried: { text: string } | null = null;

/** A button that asks once more before it does anything that cannot be seen to be undone. */
function Twice({ what, words, yes, sure, disabled, onAsk, onYes }: { what: Act; words: string; yes: string; sure: Act | null; disabled: boolean; onAsk: (what: Act | null) => void; onYes: (what: Act) => void }) {
  if (sure !== what) return <button type="button" className="d-small" disabled={disabled} onClick={() => onAsk(what)}>{words}</button>;
  return <span className="d-sure"><button type="button" className="d-small d-danger" disabled={disabled} onClick={() => onYes(what)}>{yes}</button><button type="button" className="d-small" onClick={() => onAsk(null)}>No</button></span>;
}

export default function Editor({ kindId, itemKey, first, version: opened, published: wasPublished, hasDraft: hadDraft, archived, canSave, others }: Given) {
  const kind = kindOf(kindId)!, router = useRouter(), name = `desk:${kindId}:${itemKey}`;
  const [entry, setEntry] = useState<Entry>(first), [saved, setSaved] = useState<Entry>(first), [version, setVersion] = useState(opened);
  const [published, setPublished] = useState(wasPublished), [hasDraft, setHasDraft] = useState(hadDraft);
  const [told, setTold] = useState<{ text: string; bad?: boolean } | null>(() => carried), [problems, setProblems] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false);
  const [sure, setSure] = useState<Act | null>(null), [looking, setLooking] = useState(false), [versions, setVersions] = useState<Version[] | null>(null), [left, setLeft] = useState<{ at: string; entry: Entry } | null>(null);
  const changed = useMemo(() => JSON.stringify(entry) !== JSON.stringify(saved), [entry, saved]), shown = useDeferredValue(entry), status = useRef<HTMLDivElement>(null);
  // The address follows the title until it has been typed over or published.
  const [ownSlug, setOwnSlug] = useState(() => published || !!(first.slug && first.slug !== slugFrom(String(first.title ?? ""))));

  // Read after the first paint: the server cannot know what this browser has kept.
  useEffect(() => { const timer = setTimeout(() => { const kept = shelf.read(name); if (kept && JSON.stringify(kept.entry) !== JSON.stringify(first)) setLeft(kept); }); return () => clearTimeout(timer); }, [name, first]);
  useEffect(() => { carried = null; }, []);
  useEffect(() => {
    if (!changed) return;
    const timer = setTimeout(() => shelf.keep(name, entry), 600), warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => { clearTimeout(timer); window.removeEventListener("beforeunload", warn); };
  }, [changed, entry, name]);

  const set = (field: string, value: unknown) => {
    setTold(null);
    if (field === "slug") setOwnSlug(true);
    setEntry((now) => ({ ...now, [field]: value, ...(field === "title" && !ownSlug && kind.fields.some(({ type }) => type === "slug") ? { slug: slugFrom(String(value ?? "")) } : {}) }));
    setProblems((now) => Object.fromEntries(Object.entries(now).filter(([key]) => key !== field && !key.startsWith(`${field}.`))));
  };
  const act = async (what: Act) => {
    if (busy) return;
    setBusy(true); setSure(null);
    const sent = entry, reply = await post({ act: what, kind: kindId, key: itemKey, entry: sent, version });
    setBusy(false); setTold({ text: reply.message, bad: !reply.ok }); setProblems(reply.problems ?? {});
    status.current?.focus();
    if (!reply.ok) return;
    shelf.clear(name); setLeft(null); setVersions(null);
    if (what === "archive" || what === "delete" || (what === "discard" && !published)) { setSaved(entry); router.push(`/admin/${kindId}`); router.refresh(); return; }
    if (reply.entry) { setSaved(reply.entry); setEntry((now) => (what === "discard" || now === sent ? reply.entry! : now)); setVersion(reply.version!); }
    if (what === "restore") { router.refresh(); return; }
    if (what === "publish") { setPublished(true); setHasDraft(false); setOwnSlug(true); }
    if (what === "unpublish") { setPublished(false); setHasDraft(true); }
    if (what === "save") setHasDraft(true);
    if (what === "discard") setHasDraft(false);
    if (reply.key && reply.key !== itemKey) carried = { text: reply.message };
    if (reply.key && reply.key !== itemKey) router.replace(`/admin/${kindId}/${encodeURIComponent(reply.key)}`); else router.refresh();
  };
  const lookBack = async () => {
    const answer = await fetch(`/api/admin/content?kind=${kindId}&key=${encodeURIComponent(itemKey)}`).then((response) => (response.ok ? response.json() : null)).catch(() => null);
    if (answer) setVersions(answer.earlier); else setTold({ text: "Earlier versions could not be read just now.", bad: true });
  };
  const putBack = (old: Entry, from: string) => { setEntry({ ...old, ...(published ? { id: entry.id, slug: entry.slug } : {}) }); setProblems({}); setTold({ text: `The version from ${from} is in the form. Nothing is saved until you say so.` }); status.current?.focus(); };
  const main = kind.fields.filter(({ more }) => !more), more = kind.fields.filter((field) => field.more), wrong = Object.keys(problems).length, kept = !!kind.kept?.includes(itemKey);
  const box = (field: (typeof kind.fields)[number]) => <FieldBox key={field.name} field={field} path={field.name} value={entry[field.name]} onChange={(value) => set(field.name, value)} problems={problems} others={others} fixed={published} />;
  const asks = { sure, onAsk: setSure, onYes: (what: Act) => void act(what) };

  return (
    <form className="d-editor" data-looking={looking || undefined} noValidate onSubmit={(event) => { event.preventDefault(); void act("publish"); }}
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") { event.preventDefault(); if (canSave && !archived) void act("save"); }
        // Enter in a box should never publish.
        else if (event.key === "Enter" && event.target instanceof HTMLInputElement) event.preventDefault();
      }}>
      {archived ? <div className="d-actions">
        <button type="button" className="d-primary" disabled={busy || !canSave} onClick={() => void act("restore")}>Restore as a draft</button>
        <Twice what="delete" words="Delete for good" yes="Yes, delete it and its earlier versions" {...asks} disabled={busy || !canSave} />
        <span className="d-now">{busy ? "Working…" : "In the archive"}</span>
      </div> : <div className="d-actions">
        <button type="submit" className="d-primary" disabled={busy || !canSave || (published && !hasDraft && !changed)}>{published ? "Publish changes" : "Publish"}</button>
        <button type="button" className="d-small" disabled={busy || !canSave || !changed} onClick={() => void act("save")}>Save draft</button>
        {PREVIEWS.includes(kindId) && <button type="button" className="d-small" aria-pressed={looking} onClick={() => setLooking(!looking)}>{looking ? "Hide preview" : "Preview"}</button>}
        <button type="button" className="d-small" onClick={() => void lookBack()}>Earlier versions</button>
        {hasDraft && <Twice what="discard" words={published ? "Throw away changes" : "Delete draft"} yes={published ? "Yes, throw them away" : "Yes, delete it"} {...asks} disabled={busy || !canSave} />}
        {published && !kind.single && !kept && <Twice what="unpublish" words="Take down" yes="Yes, take it down" {...asks} disabled={busy || !canSave} />}
        {(published || hasDraft) && !kind.single && !kept && <Twice what="archive" words="Archive" yes="Yes, archive it" {...asks} disabled={busy || !canSave} />}
        <span className="d-now">{busy ? "Working…" : changed ? "Not saved yet" : hasDraft ? (published ? "Published, with a newer draft" : "Draft") : published ? "Published" : "New"}</span>
      </div>}
      <div ref={status} tabIndex={-1} role="status" className="d-say" data-bad={told?.bad || undefined}>{told && <p>{told.text}</p>}{wrong > 0 && <ul>{Object.entries(problems).map(([path, problem]) => <li key={path}><a href={`#f-${path.replace(/\./g, "-")}`} onClick={(event) => { const node = document.getElementById(`f-${path.replace(/\./g, "-")}`); node?.closest("details")?.setAttribute("open", ""); if (node) { event.preventDefault(); node.focus(); } }}>{named(kind.fields, path)}</a>: {problem}</li>)}</ul>}</div>
      {left && <div className="d-left"><p>This browser kept unsaved words from {when(left.at)}.</p><button type="button" className="d-small" onClick={() => { setEntry(left.entry); setLeft(null); }}>Put them back</button><button type="button" className="d-small" onClick={() => { shelf.clear(name); setLeft(null); }}>Forget them</button></div>}
      {versions && <div className="d-left"><p>{versions.length ? "Earlier versions, newest first. Choosing one only fills in the form." : "There are no earlier versions yet. One is kept each time this is changed."}</p><ul>{versions.map(({ id, at, entry: old }) => <li key={id}><button type="button" className="d-small" onClick={() => putBack(old, when(at))}>{when(at)}</button></li>)}</ul><button type="button" className="d-small" onClick={() => setVersions(null)}>Close</button></div>}
      <div className="d-both">
        <div className="d-form" inert={archived}>
          {main.map(box)}
          {more.length > 0 && <details className="d-more"><summary>More</summary>{more.map(box)}</details>}
        </div>
        {looking && <section className="world j-journey d-preview" aria-label="Preview"><Preview kind={kindId} entry={shown} /></section>}
      </div>
    </form>
  );
}
