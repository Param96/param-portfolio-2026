"use client";

import { useMemo, useState } from "react";
import { best, HANDFULS, height, sample, TOP, trials, verdict } from "./curve";

const W = 420, H = 260, px = (x: number) => ((x + 1) / 2) * W, py = (y: number) => H / 2 - Math.max(-1.6, Math.min(1.6, y)) * 92;
const SAID = {
  "Underfitting": "The curve is too simple to follow the pattern, so it is wrong about both sets.",
  "Good generalisation": "It has found the pattern. It does about as well on points it has never seen.",
  "Overfitting": "It bends to reach every point it was shown, and the points it was not shown pay for it.",
} as const;
/** Large errors are drawn at the top edge, or the interesting part would be flat. */
const CAP = 0.6;

/** Real least-squares fits to made-up points, with some of the points kept back to check with. */
export default function Overfitting() {
  const [turn, setTurn] = useState(0), [degree, setDegree] = useState(1);
  const seed = HANDFULS[turn % HANDFULS.length], { train, held } = useMemo(() => sample(seed), [seed]), all = useMemo(() => trials(seed), [seed]);
  const here = all[degree - 1], said = verdict(all, degree), ex = (d: number) => 46 + ((d - 1) * (W - 70)) / (TOP - 1), ey = (error: number) => 216 - (Math.min(CAP, error) / CAP) * 180;
  const line = (key: "train" | "held") => all.map((trial) => `${ex(trial.degree).toFixed(1)} ${ey(trial[key]).toFixed(1)}`).join("L");
  return (
    <div className="b-stack">
      <label className="b-slide">Model complexity <output>{degree === 1 ? "a straight line" : `${degree - 1} bend${degree === 2 ? "" : "s"} at most`}</output><input type="range" min="1" max={TOP} value={degree} onChange={(event) => setDegree(Number(event.target.value))} /></label>
      <div className="b-pair">
        <figure className="b-screen">
          <p>The model’s curve</p>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The fitted curve. ${said}.`}>
            <path d={`M${Array.from({ length: 141 }, (_, i) => { const x = -1 + i / 70; return `${px(x).toFixed(1)} ${py(height(here.curve, x)).toFixed(1)}`; }).join("L")}`} fill="none" stroke="#8ff5e6" strokeWidth="4" strokeLinejoin="round" />
            {train.map(({ x, y }) => <circle key={x} cx={px(x).toFixed(1)} cy={py(y).toFixed(1)} r="6.5" fill="#ffc65c" stroke="#0b2028" strokeWidth="2.4" />)}
            {held.map(({ x, y }) => <path key={x} d="M0-8L8 0L0 8L-8 0Z" transform={`translate(${px(x).toFixed(1)} ${py(y).toFixed(1)})`} fill="none" stroke="#d3c3ff" strokeWidth="3" />)}
          </svg>
          <figcaption><i data-key="train" aria-hidden="true" />It learned from these <i data-key="held" aria-hidden="true" />Kept back to check</figcaption>
        </figure>
        <figure className="b-screen">
          <p>Typical mistake at each complexity</p>
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Training error ${here.train.toFixed(2)}, validation error ${here.held.toFixed(2)}.`}>
            <path d={`M46 24V216H${W - 14}`} fill="none" stroke="#9fc4bf" strokeWidth="2" />
            <path d={`M${ex(degree).toFixed(1)} 24V216`} stroke="#fff6e4" strokeWidth="2" strokeDasharray="4 6" />
            <path d={`M${line("train")}`} fill="none" stroke="#ffc65c" strokeWidth="4" strokeLinejoin="round" /><path d={`M${line("held")}`} fill="none" stroke="#d3c3ff" strokeWidth="4" strokeLinejoin="round" />
            <circle cx={ex(degree)} cy={ey(here.train)} r="7" fill="#ffc65c" stroke="#0b2028" strokeWidth="2.4" /><circle cx={ex(degree)} cy={ey(here.held)} r="7" fill="#d3c3ff" stroke="#0b2028" strokeWidth="2.4" />
            <g fill="#e6f6ee" fontSize="14"><text x="46" y="242">simple</text><text x={W - 14} y="242" textAnchor="end">complex</text><text x="38" y="34" textAnchor="end">more</text><text x="38" y="216" textAnchor="end">less</text></g>
          </svg>
          <figcaption><i data-key="train" aria-hidden="true" />Training {here.train.toFixed(2)} <i data-key="held" aria-hidden="true" />Validation {here.held.toFixed(2)}{here.held > CAP && " (off the chart)"}</figcaption>
        </figure>
      </div>
      <p className="b-said" role="status"><strong>{said}.</strong> {SAID[said]}</p>
      <div className="b-go"><button type="button" className="j-button" onClick={() => setDegree(best(all).degree)}>Show me the best one</button><button type="button" className="j-button j-button-plain" onClick={() => setTurn(turn + 1)}>Try other points</button></div>
    </div>
  );
}
