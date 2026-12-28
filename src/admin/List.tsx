"use client";

import { ArrowDown, ArrowUp, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Row } from "@/lib/cms/rows";
import { post } from "./post";

const TABS: { name: string; has: (row: Row) => boolean }[] = [
  { name: "All", has: ({ tone }) => tone !== "archived" }, { name: "Published", has: ({ tone }) => tone === "out" || tone === "changed" }, { name: "Drafts", has: ({ tone }) => tone === "draft" || tone === "changed" }, { name: "Scheduled", has: ({ tone }) => tone === "later" }, { name: "Archive", has: ({ tone }) => tone === "archived" },
];

export default function List({ kind, rows }: { kind: string; rows: Row[] }) {
  const [told, setTold] = useState(""), [words, setWords] = useState(""), [tab, setTab] = useState("All"), [busy, start] = useTransition(), router = useRouter(), movable = rows.filter((row) => row.movable);
  const move = (key: string, act: "up" | "down") => start(async () => { const reply = await post({ act, kind, key }); setTold(reply.message); router.refresh(); });
  const shown = rows.filter((row) => TABS.find(({ name }) => name === tab)!.has(row) && row.name.toLowerCase().includes(words.trim().toLowerCase())), whole = tab === "All" && !words.trim();
  return (
    <>
      <div className="d-filter">
        <div role="group" aria-label="Show">{TABS.map(({ name, has }) => { const count = rows.filter(has).length; return (count > 0 || name === "All") && <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)}>{name}<small>{count}</small></button>; })}</div>
        {rows.length > 5 && <label className="d-search"><Search aria-hidden="true" /><span className="sr-only">Search this list</span><input type="search" value={words} placeholder="Search" autoComplete="off" onChange={(event) => setWords(event.target.value)} /></label>}
      </div>
      <ul className="d-list" aria-busy={busy}>
        {shown.map((row) => {
          const at = movable.indexOf(row);
          return (
            <li key={row.key}>
              <Link href={`/admin/${kind}/${encodeURIComponent(row.key)}`}><strong>{row.name}</strong>{row.when && <time>{row.when}</time>}<span className="d-status" data-tone={row.tone}>{row.status}</span></Link>
              {whole && movable.length > 1 && row.movable && <span className="d-moves"><button type="button" disabled={busy || at === 0} aria-label={`Move ${row.name} up`} onClick={() => move(row.key, "up")}><ArrowUp aria-hidden="true" /></button><button type="button" disabled={busy || at === movable.length - 1} aria-label={`Move ${row.name} down`} onClick={() => move(row.key, "down")}><ArrowDown aria-hidden="true" /></button></span>}
            </li>
          );
        })}
      </ul>
      {!shown.length && <p className="d-empty">Nothing here matches.</p>}
      <p role="status" className="d-told">{told}</p>
    </>
  );
}
