"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useRef, useState } from "react";
import { useLab } from "../lab";
import { useLeaf } from "./fetching";
import { written } from "./OpenNote";

const ALL = { q: "", category: "", tag: "", page: 1 };
/** The whole logbook: an open book with index tabs down its side. It asks the server for one page at a time. */
export default function Ledger() {
  const [query, setQuery] = useState(ALL), read = useLab((state) => state.read), top = useRef<HTMLDivElement>(null);
  const { leaf, failed, waiting } = useLeaf(query, true);
  const look = (change: Partial<typeof ALL>) => setQuery((now) => ({ ...now, page: 1, ...change }));
  const turn = (page: number) => { look({ page }); top.current?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const total = leaf?.categories.reduce((sum, { count }) => sum + count, 0) ?? 0, slugs = leaf?.cards.map(({ slug }) => slug) ?? [];
  // A choice stays on show even when nothing matches it any more, so that it can be undone.
  const kept = (names: { name: string; count: number }[] = [], chosen: string) => (chosen && !names.some(({ name }) => name === chosen) ? [...names, { name: chosen, count: 0 }] : names);
  return (
    <div ref={top} className="x-ledger" role="region" aria-label="The full logbook">
      <div className="x-index" role="group" aria-label="Categories">
        {[{ name: "", count: total }, ...kept(leaf?.categories, query.category)].map(({ name, count }) => <button key={name} type="button" aria-pressed={query.category === name} onClick={() => look({ category: name })}>{name || "Everything"} <span>{count}</span></button>)}
      </div>
      <div className="x-spread">
        <div className="x-find">
          <label><Search aria-hidden="true" /><span className="sr-only">Search the logbook</span><input type="search" value={query.q} maxLength={80} placeholder="Search the logbook" onChange={(event) => look({ q: event.target.value })} /></label>
          <p role="status">{failed ? "The logbook is out of reach just now. Please try again in a little while." : !leaf ? "Opening the logbook…" : `${leaf.found} ${leaf.found === 1 ? "entry" : "entries"}${query.q ? ` for “${query.q}”` : ""}`}</p>
        </div>
        {leaf && kept(leaf.tags, query.tag).length > 0 && <div className="x-chips" role="group" aria-label="Tags">{kept(leaf.tags, query.tag).map(({ name, count }) => <button key={name} type="button" aria-pressed={query.tag === name} onClick={() => look({ tag: query.tag === name ? "" : name })}>{name} <span>{count}</span></button>)}</div>}
        {leaf && (leaf.cards.length ? (
          <ol className="x-lines" aria-busy={waiting}>{leaf.cards.map(({ slug, title, short, category, created, tags }) => (
            <li key={slug}><button type="button" aria-haspopup="dialog" onClick={() => read(slug, slugs)}><time dateTime={created}>{written(created)}</time><strong>{title}</strong>{short !== title && <span>{short}</span>}<em>{category}{tags.length > 0 && ` · ${tags.slice(0, 4).join(", ")}`}</em></button></li>
          ))}</ol>
        ) : <div className="x-none"><p>Nothing here matches that. Perhaps it has not been discovered yet.</p><button type="button" className="j-button" onClick={() => setQuery(ALL)}>Show everything</button></div>)}
        {leaf && leaf.pages > 1 && <nav className="x-turn" aria-label="Pages of the logbook"><button type="button" disabled={leaf.page === 1} onClick={() => turn(leaf.page - 1)}><ChevronLeft aria-hidden="true" />Newer</button><span role="status">Page {leaf.page} of {leaf.pages}</span><button type="button" disabled={leaf.page === leaf.pages} onClick={() => turn(leaf.page + 1)}>Older<ChevronRight aria-hidden="true" /></button></nav>}
      </div>
    </div>
  );
}
