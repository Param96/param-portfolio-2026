import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useStill } from "../journey/scenery";
import { SECRETS, useLab } from "../nexus/lab";
import { WORLD_TIMES } from "../palette";
import Credits from "./Credits";
import { sound } from "./engine";
import { TRACKS, type TrackId } from "./recordings";
import { fitting } from "./soundscapes";

const INK = "#2a1d18";
const NODES = [[-20, -9], [-13, 13], [-3, -20], [6, 17], [16, -14], [21, 5]] as const;
const RIM = [[0, 2], [2, 4], [4, 5], [5, 3], [3, 1], [1, 0]] as const;

/** A glass orb held in brass, floating over its stand. It parts when opened, and the small network inside lights up as it plays. */
export function SynthesisOrb({ open, turning }: { open: boolean; turning: boolean }) {
  const still = useStill(), moving = (turning && !still) || undefined;
  return (
    <svg className="s-orb" viewBox="0 -34 120 146" data-open={open || undefined} data-lit={turning || undefined} data-turning={moving} data-floating={!still || undefined} aria-hidden="true">
      <defs>
        <radialGradient id="s-glass" cx=".36" cy=".3"><stop stopColor="#d9fff8" stopOpacity=".85" /><stop offset=".4" stopColor="#58c9c4" stopOpacity=".5" /><stop offset="1" stopColor="#164a5c" stopOpacity=".88" /></radialGradient>
        <linearGradient id="s-brass" x2="0" y2="1"><stop stopColor="#ffe3a0" /><stop offset="1" stopColor="#a5702a" /></linearGradient>
      </defs>
      <ellipse className="s-pad" cx="60" cy="96" rx="30" ry="6" fill="#7df0e0" opacity=".5" />
      <path d="M28 100Q60 90 92 100L98 110H22Z" fill="url(#s-brass)" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M44 104H76" stroke="#7df0e0" strokeWidth="2.6" strokeLinecap="round" />
      <g className="s-hovering">
        {turning && <g fill="none" stroke="#9ff7e9" strokeWidth="2">{[0, 1, 2].map((i) => <ellipse key={i} className="s-wave" cx="60" cy="42" rx="46" ry="15" style={{ animationDelay: `${i * -1.2}s` }} />)}</g>}
        <circle cx="60" cy="42" r="38" fill="url(#s-glass)" stroke={INK} strokeWidth="3" />
        <g className="s-neurons" transform="translate(60 42)" strokeLinecap="round">
          <path d={[...NODES.map(([x, y]) => `M0 0L${x} ${y}`), ...RIM.map(([a, b]) => `M${NODES[a]}L${NODES[b]}`)].join("")} stroke="#c9fff6" strokeWidth="1.8" />
          {NODES.map(([x, y], i) => <circle key={x} className="s-neuron" cx={x} cy={y} r="4.2" fill={i % 2 ? "#c9b6ff" : "#8ff5e6"} stroke={INK} strokeWidth="1.6" style={{ animationDelay: `${i * -0.5}s` }} />)}
          <circle className="s-neuron" r="7" fill="#ffcf8a" stroke={INK} strokeWidth="2" />
        </g>
        <path className="s-cap s-upper" d="M24 32A38 38 0 0 1 96 32Q60 20 24 32Z" fill="url(#s-brass)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path className="s-cap s-lower" d="M24 53A38 38 0 0 0 96 53Q60 65 24 53Z" fill="url(#s-brass)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M36 24Q44 13 56 11" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity=".85" />
      </g>
    </svg>
  );
}

/** The laboratory's music box, opened. The buttons and sliders are the player's own. */
export default function SynthesisBox({ track, status, sounding, onClose, children }: { track: TrackId; status: string; sounding: boolean; onClose: () => void; children: ReactNode }) {
  const known = useLab(({ found }) => found.includes("heart")), find = useLab(({ find }) => find);
  return (
    <div className="s-panel s-study s-synthesis" id="music-box" role="group" aria-label="The Synthesis Box">
      <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={onClose}><X aria-hidden="true" /></button>
      <h2>The Synthesis Box</h2>
      <div className="s-cabinet">
        <SynthesisOrb open turning={sounding} />
        <button type="button" className="s-engraving" aria-label="The light in the middle" onClick={() => { find("heart"); sound.touch("latch"); }} />
        <p role="status">{known && SECRETS.heart.text}</p>
      </div>
      <p className="s-track"><strong>{TRACKS[track].title}</strong>by {TRACKS[track].author}<span role="status">{status}</span></p>
      <label>Piece
        <select value={track} onChange={(event) => sound.choose(event.target.value as TrackId)}>
          {WORLD_TIMES.map((time) => <optgroup key={time} label={`For ${time}`}>{fitting("nexus", time).filter((id) => TRACKS[id].suits[0] === time).map((id) => <option key={id} value={id}>{TRACKS[id].title}</option>)}</optgroup>)}
        </select>
      </label>
      {children}
      <Credits realm="nexus" />
    </div>
  );
}
