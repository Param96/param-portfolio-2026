"use client";

import { useState } from "react";
import { explain, handOver, TRIES, type Agent, type Handover as Move } from "./rule";

const AGENTS: { name: Agent; at: [number, number]; job: string }[] = [{ name: "Triage", at: [70, 96], job: "General questions" }, { name: "Coder", at: [350, 52], job: "Files and code" }, { name: "Researcher", at: [350, 164], job: "Web research" }];
const Bot = ({ name, at: [x, y], awake }: { name: Agent; at: [number, number]; awake: boolean }) => (
  <g transform={`translate(${x} ${y})`} stroke="#0b2028" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" opacity={name === "Researcher" ? 0.6 : 1}>
    {awake && <circle r="46" fill="#ffe9a8" opacity=".3" stroke="none" />}
    <path d="M0-28V-38" /><circle cy="-41" r="5" fill={awake ? "#ffd36b" : "#58777a"} /><rect x="-29" y="-28" width="58" height="42" rx="13" fill={awake ? "#f0c968" : "#8fb3aa"} /><rect x="-20" y="-20" width="40" height="22" rx="8" fill="#0c2a30" />
    {awake ? <g fill="#9ff7e9" stroke="none"><circle cx="-8" cy="-9" r="4" /><circle cx="8" cy="-9" r="4" /></g> : <path d="M-13-8H-4M4-8H13" stroke="#6d9a98" />}
    <text y="36" textAnchor="middle" fill="#fff6e4" stroke="none" fontSize="18.5" fontWeight="600">{name}</text>
  </g>
);
/** The message, with the letters that set the rule off picked out. */
function Marked({ text, hit }: Move) {
  const at = hit ? text.toLowerCase().indexOf(hit) : -1;
  return at < 0 ? <>{text}</> : <>{text.slice(0, at)}<mark>{text.slice(at, at + hit!.length)}</mark>{text.slice(at + hit!.length)}</>;
}

/** The rule that shares out the work in Jarvis, to be tried and tricked. */
export default function Handover() {
  const [text, setText] = useState(""), [talk, setTalk] = useState<Move[]>([]), last = talk.at(-1), active: Agent = last?.to ?? "Triage";
  const send = (message: string) => { const said = message.trim(); if (said) { setTalk([...talk, handOver(said, active)].slice(-20)); setText(""); } };
  return (
    <article id="handover" className="x-plate a-plate" aria-labelledby="handover-heading">
      <header><p className="x-kind" data-kind="Simulation">Simulation</p><h3 id="handover-heading">Who takes the message?</h3><p>This is the real rule from Jarvis. Send it a message, and see which letters it listens to.</p></header>
      <figure className="b-screen">
        <svg viewBox="0 0 420 212" role="img" aria-label={`The ${active} agent has the conversation.`}>
          <path d="M116 84C190 40 240 40 302 48" fill="none" stroke={active === "Coder" ? "#ffd36b" : "#5f8f8f"} strokeWidth="5" strokeLinecap="round" /><path d="M116 110C190 158 220 160 238 161M264 162H302" fill="none" stroke="#a4574a" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 11" />
          <path d="M243 152L258 171M258 152L243 171" stroke="#ff9d7c" strokeWidth="4" strokeLinecap="round" /><g fill="#b5d4ce" fontSize="17.5" textAnchor="middle"><text x="209" y="34">code · python · script</text><text x="206" y="194">nothing calls it yet</text></g>
          {AGENTS.map(({ name, at }) => <Bot key={name} name={name} at={at} awake={name === active} />)}
        </svg>
        <div className="a-said" role="status">{last ? <><p className="a-line">“<Marked {...last} />”</p><p>{explain(last)}</p>{last.from !== last.to && <p>From now on, the coding agent has the conversation.</p>}</> : <p>The triage agent has the conversation. Say something.</p>}</div>
      </figure>
      <div className="b-tries" role="group" aria-label="Messages to try">{TRIES.map((line) => <button key={line} type="button" onClick={() => { setTalk([handOver(line, "Triage")]); setText(""); }}>{line}</button>)}</div>
      <form className="a-ask" onSubmit={(event) => { event.preventDefault(); send(text); }}><label className="b-write">Your message<input value={text} maxLength={160} onChange={(event) => setText(event.target.value)} /></label><button type="submit" className="j-button" disabled={!text.trim()}>Send</button>{talk.length > 0 && <button type="button" className="b-link" onClick={() => setTalk([])}>New conversation</button>}</form>
      <p className="a-small">It reads and writes nothing, and no agent is started. What you type stays in this page.</p>
    </article>
  );
}
