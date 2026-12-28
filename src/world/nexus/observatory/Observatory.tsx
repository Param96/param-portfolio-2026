"use client";

import { useId, useState } from "react";
import { GROUPS, guessing, percent, type Group, type Run } from "@/content/workshop";
import Inhabitant from "../../journey/Inhabitant";
import { useOnScreen, useStill } from "../../journey/scenery";
import { compare } from "./compare";

type Side = "a" | "b";
const COLOUR = { a: "#7fe3d4", b: "#ffb08a" } as const;
/** A half circle from 0 to 100%. */
const spot = (value: number, r: number) => { const angle = Math.PI * (1 - value); return `${(Math.cos(angle) * r).toFixed(1)} ${(-Math.sin(angle) * r).toFixed(1)}`; };
const arc = (from: number, to: number, r: number) => `M${spot(from, r)}A${r} ${r} 0 0 1 ${spot(to, r)}`;

function Station({ side, group, run, onPick }: { side: Side; group: Group; run: Run; onPick: (id: string) => void }) {
  const id = useId(), name = side.toUpperCase(), guess = guessing(group), above = (run.accuracy - guess) * 100, below = above < 0;
  return (
    <section className="t-station" data-side={side} aria-labelledby={`${id}-name`}>
      <header><h3 id={`${id}-name`}>Station {name}</h3><p className="t-status" data-state={below ? "Overfitting" : "Good generalisation"}><i aria-hidden="true" />{below ? "Below a guess" : "Above a guess"}</p></header>
      <label className="o-pick">Model in the lens<select value={run.id} onChange={(event) => onPick(event.target.value)}>{group.runs.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}</select></label>
      <figure className="b-screen o-lens">
        <svg viewBox="-150 -138 300 160" role="img" aria-label={`Accuracy ${percent(run.accuracy)}. A plain guess scores ${percent(guess)}.`}>
          <path d={arc(0, 1, 112)} fill="none" stroke="#0a2228" strokeWidth="30" /><path d={arc(0, guess, 112)} fill="none" stroke="#c7604a" strokeWidth="20" opacity=".75" /><path d={arc(guess, 1, 112)} fill="none" stroke="#3f9c86" strokeWidth="20" />
          <path d={`M${spot(guess, 92)}L${spot(guess, 132)}`} stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" />
          <g className="o-needle" style={{ transform: `rotate(${(run.accuracy * 180).toFixed(2)}deg)` }}><path d="M0-7L-104 0L0 7Z" fill={COLOUR[side]} stroke="#0b2028" strokeWidth="2.6" strokeLinejoin="round" /></g><circle r="13" fill="#c99a4e" stroke="#0b2028" strokeWidth="3" />
          <g fill="#e6f6ee" fontSize="13" textAnchor="middle"><text x="-112" y="20">0%</text><text x="112" y="20">100%</text></g>
        </svg>
        <figcaption>Accuracy <strong>{percent(run.accuracy)}</strong>. The pale mark is a plain guess, <strong>{percent(guess)}</strong>.</figcaption>
      </figure>
      <dl className="o-facts">
        <div><dt>Against the guess</dt><dd data-below={below || undefined}>{below ? "−" : "+"}{Math.abs(above).toFixed(1)} points</dd></div>
        <div><dt>Size</dt><dd>{run.detail}</dd></div>
        <div><dt>Training time</dt><dd>{run.ms ? `${(run.ms / 1000).toFixed(1)} seconds` : "Not recorded"}</dd></div>
        {run.found?.map(({ kind, share }) => <div key={kind}><dt>“{kind}” rows found</dt><dd>{Math.round(share * 100)}%</dd></div>)}
      </dl>
      <p className="t-means">{run.note}</p>
    </section>
  );
}

/** Recorded runs, two at a time. Only runs of the same test are ever offered together. */
export default function Observatory() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(), still = useStill();
  const [at, setAt] = useState(0), [picks, setPicks] = useState<Record<Side, string>>({ a: GROUPS[0].runs[0].id, b: GROUPS[0].runs[3].id });
  const group = GROUPS[at], guess = guessing(group), run = (side: Side) => group.runs.find(({ id }) => id === picks[side])!, [a, b] = [run("a"), run("b")];
  const visit = (next: number) => { setAt(next); setPicks({ a: GROUPS[next].runs[0].id, b: GROUPS[next].runs[next ? 1 : 3].id }); };
  // The chart starts at the guess: what stands above the line is what the model is worth.
  const worth = group.runs.map(({ accuracy }) => (accuracy - guess) * 100), top = Math.max(1, ...worth), low = Math.min(-1, ...worth), scale = 168 / (top - low), zero = 34 + top * scale, wide = 340 / group.runs.length;
  const pick = (side: Side) => (id: string) => setPicks({ ...picks, [side]: id });
  return (
    <div ref={ref} className="t-room" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <div className="t-pairs" role="group" aria-label="Choose a test">{GROUPS.map(({ id, name }, i) => <button key={id} type="button" aria-pressed={i === at} onClick={() => visit(i)}>{name}</button>)}</div>
      <div className="t-bench">
        <Station side="a" group={group} run={a} onPick={pick("a")} />
        <div className="t-middle">
          <figure className="b-screen">
            <p>Points above or below a plain guess</p>
            <svg viewBox="0 0 420 270" role="img" aria-label={group.runs.map(({ name }, i) => `${name}: ${worth[i].toFixed(1)} points.`).join(" ")}>
              {group.runs.map(({ id }, i) => { const x = 58 + i * wide, high = Math.max(2, Math.abs(worth[i]) * scale), up = worth[i] >= 0, sides = (["a", "b"] as const).filter((side) => picks[side] === id); return <g key={id}><rect x={x} y={up ? zero - high : zero} width={wide - 22} height={high} rx="5" fill={sides.length ? COLOUR[sides[0]] : "#4c7a80"} stroke="#0b2028" strokeWidth="2.6" /><text x={x + (wide - 22) / 2} y={up ? zero - high - 8 : zero + high + 19} textAnchor="middle" fill="#fff6e4" fontSize="18" fontWeight="600">{up ? "+" : "−"}{Math.abs(worth[i]).toFixed(1)}</text><text x={x + (wide - 22) / 2} y="258" textAnchor="middle" fill={sides.length ? "#ffe3a0" : "#b5d4ce"} fontSize="16" fontWeight="700">{sides.map((side) => side.toUpperCase()).join(" · ") || "·"}</text></g>; })}
              <path d={`M36 ${zero}H404`} stroke="#fff3c4" strokeWidth="3" strokeDasharray="8 6" /><text x="30" y={zero + 5} textAnchor="end" fill="#fff3c4" fontSize="14">0</text>
            </svg>
            <figcaption>The dashed line is always answering “{group.guess}”: {percent(guess)}.</figcaption>
          </figure>
          <div className="t-notes" role="status"><h3>What is the difference?</h3><ul>{compare(group, a, b).map((text) => <li key={text}>{text}</li>)}</ul></div>
          <div className="t-floor"><Inhabitant who="tester" /></div>
        </div>
        <Station side="b" group={group} run={b} onPick={pick("b")} />
      </div>
      <dl className="o-card" aria-label="How the test was done">{([["Task", group.task], ["Family", group.family], ["Data", group.data], ["Method", group.method], ["Machine", group.machine]] as const).map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>
    </div>
  );
}
