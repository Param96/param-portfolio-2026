"use client";

import { useState } from "react";
import { alike, MAP, SAYINGS, shared, SIDES } from "./meaning";

const COLOURS = ["#ffc65c", "#b9a0ff"] as const;
const place = (i: number) => [210 + MAP[i][0] * 150, 130 - MAP[i][1] * 130] as const;

/** Sentences as points on a map of meaning. The numbers are chosen by hand; the similarity is worked out from them. */
export default function Embeddings() {
  const [pair, setPair] = useState<[number, number]>([0, 1]);
  const [a, b] = pair.map((i) => SAYINGS[i]), near = alike(a.at, b.at), same = shared(a.text, b.text);
  const others = SAYINGS.map((item, i) => ({ ...item, i, near: alike(a.at, item.at) })).filter(({ i }) => i !== pair[0]).sort((x, y) => y.near - x.near);
  return (
    <div className="b-stack">
      <div className="b-choose">{(["First sentence", "Second sentence"] as const).map((name, n) => (
        <label key={name}><i style={{ background: COLOURS[n] }} aria-hidden="true" />{name}<select value={pair[n]} onChange={(event) => { const next: [number, number] = [...pair]; next[n] = Number(event.target.value); setPair(next); }}>{SAYINGS.map(({ text }, i) => <option key={text} value={i}>{text}</option>)}</select></label>
      ))}</div>
      <div className="b-pair">
        <figure className="b-screen">
          <p>Each sentence as six numbers</p>
          <div className="b-bars">{SIDES.map((side, i) => <div key={side}><span>{side}</span>{[a, b].map(({ at }, n) => <i key={n} style={{ width: `${Math.max(2, at[i] * 100)}%`, background: COLOURS[n] }} title={at[i].toFixed(2)}><b className="sr-only">{["first", "second"][n]} {at[i].toFixed(2)}</b></i>)}</div>)}</div>
        </figure>
        <figure className="b-screen">
          <p>A map of meaning. Neighbours are alike</p>
          <svg viewBox="0 0 420 260" className="b-map" role="img" aria-label={`A map of the nine sentences. The closest to “${a.text}” is “${others[0].text}”`}>
            <path d={`M${place(pair[0]).join(" ")}L${place(pair[1]).join(" ")}`} stroke="#fff6e4" strokeWidth="3" strokeDasharray="4 8" strokeLinecap="round" />
            {SAYINGS.map(({ text }, i) => { const [x, y] = place(i), n = pair.indexOf(i); return <g key={text} onClick={() => i !== pair[0] && setPair([pair[0], i])}><circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="22" fill="transparent" /><circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={[7, 17, 9][n + 1]} fill={n < 0 ? "#7fd8cd" : COLOURS[n]} stroke="#0b2028" strokeWidth="3" /></g>; })}
          </svg>
        </figure>
      </div>
      <p className="b-said" role="status">Similarity <strong>{near.toFixed(2)}</strong>, where 1 is the same meaning and 0 is nothing in common. {same.length ? `They share the word “${same[0]}”.` : near > 0.8 && pair[0] !== pair[1] ? "And yet they do not share a single important word." : "They share no important words."}</p>
      <div><h4>Closest to “{a.text}”</h4><ol className="b-near">{others.slice(0, 4).map(({ text, i, near: value }) => <li key={text}><button type="button" aria-pressed={pair[1] === i} onClick={() => setPair([pair[0], i])}><span>{text}</span><i aria-hidden="true"><b style={{ width: `${value * 100}%` }} /></i>{value.toFixed(2)}</button></li>)}</ol></div>
    </div>
  );
}
