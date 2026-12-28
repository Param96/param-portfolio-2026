"use client";

import { useEffect, useState } from "react";
import Inhabitant from "../../journey/Inhabitant";
import { useOnScreen, useStill } from "../../journey/scenery";
import { sound } from "../../sound/engine";
import { useLab } from "../lab";
import { truth } from "../bench/curve";
import Dial from "../Dial";
import { compare, HANDFULS, height, NAMES, PAIRS, points, RANGE, RIDGES, said, test, type Result, type Setup, type Verdict } from "./trial";

type Side = "a" | "b";
const SIDES = ["a", "b"] as const, COLOUR = { a: "#7fe3d4", b: "#ffb08a" } as const;
const W = 420, H = 230, px = (x: number) => (((x + 1) / 2) * W).toFixed(1), py = (y: number) => (H / 2 - Math.max(-1.35, Math.min(1.35, y)) * 82).toFixed(1);
const trace = (f: (x: number) => number) => `M${Array.from({ length: 141 }, (_, i) => { const x = -1 + i / 70; return `${px(x)} ${py(f(x))}`; }).join("L")}`;
const PATTERN = trace(truth);
const MEANS: Record<Verdict, string> = {
  "Underfitting": "Too simple, or held back too hard. It is already wrong about the points it was shown.",
  "Good generalisation": "It found the pattern. New points go about as well as they could.",
  "Overfitting": "It learned the accidents too. It looks good on its own points, and slips on new ones.",
};
/** Errors above this are drawn at the top edge. */
const CAP = 0.8, ex = (c: number) => 50 + ((c - 1) * 350) / 11, ey = (error: number) => 236 - (Math.min(CAP, error) / CAP) * 200;
const same = (a: Setup, b: Setup) => (Object.keys(a) as (keyof Setup)[]).every((key) => a[key] === b[key]);

function Station({ side, setup, result, seed, fitting, onSet, onRun }: { side: Side; setup: Setup; result: Result | null; seed: number; /** The complexity on show while it is being fitted. */ fitting: number; onSet: (setup: Setup) => void; onRun: () => void }) {
  const { train, held } = points(setup, seed), fresh = result && same(result.setup, setup), name = side.toUpperCase();
  const state = fitting ? "Fitting" : !result ? "Not run yet" : fresh ? result.verdict : "Settings changed";
  const dial = (key: keyof Setup, step: number, hint: string) => <Dial name={NAMES[key]} hint={hint} min={RANGE[key][0]} max={RANGE[key][1]} step={step} value={setup[key]} shown={said(key, setup[key])} spoken={said(key, setup[key])} onChange={(value) => onSet({ ...setup, [key]: value })} />;
  return (
    <section className="t-station" data-side={side} aria-labelledby={`station-${side}`}>
      <header><h3 id={`station-${side}`}>Experiment {name}</h3><p className="t-status" data-state={fitting ? "busy" : fresh ? result.verdict : "idle"}><i aria-hidden="true" />{state}</p></header>
      <figure className="b-screen">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={fresh ? `The fitted curve of experiment ${name}. ${result.verdict}.` : `The points for experiment ${name}, waiting for a curve.`}>
          <path d={PATTERN} fill="none" stroke="#fff6e4" strokeWidth="2" strokeDasharray="3 8" strokeLinecap="round" opacity=".7" />
          {held.filter((_, i) => i % 3 === 0).map(({ x, y }) => <path key={x} d="M0-5L5 0L0 5L-5 0Z" transform={`translate(${px(x)} ${py(y)})`} fill="none" stroke="#d3c3ff" strokeWidth="2" />)}
          {train.map(({ x, y }) => <circle key={x} cx={px(x)} cy={py(y)} r="5" fill="#ffc65c" stroke="#0b2028" strokeWidth="2" />)}
          {result && (fitting || fresh) && <path d={trace((x) => height(result.curve, x))} fill="none" stroke={COLOUR[side]} strokeWidth="4" strokeLinejoin="round" />}
        </svg>
        <figcaption><i data-key="train" aria-hidden="true" />Trained on <i data-key="held" aria-hidden="true" />Kept back <span aria-hidden="true">┄</span> True pattern</figcaption>
      </figure>
      <dl className="t-scores">{(["train", "held"] as const).map((key) => <div key={key} data-key={key}><dt>{key === "train" ? "Training error" : "Validation error"}</dt><dd>{result && fresh && !fitting ? result[key].toFixed(2) : "–"}</dd><i aria-hidden="true"><b style={{ width: `${result && fresh ? Math.min(100, (result[key] / CAP) * 100) : 0}%` }} /></i></div>)}</dl>
      <p className="t-means">{fitting ? "Fitting the curve…" : result && fresh ? MEANS[result.verdict] : result ? "The settings have moved since the last run. Run it again." : "Set the dials, then run it."}</p>
      <div className="t-dials">{dial("complexity", 1, "How much the curve may bend")}{dial("noise", 0.01, "How far points stray by chance")}{dial("size", 1, "How many it learns from")}{dial("hold", 1, "How strongly it is kept simple")}</div>
      <button type="button" className="j-button" onClick={onRun}>Run experiment {name}</button>
    </section>
  );
}

