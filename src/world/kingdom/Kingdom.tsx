"use client";

import { Bird, Owl } from "../characters/animals";
import { v } from "../colours";
import { Zzz } from "../characters/slumber";
import { Light } from "../environment/lights";
import Creature, { Burrow } from "../journey/Creature";
import Inhabitant from "../journey/Inhabitant";
import { Painted, SmallLife, Stretch, Track } from "../journey/scenery";
import Haunt from "./Haunt";
import Keeper from "./Keeper";
import "./kingdom.css";

/** Spire tips in the castle painting (scripts/world/kingdom.js), with the colour flown there. */
const FLAGS = [[596, 34, "scarf"], [706, 6, "gold"], [812, 72, "scarf"], [438, 164, "dress"], [966, 180, "scarf"]] as const;
const TORCHES = [[664, 486], [772, 478], [640, 588], [768, 592]] as const;

function Torch() {
  return (
    <>
      <circle className="w-lit" cy="-62" r="58" fill="url(#torch-glow)" />
      <path d="M-3 0L-4-48H4L3 0Z" fill={v("wood")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" /><path d="M-10-60H10L6-44H-6Z" fill={v("iron")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" />
      <g className="w-lit"><path className="k-flame" d="M0-92C10-80 12-70 7-61H-7C-12-68-8-74-5-78C-4-74-2-74-1-76C-3-82-2-88 0-92Z" fill="#ff9d3c" stroke={v("line")} strokeWidth="2" strokeLinejoin="round" /><path d="M0-77C5-71 5-66 3-62H-3C-6-66-3-71 0-77Z" fill="#ffe9a8" /></g>
    </>
  );
}

const DOORS = [["gate", 700, 422], ["west", 638, 356], ["east", 762, 356]] as const;

/** The castle at the edge of the meadow. The path goes in at the back and comes out through the gate. */
export default function Kingdom() {
  return (
    <Stretch id="kingdom" labelledBy="kingdom-heading" className="k-kingdom">
      <Track d="M50 0V100" />
      <SmallLife seed={21} petals={3} />
      <Light kind="post" x="calc(50% - 60px)" y="140px" width={46} after={0.6} flip className="n-near" />
      <div className="k-view">
        <Painted name="castle" />
        <svg className="k-live" viewBox="0 0 1400 640" aria-hidden="true">
          <radialGradient id="torch-glow"><stop stopColor="#ffc65c" stopOpacity=".7" /><stop offset=".45" stopColor="#ffb54a" stopOpacity=".28" /><stop offset="1" stopColor="#ffb54a" stopOpacity="0" /></radialGradient>
          {FLAGS.map(([x, y, colour], i) => <g key={x} transform={`translate(${x} ${y})`}><path className="k-flag" style={{ animationDelay: `${-i * 0.7}s` }} d="M0 2C14-4 24 8 44 3C38 9 38 13 43 21C26 26 14 14 0 22Z" fill={v(colour)} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" /></g>)}
          {TORCHES.map(([x, y], i) => <g key={x} transform={`translate(${x} ${y}) scale(${0.62 + i * 0.05})`}><Torch /></g>)}
          <g className="k-owl" transform="translate(520 306) scale(.62)"><Owl /></g>
          <g className="k-flying"><g className="k-flock">{[[0, 0], [-34, 16], [-62, 4], [-52, 34]].map(([x, y], i) => <path key={i} style={{ animationDelay: `${-i * 0.17}s` }} transform-origin={`${x} ${y}`} d={`M${x - 13} ${y - 6}Q${x - 5} ${y - 9} ${x} ${y}Q${x + 5} ${y - 9} ${x + 13} ${y - 6}`} fill="none" stroke={v("line")} strokeWidth="3" strokeLinecap="round" />)}</g></g>
          {/* Where the two on duty go in, and the guard rooms they sleep in. */}
          {DOORS.map(([name, x, y]) => <circle key={name} data-door={name} cx={x} cy={y} r="1" fill="none" />)}
          <g className="k-bunks"><Zzz x={634} y={306} scale={0.8} /><Zzz x={758} y={306} scale={0.8} /></g>
        </svg>
        <Haunt who="warden" />
        <Creature kind="deer" className="k-doe" home={[1.25, -0.42]} roam={[-0.7, 0.35]} /><Creature kind="deer" className="k-fawn" home={[0.72, -1.05]} roam={[-0.8, 0.3]} />
        <Burrow className="k-warren" /><Creature kind="rabbit" home={[-0.62, -0.02]} roam={[1.5, 0.1]} />
        <div className="k-lander-at k-flying"><svg className="k-lander" viewBox="-36 -40 72 48" aria-hidden="true"><Bird /></svg></div>
        <Inhabitant who="gate" className="k-gate" />
        <Inhabitant who="patrol" stroll={480} className="k-patrol" />
      </div>
      <Keeper />
    </Stretch>
  );
}
