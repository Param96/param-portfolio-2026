"use client";

import { INVESTIGATIONS, NOW } from "@/content/workshop";
import { useLivingSystemStore } from "@/lib/store";
import { useQuillion } from "../quillion/store";
import { useLab } from "./lab";

/** Three moments of somebody waving, joint by joint. Drawn by hand: no video, no person and no model is behind it. */
const POSES = [
  { x: 62, arm: [[14, 6], [18, 30]] }, { x: 170, arm: [[22, -12], [40, -26]] }, { x: 278, arm: [[20, -22], [24, -50]] },
] as const;
const Pose = ({ x, arm: [elbow, hand] }: (typeof POSES)[number]) => {
  const joints = [[0, 0], [-15, 22], [15, 22], [-26, 48], [-22, 72], [15 + elbow[0], 22 + elbow[1]], [15 + hand[0], 22 + hand[1]], [-10, 76], [10, 76], [-13, 106], [13, 106], [-15, 136], [15, 136]];
  const bones = [[1, 2], [1, 3], [3, 4], [2, 5], [5, 6], [1, 7], [2, 8], [7, 8], [7, 9], [8, 10], [9, 11], [10, 12]];
  return <g transform={`translate(${x} 74)`}><circle r="12" fill="#fff6dc" stroke="#2a4a52" strokeWidth="2.6" />{bones.map(([a, b]) => <path key={`${a}-${b}`} d={`M${joints[a]}L${joints[b]}`} stroke={b > 4 && b < 7 ? "#d9482b" : "#2a4a52"} strokeWidth="3" strokeLinecap="round" />)}{joints.slice(1).map(([jx, jy], i) => <circle key={i} cx={jx} cy={jy} r="4.6" fill={i === 5 ? "#d9482b" : "#ffcf6b"} stroke="#2a4a52" strokeWidth="2" />)}</g>;
};
/** What is unfinished, from the experiments' own records. */
const OPEN = INVESTIGATIONS.filter(({ origin }) => origin === "From a project");

/** The desk: what is being explored now, what is still open, the site's own terminal and the site's own Sir Quillion. */
export default function Workbench() {
  const toggleTerminal = useLivingSystemStore((state) => state.toggleTerminal);
  const talk = useQuillion((state) => state.talk), pick = useLab((state) => state.pick);
  return (
    <div className="d-desk">
      <article className="x-plate d-now" aria-labelledby="now-heading">
        <figure><svg viewBox="0 0 340 240" role="img" aria-label="A hand-drawn sketch of three stick figures, with dots at their joints, raising an arm.">{POSES.map((pose) => <Pose key={pose.x} {...pose} />)}<path d="M96 60C112 40 128 40 140 54M206 46C222 28 236 28 248 40" fill="none" stroke="#6a4fa8" strokeWidth="2.6" strokeDasharray="5 6" strokeLinecap="round" /></svg><figcaption>A sketch of the idea. No model drew it.</figcaption></figure>
        <div><p className="x-kind" data-kind={NOW.status}>{NOW.status}</p><h3 id="now-heading">{NOW.title}</h3><p>{NOW.text}</p><p className="a-small">{NOW.caution}</p></div>
      </article>
      <article className="x-plate d-open" aria-labelledby="open-heading">
        <h3 id="open-heading">Still open on the desk</h3>
        <ul>{OPEN.map(({ id, sign, status, code }) => <li key={id}><strong>{sign}</strong><span>{status}</span><span className="f-links"><a className="b-link" href="#floor" onClick={() => pick(id)}>Open the record</a>{code && <a className="b-link" href={code.href} target="_blank" rel="noopener noreferrer">{code.label}</a>}</span></li>)}</ul>
      </article>
      <article className="x-plate" aria-labelledby="ask-heading">
        <h3 id="ask-heading">Ask Sir Quillion</h3>
        <p>He knows every experiment here, and which parts were never tested.</p>
        <button type="button" className="j-button" data-quillion="workbench" onClick={() => talk("workbench")}>Ask Sir Quillion</button>
      </article>
      <article className="x-plate x-screen" aria-labelledby="terminal-heading">
        <h3 id="terminal-heading">The Root Terminal</h3>
        <p>Look around the site by typing. Start with <code>help</code>, or try <code>experiments</code>.</p>
        <button type="button" className="j-button" onClick={toggleTerminal}>Open the terminal</button>
      </article>
    </div>
  );
}
