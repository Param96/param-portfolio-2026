"use client";

import { useEffect, useReducer, useRef } from "react";
import { percent } from "@/content/workshop";
import { Stand } from "../../castle/Stand";
import Creature from "../../journey/Creature";
import { useOnScreen, useStill } from "../../journey/scenery";
import { sound } from "../../sound/engine";
import Dial from "../Dial";
import Machine from "./Machine";
import { CONTROLS, recreate, RULES, LABELS, USUAL, type Control, type Settings } from "./recreate";
import { activate, apart, APART, begin, busy, cold, cycling, grown, lit, pause, progress, ready, scores, step, stop, TICK, type Phase, type Reactor as State } from "./simulation";

/** Batches of records that hold a few of every label at the usual size. */
const BATCHES = [3, 1, 2, 5, 8] as const;
interface Ended { no: number; settings: Settings; guess: number; labels: number; rules: number }
interface Room { reactor: State; settings: Settings; runs: Ended[]; no: number; batch: number }
type Move = { do: "power" | "begin" | "pause" | "stop" | "tick" | "reset" | "batch" } | { do: "set"; control: Control; value: number };
const ROOM: Room = { reactor: cold(), settings: USUAL, runs: [], no: 0, batch: 0 };

function move(room: Room, action: Move): Room {
  const { reactor, settings, batch } = room;
  switch (action.do) {
    case "power": return { ...room, reactor: reactor.powered ? cold() : activate() };
    case "begin": return ready(reactor) && !cycling(reactor) ? { ...room, reactor: begin(reactor, recreate(settings, BATCHES[batch])) } : room;
    case "pause": return { ...room, reactor: pause(reactor) };
    case "stop": return { ...room, reactor: stop(reactor) };
    // A trial belongs to the settings it began with, so changing one ends it.
    case "set": return { ...room, settings: { ...settings, [action.control]: action.value }, reactor: ready(reactor) ? { ...cold(), powered: true } : reactor };
    case "batch": return { ...room, batch: (batch + 1) % BATCHES.length, reactor: ready(reactor) ? { ...cold(), powered: true } : reactor };
    case "reset": return ROOM;
    case "tick": {
      const next = step(reactor), last = scores(next);
      if (next.phase !== "complete" || reactor.phase === "complete" || !last || !next.trial) return { ...room, reactor: next };
      const no = room.no + 1;
      return { ...room, reactor: next, no, runs: [{ no, settings, guess: next.trial.guess, labels: last.labels, rules: last.rules }, ...room.runs].slice(0, 5) };
    }
  }
}

const NAMES: Record<Phase, string> = { standby: "Standby", initialising: "Initialising", running: "Running", stable: "Stable", unstable: "Unstable", complete: "Complete", error: "Stopped" };
/** What each state sounds like, for anyone with the sound on. */
const CUES: Partial<Record<Phase, Parameters<typeof sound.chime>>> = {
  initialising: [[[196, 0, 0.5], [262, 0.7, 0.5], [330, 1.4, 0.5], [392, 2.1, 0.5], [523, 2.8, 0.9]], "triangle"],
  running: [[[262, 0, 0.4], [392, 0.14, 0.6]]],
  stable: [[[392, 0, 1.6], [587, 0.1, 1.8]]],
  unstable: [[[311, 0, 0.3], [233, 0.34, 0.3], [311, 0.68, 0.3], [233, 1.02, 0.4]], "triangle"],
  complete: [[[523, 0, 0.7], [659, 0.13, 0.7], [784, 0.26, 0.8], [1047, 0.42, 1.8]]],
  error: [[[220, 0, 0.5], [165, 0.3, 0.6], [110, 0.6, 1.2]], "triangle"],
};
const Gauge = ({ name, value, hot }: { name: string; value: number | null; hot: number }) => (
  <div className="r-gauge" data-hot={value !== null && value < hot || undefined}>
    <svg viewBox="-40 -40 80 58" aria-hidden="true"><path d="M-32 8A33 33 0 1 1 32 8Z" fill="#fff6dc" stroke="#2a1d18" strokeWidth="3.4" strokeLinejoin="round" /><path d="M-24 4A24 24 0 1 1 24 4" fill="none" stroke="#2f8583" strokeWidth="5" />{hot > 0 && <path d="M-24 4A24 24 0 1 1 24 4" pathLength="100" strokeDasharray={`${(hot * 100).toFixed(1)} 200`} fill="none" stroke="#d9482b" strokeWidth="5" />}<path className="r-needle" d="M0 5L-2.6 0L0-21L2.6 0Z" fill="#2a1d18" style={{ transform: `rotate(${(-99 + (value ?? 0) * 198).toFixed(0)}deg)` }} /><circle r="4.4" fill="#c99a4e" stroke="#2a1d18" strokeWidth="2.4" /></svg>
    <dt>{name}</dt><dd>{value === null ? "–" : percent(value)}</dd>
  </div>
);


