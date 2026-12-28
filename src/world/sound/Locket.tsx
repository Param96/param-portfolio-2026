import { X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useStill } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import Credits from "./Credits";
import { sound } from "./engine";
import { TRACKS, type TrackId } from "./recordings";
import { fitting } from "./soundscapes";

const INK = "#2a1d18";
const NOTE = "M0 0V-15l9-2.4V-3";

/** A carved wooden locket on a chain. Its cover swings aside on a pressed leaf and a small comb of brass that turns while the music plays. */
export function Keepsake({ open, turning }: { open: boolean; turning: boolean }) {
  const still = useStill(), moving = (turning && !still) || undefined;
  return (
    <svg className="s-keepsake" viewBox="0 -34 120 146" data-open={open || undefined} data-lit={turning || undefined} data-turning={moving} aria-hidden="true">
      <defs>
        <linearGradient id="k-oak" x2=".4" y2="1"><stop stopColor="#a9713f" /><stop offset="1" stopColor="#6a3f22" /></linearGradient>
        <radialGradient id="k-inside" cy=".35"><stop stopColor="#5b7a45" /><stop offset="1" stopColor="#26402b" /></radialGradient>
      </defs>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M44 6C30-12 24-24 30-32M76 6C90-12 96-24 90-32" fill="none" strokeWidth="6.4" /><path d="M44 6C30-12 24-24 30-32M76 6C90-12 96-24 90-32" fill="none" stroke="#e0b04a" strokeWidth="3" strokeDasharray="5 3.4" />
        <circle cx="60" cy="5" r="8.5" fill="#e0b04a" /><circle cx="60" cy="5" r="3.6" fill={INK} stroke="none" />
        <path d="M60 14C88 14 106 34 106 58C106 84 82 100 60 110C38 100 14 84 14 58C14 34 32 14 60 14Z" fill="url(#k-oak)" />
        <path d="M60 23C82 23 97 39 97 58C97 79 78 92 60 100C42 92 23 79 23 58C23 39 38 23 60 23Z" fill="url(#k-inside)" strokeWidth="2.2" />
        <g transform="translate(60 66)"><g className="s-barrel" strokeWidth="1.8"><circle r="19" fill="#e0b04a" />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={(13 * Math.cos(i * 0.5236)).toFixed(1)} cy={(13 * Math.sin(i * 0.5236)).toFixed(1)} r="1.7" fill="#6a3f22" stroke="none" />)}<circle r="6" fill="#ffe39a" /><path d="M0-6V6M-6 0H6" strokeWidth="1.3" /></g></g>
        <path d="M34 43C44 30 58 32 62 40C52 48 42 50 34 43ZM36 43C46 41 54 40 61 40" fill="#c4d982" strokeWidth="1.8" />
        <g className="s-cover">
          <path d="M60 14C88 14 106 34 106 58C106 84 82 100 60 110C38 100 14 84 14 58C14 34 32 14 60 14Z" fill="url(#k-oak)" />
          <path d="M60 24C81 24 95 39 95 58C95 77 78 90 60 98C42 90 25 77 25 58C25 39 39 24 60 24Z" fill="none" stroke="#e0b04a" strokeWidth="2.2" />
          <path d="M60 88V52M60 72C48 70 42 62 42 54M60 66C72 64 78 56 78 48" fill="none" strokeWidth="2.6" />
          <g fill="#7fa354" strokeWidth="2"><path d="M60 52C48 48 46 36 60 28C74 36 72 48 60 52Z" /><path d="M42 56C32 54 31 44 38 38C47 42 48 51 42 56ZM78 50C72 44 74 35 83 33C89 41 87 49 78 50Z" /></g>
        </g>
      </g>
      {turning && <g className="s-notes" data-turning={moving}>{[[26, 14], [62, -6], [98, 16]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><g className="s-drift"><path d={NOTE} fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /><path d={NOTE} fill="none" stroke="#ffe27a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><g fill="#ffe27a" stroke={INK} strokeWidth="1.2"><ellipse cx="-2.6" cy="0" rx="3.2" ry="2.4" /><ellipse cx="6.4" cy="-3" rx="3.2" ry="2.4" /></g></g></g>)}</g>}
    </svg>
  );
}

const INSCRIPTION = ["“To whoever finds this: hum along.”", "“Kept close, played often.”", "“Wind gently. It remembers every fireside.”"];

/** The Blog's music box, opened. The buttons and sliders are the player's own. */
export default function Locket({ track, status, sounding, onClose, children }: { track: TrackId; status: string; sounding: boolean; onClose: () => void; children: ReactNode }) {
  const [read, setRead] = useState(-1);
  return (
    <div className="s-panel s-study s-locket" id="music-box" role="group" aria-label="The Storykeeper’s Locket">
      <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={onClose}><X aria-hidden="true" /></button>
      <h2>The Storykeeper’s Locket</h2>
      <div className="s-cabinet">
        <Keepsake open turning={sounding} />
        <button type="button" className="s-engraving" aria-label="The pressed leaf in the locket" onClick={() => setRead((n) => (n + 1) % INSCRIPTION.length)} />
        <p role="status">{read >= 0 && INSCRIPTION[read]}</p>
      </div>
      <p className="s-track"><strong>{TRACKS[track].title}</strong>written for this forest<span role="status">{status}</span></p>
      <label>Piece
        <select value={track} onChange={(event) => sound.choose(event.target.value as TrackId)}>
          {WORLD_TIMES.map((time) => <optgroup key={time} label={`For ${time}`}>{fitting("woods", time).filter((id) => TRACKS[id].suits[0] === time).map((id) => <option key={id} value={id}>{TRACKS[id].title}</option>)}</optgroup>)}
        </select>
      </label>
      {children}
      <Credits realm="woods" />
    </div>
  );
}