/** Two models, side by side, on the same made-up points. Every number is worked out here and now (trial.ts). */
export default function Testing() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(), still = useStill(), read = useLab((state) => state.read);
  const [setups, setSetups] = useState<Record<Side, Setup>>({ a: PAIRS[0].a, b: PAIRS[0].b }), [turn, setTurn] = useState(0);
  const [results, setResults] = useState<Record<Side, Result | null>>({ a: null, b: null }), [at, setAt] = useState<Record<Side, number>>({ a: 0, b: 0 });
  const seed = HANDFULS[turn % HANDFULS.length], busy = at.a > 0 || at.b > 0;
  // The curve is shown bending more and more until it reaches the complexity that was asked for.
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => {
      const on = (side: Side) => (at[side] && at[side] < setups[side].complexity ? at[side] + 1 : 0), next = { a: on("a"), b: on("b") };
      setAt(next);
      if (!next.a && !next.b) sound.chime([[523, 0, 0.5], [784, 0.12, 0.9]]);
    }, 110);
    return () => window.clearTimeout(timer);
  }, [at, busy, setups]);

  const run = (...sides: Side[]) => {
    setResults((now) => ({ ...now, ...Object.fromEntries(sides.map((side) => [side, test(setups[side], seed)])) }));
    if (!still) setAt((now) => ({ ...now, ...Object.fromEntries(sides.map((side) => [side, 1])) }));
  };
  const set = (side: Side, setup: Setup) => { setAt((now) => ({ ...now, [side]: 0 })); setSetups((now) => ({ ...now, [side]: setup })); };
  const clear = (next: Record<Side, Setup>) => { setSetups(next); setResults({ a: null, b: null }); setAt({ a: 0, b: 0 }); };
  const shown = (side: Side): Result | null => { const result = results[side]; return result && at[side] ? { ...result, curve: test({ ...setups[side], complexity: at[side] }, seed).curve } : result; };
  const ready = SIDES.filter((side) => results[side] && !at[side] && same(results[side].setup, setups[side])), both = ready.length === 2;
  const path = (result: Result, key: "train" | "held") => `M${result.sweep.map((errors, i) => `${ex(i + 1).toFixed(1)} ${ey(errors[key]).toFixed(1)}`).join("L")}`;

  return (
    <div ref={ref} className="t-room" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <div className="t-pairs" role="group" aria-label="Ready-made comparisons">{PAIRS.map(({ name, a, b }) => <button key={name} type="button" aria-pressed={same(setups.a, a) && same(setups.b, b)} onClick={() => clear({ a, b })}>{name}</button>)}</div>
      <div className="t-bench">
        <Station side="a" setup={setups.a} result={shown("a")} seed={seed} fitting={at.a} onSet={(setup) => set("a", setup)} onRun={() => run("a")} />
        <div className="t-middle">
          <figure className="b-screen">
            <p>Error at every complexity</p>
            <svg viewBox="0 0 420 270" role="img" aria-label={ready.length ? ready.map((side) => `Experiment ${side.toUpperCase()}: training error ${results[side]!.train.toFixed(2)}, validation error ${results[side]!.held.toFixed(2)}, at complexity ${setups[side].complexity}.`).join(" ") : "Empty until an experiment is run."}>
              <path d="M50 30V236H404" fill="none" stroke="#9fc4bf" strokeWidth="2" /><g fill="#e6f6ee" fontSize="15"><text x="50" y="260">simple</text><text x="404" y="260" textAnchor="end">complex</text><text x="42" y="42" textAnchor="end">more</text><text x="42" y="236" textAnchor="end">less</text></g>
              {ready.map((side) => { const result = results[side]!, x = ex(setups[side].complexity); return <g key={side} fill="none" stroke={COLOUR[side]} strokeLinejoin="round" strokeLinecap="round"><path d={path(result, "train")} strokeWidth="3" strokeDasharray="2 8" /><path d={path(result, "held")} strokeWidth={side === "a" ? 9 : 4} /><path d={`M${x} ${ey(result.train)}V${ey(result.held)}`} strokeWidth="2" opacity=".7" /><circle cx={x} cy={ey(result.held)} r="11" fill={COLOUR[side]} stroke="#0b2028" strokeWidth="2.6" /><text x={x} y={ey(result.held) + 5} textAnchor="middle" fill="#0b2028" stroke="none" fontSize="15" fontWeight="700">{side.toUpperCase()}</text></g>; })}
              {!ready.length && <text x="227" y="140" textAnchor="middle" fill="#b5d4ce" fontSize="17">Run an experiment to draw this</text>}
            </svg>
            <figcaption>Solid: points kept back. Dotted: points it learned from.</figcaption>
          </figure>
          <div className="b-go"><button type="button" className="j-button t-both" disabled={busy} onClick={() => run("a", "b")}>Run both</button><button type="button" className="j-button j-button-plain" onClick={() => { setTurn(turn + 1); setResults({ a: null, b: null }); setAt({ a: 0, b: 0 }); }}>Fresh points</button><button type="button" className="b-link" onClick={() => { setTurn(0); clear({ a: PAIRS[0].a, b: PAIRS[0].b }); }}>Reset</button></div>
          <div className="t-notes" role="status"><h3>What happened?</h3>{both ? <ul>{compare(results.a!, results.b!).map((text) => <li key={text}>{text}</li>)}</ul> : <p>{busy ? "Watching the curves settle…" : "Run both, and the difference is written here."}</p>}</div>
          <div className="t-floor"><Inhabitant who="tester" /></div>
        </div>
        <Station side="b" setup={setups.b} result={shown("b")} seed={seed} fitting={at.b} onSet={(setup) => set("b", setup)} onRun={() => run("b")} />
      </div>
      <div className="t-foot"><p><strong>What this shows.</strong> A model is not judged on the points it learned from. As it gets more complex, its training error keeps falling, but past some point it is only memorising accidents, and new points suffer. More points, less noise or some regularisation push that point further away. {RIDGES.length - 1} strengths of regularisation are on the dial. It charges the model for large weights.</p><button type="button" className="b-link" onClick={() => read("overfitting", [])}>Open the note: Why does overfitting happen?</button></div>
    </div>
  );
}