function report({ phase, paused, powered, trial }: State, now: ReturnType<typeof scores>): string {
  if (paused) return "Paused. Nothing moves until you let it.";
  if (phase === "standby") return powered ? "Awake and ready. Set the dials and start a trial." : "Asleep. Pull the lever to wake it.";
  if (phase === "initialising") return "Waking up, one part at a time.";
  if (trial?.missing) return phase === "error" ? `No “${trial.missing}” record landed in the training pile, so it cannot learn that label. Make more records, keep fewer back, or try a fresh batch.` : "Making up the records.";
  if (phase === "running") return "Making up the records, and labelling them with the five rules.";
  if (phase === "stable") return "The tree is growing. Its two scores agree.";
  if (phase === "unstable") return "The two scores are pulling apart. The labels no longer say what the rules say.";
  if (!trial || !now) return "";
  if (now.labels <= trial.guess + 0.02) return "Finished, and no better than a guess.";
  if (apart(now) > APART) return `Finished. By its labels it scores ${percent(now.labels)}. By the rules it was really after, ${percent(now.rules)}.`;
  return now.labels > 0.985 ? `Finished, with ${percent(now.labels)}. It has found the rules that wrote the labels, and nothing more.` : `Finished, with ${percent(now.labels)}. The tree is too short to hold all five rules.`;
}
function advice({ scrambled, depth, rows }: Settings): string {
  if (scrambled >= 15) return "The score is measured against labels, and some of them are wrong. Even a tree that knows the rules perfectly would be marked down for it.";
  if (scrambled) return "A few wrong labels cost a little of the score at once. Raise it further and watch the first two gauges separate.";
  if (depth < 4) return "Five rules need several questions in a row. A short tree runs out of questions first.";
  if (rows < 400) return "“Invalid” records are rare, about one in a hundred. A small batch may hold none at all.";
  return "Clean labels made by simple rules are easy to copy. This is how a score of 100% can mean very little.";
}

