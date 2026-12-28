"use client";

import { Download, ImagePlus, Search, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { ask, sizeOf, upload, uploadAll, type Held, type Use } from "./upload";

type Whole = Held & { uses: Use[]; older: number };
const STANDING = { published: "on the site", draft: "in a draft", archived: "in the archive" };

/** One picture: its words, where it is used, and what can be done with it. */
function Details({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => void }) {
  const [item, setItem] = useState<Whole | null>(null), [words, setWords] = useState({ name: "", alt: "", caption: "" }), [told, setTold] = useState("Opening…"), [busy, setBusy] = useState(false), [sure, setSure] = useState(false);
  const file = useRef<HTMLInputElement>(null), box = useRef<HTMLDialogElement>(null);
  const look = useCallback(async () => { const answer = await ask<{ item: Whole }>(`/api/admin/media/${id}`); if (answer.item) { const { name, alt, caption } = answer.item; setItem(answer.item); setWords({ name, alt, caption }); setTold((now) => (now === "Opening…" ? "" : now)); } else setTold(answer.message); }, [id]);
  useEffect(() => { box.current?.showModal(); const timer = setTimeout(() => void look()); return () => clearTimeout(timer); }, [look]);
  const run = async (work: () => Promise<string>) => { setBusy(true); setSure(false); try { setTold(await work()); } catch (error) { setTold(error instanceof Error ? error.message : "That did not work."); } setBusy(false); };
  const save = () => run(async () => { const { message, ok } = await ask(`/api/admin/media/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(words) }); if (ok) onChanged(); return message; });
  const swap = (chosen?: File) => chosen && run(async () => { const { message } = await upload(chosen, id); if (file.current) file.current.value = ""; await look(); onChanged(); return message; });
  const drop = () => run(async () => { const { ok, message } = await ask(`/api/admin/media/${id}`, { method: "DELETE" }); if (ok) { onChanged(); onClose(); } else await look(); return message; });
  const line = (label: string, name: "name" | "alt" | "caption", help?: string) => <div className="d-field"><label htmlFor={`m-${name}`}>{label}</label><input id={`m-${name}`} type="text" value={words[name]} aria-describedby={help ? `m-${name}-help` : undefined} onChange={(event) => setWords({ ...words, [name]: event.target.value })} />{help && <p id={`m-${name}-help`} className="d-help">{help}</p>}</div>;
  const places = item?.uses.reduce<{ [place: string]: Use & { standings: string[] } }>((all, use) => { const at = `${use.kind}/${use.key}`; (all[at] ??= { ...use, standings: [] }).standings.push(STANDING[use.standing]); return all; }, {}) ?? {};
  return (
    <dialog ref={box} className="d-picker d-details" aria-labelledby="media-title" onClose={onClose} onClick={(event) => { if (event.target === box.current) onClose(); }}>
      <div>
        <header><h2 id="media-title">{item?.name ?? "Picture"}</h2><button type="button" className="d-icon" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button></header>
        <p role="status" className="d-told">{told}</p>
        {item && <div className="d-detail">
          {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
          <div><img src={item.src} alt={item.alt} /><p className="d-help">{item.width} by {item.height}, {sizeOf(item.bytes)}. {item.original ? "The original is kept in private." : "The original was not kept."}</p></div>
          <div className="d-side-form">
            {line("Name", "name")}{line("What it shows", "alt", "Offered whenever you choose this picture. Changing it here does not change pages that already use it.")}{line("Caption", "caption", "Optional.")}
            <div className="d-titletools"><button type="button" className="d-primary" disabled={busy} onClick={() => void save()}>Save</button><button type="button" className="d-small" disabled={busy} onClick={() => file.current?.click()}><Upload aria-hidden="true" />Replace the file</button>{item.original && <a className="d-small" href={`/api/admin/media/${id}/original`} download><Download aria-hidden="true" />Original</a>}</div>
            <input ref={file} type="file" accept="image/*" hidden onChange={(event) => void swap(event.target.files?.[0])} />
            <h3>Where it is used</h3>
            {Object.keys(places).length ? <ul className="d-lines">{Object.entries(places).map(([at, { kind, key, name, standings }]) => <li key={at}><Link href={`/admin/${kind}/${encodeURIComponent(key)}`}>{name}</Link><small>{standings.join(" and ")}</small></li>)}</ul> : <p className="d-help">Nowhere.</p>}
            {item.older > 0 && <p className="d-help">{item.older === 1 ? "One earlier version still shows it." : `${item.older} earlier versions still show it.`}</p>}
            {Object.keys(places).length ? <p className="d-help">It cannot be deleted while something uses it.</p> : sure ? <p className="d-sure"><button type="button" className="d-small d-danger" disabled={busy} onClick={() => void drop()}>Yes, delete it for good</button><button type="button" className="d-small" onClick={() => setSure(false)}>No</button></p> : <button type="button" className="d-small" disabled={busy} onClick={() => setSure(true)}><Trash2 aria-hidden="true" />Delete</button>}
          </div>
        </div>}
      </div>
    </dialog>
  );
}

export default function Library({ first, count, canSave }: { first: Held[]; count: number; canSave: boolean }) {
  const [items, setItems] = useState(first), [total, setTotal] = useState(count), [words, setWords] = useState(""), [unused, setUnused] = useState(false), [open, setOpen] = useState<string | null>(null);
  const [told, setTold] = useState(""), [problems, setProblems] = useState<string[]>([]), [over, setOver] = useState(false), [busy, setBusy] = useState(false), file = useRef<HTMLInputElement>(null), started = useRef(false);
  const look = useCallback(async (page = 0) => {
    const answer = await ask<{ items: Held[]; total: number }>(`/api/admin/media?q=${encodeURIComponent(words)}${unused ? "&unused=1" : ""}&page=${page}`);
    if (!answer.ok) { setTold(answer.message); return; }
    setItems((old) => (page ? [...old, ...answer.items!] : answer.items!)); setTotal(answer.total!);
  }, [words, unused]);
  useEffect(() => { if (!started.current) { started.current = true; return; } const timer = setTimeout(() => void look(), 250); return () => clearTimeout(timer); }, [look]);
  const add = async (picked: File[]) => {
    const pictures = picked.filter(({ type, name }) => type.startsWith("image/") || /\.hei[cf]$/i.test(name));
    if (!pictures.length || busy) return;
    setBusy(true); setProblems([]); setTold(`Adding ${pictures.length}…`);
    await uploadAll(pictures, (done, item, problem, name) => { if (problem) setProblems((all) => [...all, `${name}: ${problem}`]); else if (item && !item.original) setProblems((all) => [...all, `${name}: added, but its original could not be kept.`]); setTold(done === pictures.length ? "Finished." : `${done} of ${pictures.length} done.`); });
    if (file.current) file.current.value = "";
    setBusy(false); await look();
  };
  const drag = (event: DragEvent, now: boolean) => { if (event.dataTransfer.types.includes("Files")) { event.preventDefault(); setOver(now); } };
  return (
    <div className="d-library" data-over={over || undefined} onDragOver={(event) => drag(event, true)} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as globalThis.Node)) setOver(false); }} onDrop={(event) => { event.preventDefault(); setOver(false); void add([...event.dataTransfer.files]); }}>
      <div className="d-drop"><p><strong>Drop photographs here</strong>, or choose them. They are made smaller, and where they were taken is removed. The originals are kept in private.</p><button type="button" className="d-primary" disabled={busy || !canSave} onClick={() => file.current?.click()}><ImagePlus aria-hidden="true" />Add photographs</button><input ref={file} type="file" accept="image/*" multiple hidden onChange={(event) => void add([...(event.target.files ?? [])])} /></div>
      <p role="status" className="d-told">{told}</p>
      {problems.length > 0 && <ul className="d-problems">{problems.map((problem) => <li key={problem}>{problem}</li>)}</ul>}
      <div className="d-filter">
        <div role="group" aria-label="Show"><button type="button" aria-pressed={!unused} onClick={() => setUnused(false)}>All{!unused && !words && <small>{total}</small>}</button><button type="button" aria-pressed={unused} onClick={() => setUnused(true)}>Not used anywhere</button></div>
        <label className="d-search"><Search aria-hidden="true" /><span className="sr-only">Search the library</span><input type="search" value={words} placeholder="Search" autoComplete="off" onChange={(event) => setWords(event.target.value)} /></label>
      </div>
      {items.length ? <ul className="d-grid">{items.map((item) => (
        <li key={item.id}><button type="button" onClick={() => setOpen(item.id)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
          <img src={item.src} alt={item.alt} loading="lazy" width={item.width} height={item.height} /><span>{item.name}</span><small>{item.used ? `Used in ${item.used}` : "Not used"}{!item.alt && ", no description"}</small>
        </button></li>))}</ul> : <p className="d-empty d-card">{words || unused ? "Nothing here matches." : "No pictures yet."}</p>}
      {items.length < total && <button type="button" className="d-small" onClick={() => void look(Math.floor(items.length / 48))}>Show more</button>}
      {open && <Details key={open} id={open} onClose={() => setOpen(null)} onChanged={() => void look()} />}
    </div>
  );
}
