"use client";

import { useState } from "react";
import { GOALS, run, STAGES, TOOLS, type Tool } from "./plan";

const ALL = Object.keys(TOOLS) as Tool[];
const MARKS = { ok: "✓", failed: "✕", skipped: "–" } as const, SAID = { ok: "done", failed: "failed", skipped: "not done" } as const;

/** Steps through a pretend agent's decisions. Nothing is looked up, sent or booked, and the page says so. */
export default function Agent() {
  const [goal, setGoal] = useState(GOALS[0].goal);
  const [tools, setTools] = useState<Tool[]>(ALL);
  const [trouble, setTrouble] = useState(true);
  const [reached, setReached] = useState(0), [open, setOpen] = useState(0);
  const stages = run(goal, tools, trouble), stage = stages[open];
  const again = () => { setReached(0); setOpen(0); };
  const next = () => { const to = Math.min(STAGES.length - 1, reached + 1); setReached(to); setOpen(to); };
  return (
    <div className="b-stack">
      <label className="b-write">Give it a goal<input type="text" maxLength={120} value={goal} onChange={(event) => { setGoal(event.target.value); again(); }} /></label>
      <div className="b-tries">{GOALS.map(({ goal: line }) => <button key={line} type="button" onClick={() => { setGoal(line); again(); }}>{line}</button>)}</div>
      <div className="b-knobs">
        <fieldset><legend>Tools it may use</legend>{ALL.map((tool) => <button key={tool} type="button" aria-pressed={tools.includes(tool)} onClick={() => { setTools(tools.includes(tool) ? tools.filter((item) => item !== tool) : ALL.filter((item) => item === tool || tools.includes(item))); again(); }}>{TOOLS[tool]}</button>)}</fieldset>
        <fieldset><legend>Its first tool</legend>{[["Fails once", true], ["Works first time", false]].map(([name, value]) => <button key={String(name)} type="button" aria-pressed={trouble === value} onClick={() => { setTrouble(value as boolean); again(); }}>{name}</button>)}</fieldset>
      </div>
      <div className="b-run">
        <ol aria-label="What the agent does">{stages.map(({ name }, i) => <li key={name}><button type="button" disabled={i > reached} aria-current={i === open ? "step" : undefined} onClick={() => setOpen(i)}><b>{i + 1}</b>{name}</button></li>)}</ol>
        <div className="b-screen" role="status">
          <p>Simulated · step {open + 1} of {STAGES.length}</p>
          <h4>{stage.name}</h4>
          <ul key={open}>{stage.lines.map(({ text, state }) => <li key={text} data-state={state}>{state && <b><span aria-hidden="true">{MARKS[state]}</span><span className="sr-only">{SAID[state]}: </span></b>}{text}</li>)}</ul>
          <p className="b-because"><strong>Why?</strong> {stage.why}</p>
        </div>
      </div>
      <div className="b-go"><button type="button" className="j-button" onClick={reached === STAGES.length - 1 ? again : next}>{reached === STAGES.length - 1 ? "Start again" : `Next: ${STAGES[reached + 1].toLowerCase()}`}</button></div>
    </div>
  );
}