/** The experiment behind the perfect score, to run again. The model is really trained here (recreate.ts). */
export default function Reactor() {
  const [{ reactor, settings, runs, batch }, act] = useReducer(move, ROOM);
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(), still = useStill();
  const { phase, paused, powered, trial } = reactor, going = busy(reactor) && onScreen, on = cycling(reactor), now = scores(reactor), made = progress(reactor);
  const guess = trial && !trial.missing ? trial.guess : null, flow = on ? 0.35 + (now?.labels ?? 0) * 0.4 : 0;
  useEffect(() => {
    if (!going) return;
    const timer = window.setInterval(() => { if (!document.hidden) act({ do: "tick" }); }, TICK * 1000);
    return () => window.clearInterval(timer);
  }, [going]);
  const before = useRef<Phase>("standby");
  useEffect(() => {
    if (before.current !== phase && CUES[phase]) sound.chime(...CUES[phase]);
    before.current = phase;
  }, [phase]);
  // The wheels change speed without jumping.
  const pace = Math.round(flow * 8) / 8;
  useEffect(() => {
    for (const part of ref.current?.querySelectorAll(".r-spin, .r-flow, .r-orbit") ?? []) for (const turning of part.getAnimations()) turning.updatePlaybackRate(0.35 + pace * 3);
  }, [pace, onScreen, still, phase, ref]);

  const shown = on || phase === "complete" ? now : null, parted = runs.find((run) => run.rules >= 0.9 && run.rules - run.labels >= 0.25);
  const GAUGES = [{ name: "Matches the labels", value: shown?.labels ?? null }, { name: "Matches the rules", value: shown?.rules ?? null }, { name: "Just guessing", value: shown ? guess : null }] as const;
  return (
    <div ref={ref} className="r-room" data-phase={phase} data-powered={powered || undefined} data-lit={lit(reactor)} data-held={paused || undefined} data-paused={!onScreen || undefined} data-still={still || undefined}>
      <div className="r-scene">
        <Machine made={made} flow={flow} />
        <div className="r-floor"><Stand at={[-176, 0, 0.86]} tall={[-120, 0, 0.6]}><Creature kind="robot" className="inspector" roam={[1.2, 0]} /></Stand></div>
      </div>
      <div className="r-panel">
        <div className="r-screen">
          <p className="r-state"><i aria-hidden="true" /><span role="status"><strong>{paused ? "Paused" : NAMES[phase]}</strong> {report(reactor, now)}</span></p>
          <div className="r-bar" role="progressbar" aria-label="The tree growing" aria-valuenow={Math.round(made * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${(made * 100).toFixed(1)}%` }} /></div>
          <p className="r-level-of">{on || phase === "complete" ? `Level ${Math.max(1, grown(reactor))} of ${settings.depth}` : `Batch ${batch + 1} of ${BATCHES.length}`}</p>
        </div>
        <dl className="r-gauges" aria-label="Scores on the records kept back">{GAUGES.map(({ name, value }) => <Gauge key={name} name={name} value={value} hot={name === "Just guessing" ? 0 : (guess ?? 0)} />)}</dl>
        <div className="r-buttons">
          <button type="button" className="r-lever" role="switch" aria-checked={powered} onClick={() => act({ do: "power" })}><svg viewBox="0 0 34 48" aria-hidden="true"><rect x="8" y="3" width="18" height="42" rx="9" fill="#12333a" stroke="#2a1d18" strokeWidth="3" /><path className="r-handle" d="M17 34V16" stroke="#2a1d18" strokeWidth="6" strokeLinecap="round" /><circle className="r-handle" cx="17" cy="14" r="9" fill="#d9482b" stroke="#2a1d18" strokeWidth="3" /></svg><span>{powered ? "Power off" : "Activate the reactor"}</span></button>
          {on ? <><button type="button" className="j-button" onClick={() => act({ do: "pause" })}>{paused ? "Carry on" : "Pause"}</button><button type="button" className="j-button j-button-plain" onClick={() => act({ do: "stop" })}>Stop</button></>
            : <button type="button" className="j-button" disabled={!ready(reactor)} onClick={() => act({ do: "begin" })}>{runs.length ? "Run another trial" : "Start the trial"}</button>}
          <button type="button" className="b-link" onClick={() => act({ do: "batch" })}>Fresh batch</button>
          <button type="button" className="b-link" onClick={() => act({ do: "reset" })}>Reset</button>
        </div>
        <div className="r-dials" role="group" aria-label="Controls">{CONTROLS.map(({ id, name, hint, min, max, step }) => <Dial key={id} name={name} hint={hint} min={min} max={max} step={step} value={settings[id]} shown={id === "scrambled" || id === "held" ? `${settings[id]}%` : settings[id].toLocaleString("en")} onChange={(value) => act({ do: "set", control: id, value })} />)}</div>
        <p className="r-why"><strong>Why?</strong> {advice(settings)}</p>
      </div>
      <div className="r-log">
        <div><h3>The five rules</h3><ol className="r-rules">{RULES.map(({ when, gives }) => <li key={when}>If {when}: <strong>{LABELS[gives]}</strong></li>)}</ol><p><strong>A challenge:</strong> make the first two gauges differ by 25 points, while the tree still matches the rules 90% of the time. {parted ? `Done, on run ${parted.no}.` : "It can be done."}</p></div>
        <div className="r-runs"><table><caption>Your last runs</caption>{runs.length ? <><thead><tr><th scope="col">Run</th><th scope="col">Records</th><th scope="col">Scrambled</th><th scope="col">Depth</th><th scope="col">Labels</th><th scope="col">Rules</th><th scope="col">Guess</th></tr></thead><tbody>{runs.map((run) => <tr key={run.no}><th scope="row">{run.no}</th><td>{run.settings.rows}</td><td>{run.settings.scrambled}%</td><td>{run.settings.depth}</td><td>{percent(run.labels)}</td><td>{percent(run.rules)}</td><td>{percent(run.guess)}</td></tr>)}</tbody></> : <tbody><tr><td>Nothing yet. Finish a trial and its scores are written here, so you can compare.</td></tr></tbody>}</table></div>
      </div>
    </div>
  );
}
