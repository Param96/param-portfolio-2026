"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import type { Card } from "@/content/logbook";
import { useLivingSystemStore } from "@/lib/store";
import { Stand } from "../../castle/Stand";
import Creature from "../../journey/Creature";
import Inhabitant from "../../journey/Inhabitant";
import { useOnScreen, useStill } from "../../journey/scenery";
import { SECRETS, useLab } from "../lab";
import { Sketch } from "../sketches";
import OpenNote, { written } from "./OpenNote";

const Ledger = dynamic(() => import("./Ledger"), { ssr: false, loading: () => <p className="b-wait" role="status">Opening the logbook…</p> });
const COLUMNS = 5;
const HOLDS = ["pin", "magnet", "clip"] as const;
const LEANS = [-2.2, 1.4, -0.8, 2, -1.6, 1.8, -1.2, 0.9, -2, 1.5];
/** The strings run from pin to pin, once for each pair of related notes that hang near each other. */
function strings(cards: readonly Card[]): string[] {
  const rows = Math.ceil(cards.length / COLUMNS), pin = (i: number) => [((i % COLUMNS) + 0.5) * (100 / COLUMNS), Math.floor(i / COLUMNS) * (100 / rows) + 5 / rows] as const;
  const tied = (a: Card, b: Card) => a.related.includes(b.slug) || b.related.includes(a.slug);
  return cards.flatMap((card, i) => cards.slice(i + 1).flatMap((other, k) => { const j = i + 1 + k, [x0, y0] = pin(i), [x1, y1] = pin(j); return tied(card, other) && Math.abs((i % COLUMNS) - (j % COLUMNS)) <= 2 ? [`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 5} ${x1} ${y1}`] : []; }));
}

/** The researcher's board, with a selection of notes; the pad, with the shortest ones; and under them the book that holds everything. */
export default function Logbook({ board, pad, total }: { board: Card[]; pad: Card[]; total: number }) {
  const [open, setOpen] = useState(false), trail = board.map(({ slug }) => slug);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill(), read = useLab((state) => state.read), { find, shut } = useLab.getState();
  const [answered, setAnswered] = useState(false);
  const night = useLivingSystemStore((state) => state.timeOfDayTheme === "night");
  return (
    <div ref={ref} className="x-log" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <svg className="x-lamp" viewBox="-20 -10 220 150" aria-hidden="true"><path className="x-beam" d="M118 92L60 640H420L176 84Z" fill="url(#x-beam)" /><g stroke="#2a1d18" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round"><path d="M10 134H66V122H10Z" fill="#8a6a3a" /><path d="M38 122L52 60L112 34" fill="none" strokeWidth="11" /><path d="M38 122L52 60L112 34" fill="none" stroke="#c99a4e" strokeWidth="5" /><path d="M104 22L140 40L182 82C160 104 128 104 108 96Z" fill="#2f8583" /><ellipse cx="146" cy="92" rx="34" ry="9" transform="rotate(-10 146 92)" fill="#fff0b8" /></g><defs><linearGradient id="x-beam" x2="0" y2="1"><stop stopColor="#ffe9a8" stopOpacity=".7" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></linearGradient></defs></svg>
      <div className="x-board">
        <div className="x-pinned">
          <svg className="x-yarn" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{strings(board).map((d) => <path key={d} d={d} />)}</svg>
          <ul data-few={board.length < COLUMNS || undefined}>{board.map(({ slug, title, short, category, picture, paper }, i) => (
            <li key={slug} style={{ rotate: `${LEANS[i % LEANS.length]}deg` }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Pictures are made small when they are added. */}
              <button type="button" data-tag={category} data-paper={paper} data-hold={HOLDS[i % HOLDS.length]} aria-haspopup="dialog" onClick={() => read(slug, trail)}><span className="x-tag">{category}</span><strong>{title}</strong>{picture ? <img className="x-photo" src={picture.src} alt="" width="180" height="100" loading="lazy" /> : <Sketch of={slug} category={category} />}{short !== title && <em>{short}</em>}</button>
            </li>
          ))}{board.length < COLUMNS && <li className="x-blank" style={{ rotate: "1.1deg" }}><p><strong>{board.length ? "The next page" : "The first page"}</strong>is still blank. I write one when there is something to say.</p></li>}</ul>
        </div>
      </div>
      <div className="x-desk-top">
        <div className="x-terminal"><p><b>LOGBOOK</b> {total} {total === 1 ? "note" : "notes"} on file, {board.length} on the board.</p><p>{total ? "Choose a note. Strings join the ones that belong together." : "Nothing to read yet, or the archive is out of reach."}</p><div role="status">{answered && <p><b>SIGNAL</b> {SECRETS.signal.text}</p>}</div>{night && !answered && <button type="button" onClick={() => { find("signal"); shut(); setAnswered(true); }}><span aria-hidden="true">▬ · ▬</span> Unknown signal. Answer it?</button>}</div>
        {pad.length > 0 && <aside className="x-pad" aria-label="From my own pad"><h3>From my own pad</h3><ul>{pad.map(({ slug, title, short, created }) => <li key={slug}><strong>{title}</strong>{short !== title && <p>{short}</p>}<time dateTime={created}>{written(created)}</time></li>)}</ul></aside>}
        <div className="x-floor">
          <Stand at={[-150, 176, 0.8]} tall={[-120, 176, 0.72]} className="x-courier"><Creature kind="robot" className="courier" roam={[1.1, 0]} /></Stand>
          <Inhabitant who="notetaker" flip stroll={70} />
        </div>
      </div>
      {total > 0 && <div className="x-book">
        <button type="button" className="j-button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close the full logbook" : `Open the full logbook: ${total === 1 ? "1 note" : `all ${total} notes`}`}</button>
        {open && <Ledger />}
      </div>}
      <OpenNote />
    </div>
  );
}
