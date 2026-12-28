"use client";

import { Check, ImagePlus, Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ask, uploadAll, type Held } from "./upload";

/** The media library, opened over a form to choose from. New pictures can be added here as well. */
export default function Picker({ many, onPick, onClose }: { many?: boolean; onPick: (items: Held[]) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), file = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Held[]>([]), [total, setTotal] = useState(0), [words, setWords] = useState(""), [chosen, setChosen] = useState<Held[]>([]), [told, setTold] = useState("Opening the library…");
  const look = useCallback(async (q: string, page = 0) => {
    const answer = await ask<{ items: Held[]; total: number }>(`/api/admin/media?q=${encodeURIComponent(q)}&page=${page}`);
    if (!answer.ok) { setTold(answer.message); return; }
    setItems((old) => (page ? [...old, ...answer.items!] : answer.items!)); setTotal(answer.total!); setTold(answer.total ? "" : q ? "Nothing here matches." : "The library is empty. Add your first picture.");
  }, []);
  useEffect(() => { box.current?.showModal(); }, []);
  useEffect(() => { const timer = setTimeout(() => void look(words), words ? 250 : 0); return () => clearTimeout(timer); }, [words, look]);
  const pick = (item: Held) => (many ? setChosen((all) => (all.some(({ id }) => id === item.id) ? all.filter(({ id }) => id !== item.id) : [...all, item])) : onPick([item]));
  const add = async (picked: File[]) => {
    if (!picked.length) return;
    const problems: string[] = [], fresh: Held[] = [];
    setTold(`Adding ${picked.length === 1 ? "the picture" : `${picked.length} pictures`}…`);
    await uploadAll(picked, (done, item, problem, name) => { if (item) fresh.push(item); if (problem) problems.push(`${name}: ${problem}`); setTold(`${done} of ${picked.length} done.`); });
    if (file.current) file.current.value = "";
    if (!many && fresh[0] && !problems.length) { onPick([fresh[0]]); return; }
    setChosen((all) => [...all, ...fresh.filter(({ id }) => !all.some((one) => one.id === id))]); setWords(""); await look("");
    setTold(problems.join(" "));
  };
  return (
    <dialog ref={box} className="d-picker" aria-labelledby="picker-title" onClose={onClose} onClick={(event) => { if (event.target === box.current) onClose(); }}>
      <div>
        <header>
          <h2 id="picker-title">{many ? "Choose photographs" : "Choose a picture"}</h2>
          <button type="button" className="d-icon" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
        </header>
        <div className="d-pickbar">
          <label className="d-search"><Search aria-hidden="true" /><span className="sr-only">Search the library</span><input type="search" value={words} placeholder="Search the library" autoComplete="off" onChange={(event) => setWords(event.target.value)} /></label>
          <button type="button" className="d-small" onClick={() => file.current?.click()}><ImagePlus aria-hidden="true" />Add from this device</button>
          <input ref={file} type="file" accept="image/*" multiple={many} hidden onChange={(event) => void add([...(event.target.files ?? [])])} />
        </div>
        <p role="status" className="d-told">{told}</p>
        <ul className="d-grid">{items.map((item) => { const at = chosen.findIndex(({ id }) => id === item.id); return (
          <li key={item.id}><button type="button" aria-pressed={many ? at >= 0 : undefined} onClick={() => pick(item)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
            <img src={item.src} alt={item.alt} loading="lazy" width={item.width} height={item.height} /><span>{item.name}</span>{at >= 0 && <b aria-hidden="true"><Check />{at + 1}</b>}
          </button></li>); })}</ul>
        {items.length < total && <button type="button" className="d-small" onClick={() => void look(words, Math.floor(items.length / 48))}>Show more</button>}
        {many && <footer><p>{chosen.length ? `${chosen.length} chosen, in the order you chose them` : "Choose as many as you like"}</p><button type="button" className="d-primary" disabled={!chosen.length} onClick={() => onPick(chosen)}>Add to the page</button></footer>}
      </div>
    </dialog>
  );
}
