"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { investigation } from "@/content/workshop";
import { useLab } from "../lab";
import { Sketch } from "../sketches";
import { useEntry } from "./fetching";

const Content = dynamic(() => import("./Content"), { loading: () => <p>Unfolding the page…</p> });
export const written = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const ADDRESS = "#note-";
const address = (slug: string | null) => window.history.replaceState(window.history.state, "", slug ? `${ADDRESS}${slug}` : window.location.pathname + window.location.search);

/** The open note: read it, turn to the next, or follow a string to a related one. */
export default function OpenNote() {
  const { page, read, pick, trail } = useLab(), opened = useEntry(page);
  const dialog = useRef<HTMLDialogElement>(null), sheet = useRef<HTMLDivElement>(null), from = useRef<Element | null>(null), before = useRef<string | null>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (page && !node.open) { from.current = document.activeElement; node.showModal(); node.querySelector<HTMLElement>(".l-close")?.focus(); }
    if (!page && node.open) node.close();
    // Only a note that was open is taken out of the address: one that has just been followed here is still to be read.
    if (page || before.current) address(page);
    before.current = page;
    sheet.current?.scrollTo(0, 0);
  }, [page]);
  // A link to a note opens it.
  useEffect(() => {
    const visit = () => { const { hash } = window.location; if (hash.startsWith(ADDRESS) && hash !== `${ADDRESS}heading`) useLab.getState().read(hash.slice(ADDRESS.length), []); };
    visit();
    window.addEventListener("hashchange", visit);
    return () => { window.removeEventListener("hashchange", visit); useLab.getState().read(null, []); };
  }, []);
  const i = page ? trail.indexOf(page) : -1, turning = trail.length > 1 && i >= 0;
  const turn = (by: number) => { if (turning) read(trail[(i + by + trail.length) % trail.length]); };
  const shut = () => { read(null); if (from.current instanceof HTMLElement) from.current.focus({ preventScroll: true }); };
  const entry = opened?.entry;
  return (
    <dialog ref={dialog} className="l-reading x-open" aria-labelledby="note-title" onClose={shut} onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
      onKeyDown={(event) => { if ((event.target as Element).closest("pre")) return; if (event.key === "ArrowRight") turn(1); else if (event.key === "ArrowLeft") turn(-1); }}>
      {page && (
        <div ref={sheet} className="l-vellum">
          <button type="button" className="l-close" onClick={() => dialog.current?.close()}>Close<X aria-hidden="true" /></button>
          {!entry && <div className="x-leaf"><h3 id="note-title">{opened === null ? "This page is missing" : "Finding the page…"}</h3><p role="status">{opened === null ? "The note could not be found. It may have been taken down, or the connection dropped." : "One moment."}</p></div>}
          {entry && (
            <>
              <p className="l-status">{entry.category}</p>
              <article key={entry.slug} className="x-leaf">
                <h3 id="note-title">{entry.title}</h3>
                <p className="x-scrawl">{entry.short !== entry.title && entry.short}</p>
                <p className="x-dates"><time dateTime={entry.created}>{written(entry.created)}</time>{written(entry.updated) !== written(entry.created) && <> · Updated <time dateTime={entry.updated}>{written(entry.updated)}</time></>}</p>
                {/* eslint-disable-next-line @next/next/no-img-element -- Pictures are made small when they are added. */}
                {entry.picture ? <img className="x-cover" src={entry.picture.src} alt={entry.picture.alt} width={entry.picture.width} height={entry.picture.height} /> : <Sketch of={entry.slug} category={entry.category} />}
                {entry.content.length > 0 && <div className="x-content"><Content blocks={entry.content} /></div>}
                {opened.ties.length > 0 && <><h4 className="x-follow">Follow a string</h4><div className="x-strings">{opened.ties.map(({ slug, title }) => <button key={slug} type="button" onClick={() => read(slug)}>{title}</button>)}</div></>}
                {entry.experiment && <p><a href="#floor" className="j-button" onClick={() => { pick(entry.experiment!); read(null); }}>The experiment: {investigation(entry.experiment)?.title}</a></p>}
                {entry.tags.length > 0 && <ul className="x-tags" aria-label="Tags">{entry.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
                <p className="x-small">A note from my own lab. It is an observation, not a published finding.</p>
              </article>
            </>
          )}
          {turning && <nav className="x-turn" aria-label="Turn the pages"><button type="button" onClick={() => turn(-1)}><ChevronLeft aria-hidden="true" />Previous</button><span role="status">Note {i + 1} of {trail.length}</span><button type="button" onClick={() => turn(1)}>Next<ChevronRight aria-hidden="true" /></button></nav>}
        </div>
      )}
    </dialog>
  );
}
