import { X } from "lucide-react";
import type { ReactNode } from "react";
import { WORLD_TIMES } from "../palette";
import { useStill } from "../journey/scenery";
import Credits from "./Credits";
import { sound } from "./engine";
import { TRACKS, type TrackId } from "./recordings";
import { fitting } from "./soundscapes";

/** The pins of the tune: [along the cylinder, around it]. */
const PINS = [[4, 3], [11, 15], [18, 8], [25, 20], [32, 1], [39, 12], [46, 18], [53, 6], [8, 21], [22, 13], [36, 22], [50, 11]] as const;

/** A brass cylinder that turns past its comb. Two rounds of pins slide by, so the turn never jumps. */
function Cylinder({ turning, lengths = 1 }: { turning: boolean; lengths?: number }) {
  const width = 58 * lengths, parts = Array.from({ length: lengths }, (_, part) => part * 58);
  return (
    <g data-turning={turning || undefined}>
      <rect width={width} height="24" rx="4" fill="url(#s-brass)" stroke="#2a1d18" strokeWidth="2.4" />
      <svg width={width} height="24" overflow="hidden"><g className="s-pins" fill="#5b3512">{[0, 24].flatMap((round) => parts.flatMap((part) => PINS.map(([x, y]) => <circle key={`${round}-${part + x}`} cx={part + x} cy={((y + part / 8) % 24) - round + 1} r="1.5" />)))}</g></svg>
      <path d={parts.map((part) => `M${part + 3} 28h52M${part + 7} 28v-5m8 5v-5m8 5v-5m8 5v-5m8 5v-5m8 5v-5`).join("")} stroke="#2a1d18" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

/** The closed-up view: a small wooden box with its lid up, a crank, and a note that lights when it plays. */
export function Mechanism({ turning }: { turning: boolean }) {
  const still = useStill();
  return (
    <svg viewBox="0 0 96 92" aria-hidden="true">
      <defs><linearGradient id="s-brass" x2="0" y2="1"><stop stopColor="#a8701f" /><stop offset=".38" stopColor="#ffe39a" /><stop offset="1" stopColor="#a8701f" /></linearGradient></defs>
      <g stroke="#2a1d18" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M12 44 17 17q29-9 58 0l5 27Z" fill="#8d4f28" />
        <path d="M20 40 24 22q22-6 44 0l4 18Z" fill="#a5351f" strokeWidth="2" />
        <path d="M8 44h76l-4 40H12Z" fill="#a8623a" />
        <path d="M10 71h72" strokeWidth="2" stroke="#6d3a1f" />
        <path d="M14 48h64v25H14Z" fill="#3b2519" strokeWidth="2.4" />
      </g>
      <g transform="translate(17 47)"><Cylinder turning={turning && !still} /></g>
      <g className="s-crank" data-turning={(turning && !still) || undefined} stroke="#2a1d18" strokeLinecap="round"><path d="M83 62v-13" strokeWidth="7" /><path d="M83 62v-13" stroke="#e0b04a" strokeWidth="3" /><circle cx="83" cy="48" r="4.4" fill="#a5351f" strokeWidth="2.4" /></g>
      <g className="s-spark" data-lit={turning || undefined}><path d="M42 32V17l13-3v14" fill="none" stroke="#2a1d18" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /><path d="M42 32V17l13-3v14" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="s-stem" /><g stroke="#2a1d18" strokeWidth="2"><ellipse cx="38.5" cy="32.5" rx="5" ry="4" /><ellipse cx="51.5" cy="28.5" rx="5" ry="4" /></g></g>
    </svg>
  );
}

/** The castle's music box, opened. The buttons and sliders are the player's own. */
export default function CastleBox({ track, status, sounding, onClose, children }: { track: TrackId; status: string; sounding: boolean; onClose: () => void; children: ReactNode }) {
  const still = useStill();
  return (
    <div className="s-panel s-coffer" id="music-box" role="group" aria-label="The castle’s music box">
      <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={onClose}><X aria-hidden="true" /></button>
      <h2>The Music Box</h2>
      <svg className="s-works" viewBox="-4 -3 182 34" aria-hidden="true"><Cylinder turning={sounding && !still} lengths={3} /></svg>
      <p className="s-track"><strong>{TRACKS[track].title}</strong>by {TRACKS[track].author}<span role="status">{status}</span></p>
      <label>Tune
        <select value={track} onChange={(event) => sound.choose(event.target.value as TrackId)}>
          {WORLD_TIMES.map((time) => <optgroup key={time} label={`For ${time}`}>{fitting("castle", time).map((id) => <option key={id} value={id}>{TRACKS[id].title}</option>)}</optgroup>)}
        </select>
      </label>
      {children}
      <Credits realm="castle" />
    </div>
  );
}
