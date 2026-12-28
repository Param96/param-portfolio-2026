import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useStill } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import Credits from "./Credits";
import { sound } from "./engine";
import { TRACKS, type TrackId } from "./recordings";
import { fitting } from "./soundscapes";

const INK = "#2a1d18";
const NOTE = "M0 0V-15l9-2.4V-3";
/** What the engraved owl says, one a visit. */
const SAYINGS = [
  "Knowledge is not found by looking harder, but by learning what to look for.",
  "A good question keeps longer than a good answer.",
  "I have read every book here. I mostly remember where they are.",
];
const TAPS = 4;

/** Teeth round a small brass wheel. */
const COG = Array.from({ length: 10 }, (_, i) => `rotate(${i * 36})`);

function Owl() {
  return (
    <g className="s-owl" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-10-12-8-5Q-12 0-11 7-8 14 0 14 8 14 11 7 12 0 8-5L10-12 4-8.500Q0-9.5-4-8.500Z" fill="#c8923a" />
      <path d="M-11 4Q-9-2-6 2-4 10-7 12ZM11 4Q9-2 6 2 4 10 7 12Z" className="s-wings" fill="#8f5d1f" />
      <path d="M-3 6 0 8 3 6M-3 9.5 0 11.5 3 9.5" fill="none" strokeWidth="1.3" />
      <g className="s-eyes"><circle cx="-4" cy="-3" r="3.6" fill="#fff0c4" /><circle cx="4" cy="-3" r="3.6" fill="#fff0c4" /><circle cx="-3.6" cy="-3" r="1.4" fill={INK} stroke="none" /><circle cx="3.6" cy="-3" r="1.4" fill={INK} stroke="none" /></g>
      <path d="M-1.3-.5 0 2.2 1.3-.5Z" fill="#a5351f" strokeWidth="1.2" />
    </g>
  );
}

/** An antique box on a slice of desk. Its lid lifts, and a brass book turns inside it while the music plays. */
export function ScholarBox({ open, turning }: { open: boolean; turning: boolean }) {
  const still = useStill(), moving = (turning && !still) || undefined;
  return (
    <svg className="s-scholar" viewBox="0 -34 120 146" data-open={open || undefined} data-lit={turning || undefined} aria-hidden="true">
      <defs>
        <linearGradient id="s-walnut" x2="0" y2="1"><stop stopColor="#8d5530" /><stop offset="1" stopColor="#5a3019" /></linearGradient>
        <linearGradient id="s-gilt" x2="0" y2="1"><stop stopColor="#ffe39a" /><stop offset="1" stopColor="#b07a22" /></linearGradient>
      </defs>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M2 100h116v10H2Z" fill="#a8623a" /><path d="M9 105h38m14 0h46" stroke="#6d3a1f" strokeWidth="1.6" />
        <g className="s-lid">
          <path d="M14 58 19 22Q60 6 101 22L106 58Z" fill="url(#s-walnut)" />
          <path className="s-lining" d="M23 54 27 28Q60 16 93 28L97 54Z" fill="#1f5a5c" strokeWidth="2" />
          <path className="s-stars" d="M38 34v6m-3-3h6M81 34v6m-3-3h6M60 25v6m-3-3h6" stroke="#f0c968" strokeWidth="1.6" />
        </g>
        <g className="s-rising">
          <ellipse cx="60" cy="58" rx="33" ry="6" fill="url(#s-gilt)" strokeWidth="2.2" />
          <path d="M60 58V48" strokeWidth="6" /><path d="M60 58V48" stroke="#e0b04a" strokeWidth="2.6" />
          <g transform="translate(60 46)"><g className="s-tome" data-turning={moving} strokeWidth="2.2">
            <path d="M-23 3Q-12-2 0 4 12-2 23 3V-14Q12-19 0-13-12-19-23-14Z" fill="#8c2f2a" />
            <path d="M-20 0Q-10-4 0 1V-14Q-10-19-20-15ZM20 0Q10-4 0 1V-14Q10-19 20-15Z" fill="#fff3d6" strokeWidth="1.8" />
            <path d="M-16-11q6-2 12 1M-16-7q6-2 12 1M-16-3q6-2 12 1M4-10q6-3 12-1M4-6q6-3 12-1" fill="none" stroke="#a8703a" strokeWidth="1.3" />
          </g></g>
          <g transform="translate(92 54)"><g className="s-cog" data-turning={moving} strokeWidth="1.6">{COG.map((turn) => <rect key={turn} x="-2" y="-10" width="4" height="5" transform={turn} fill="#e0b04a" />)}<circle r="7" fill="url(#s-gilt)" /><circle r="2" fill={INK} stroke="none" /><path d="M0-6V6M-6 0H6" strokeWidth="1.2" /></g></g>
        </g>
        <path d="M10 58h100l-5 42H15Z" fill="url(#s-walnut)" />
        <path d="M17 65h86l-3.5 28H20.500Z" fill="none" stroke="#d8a544" strokeWidth="1.8" />
        <path d="M10 58h13l-12 11ZM110 58H97l12 11ZM15 100h12L14 90ZM105 100H93l13-10Z" fill="url(#s-gilt)" strokeWidth="2" />
        <circle cx="60" cy="79" r="18" fill="url(#s-gilt)" strokeWidth="2.6" /><circle cx="60" cy="79" r="14.5" fill="#5a3019" strokeWidth="1.6" />
      </g>
      <g className="s-signs" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="32" cy="79" r="3.5" /><path d="M32 70v2.500m0 13V88m-9-9h2.500m13 0H41M80 84l4-10 5 10ZM93 72v4m-2-2h4" /></g>
      <g transform="translate(60 79.5) scale(.94)"><Owl /></g>
      {turning && <g className="s-notes" data-turning={moving}>{[[42, 26], [60, 16], [80, 28]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><g className="s-drift"><path d={NOTE} fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /><path d={NOTE} fill="none" stroke="#ffe27a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><g fill="#ffe27a" stroke={INK} strokeWidth="1.5"><ellipse cx="-2.5" rx="3.4" ry="2.7" /><ellipse cx="6.5" cy="-3" rx="3.4" ry="2.7" /></g></g></g>)}</g>}
    </svg>
  );
}

/** The library's music box, opened. The buttons and sliders are the player's own. */
export default function LibraryBox({ track, status, sounding, onClose, children }: { track: TrackId; status: string; sounding: boolean; onClose: () => void; children: ReactNode }) {
  const [taps, setTaps] = useState(0);
  const [saying, setSaying] = useState(-1);
  const forget = useRef(0);
  const said = useRef(0);
  useEffect(() => () => window.clearTimeout(forget.current), []);
  const tap = () => {
    window.clearTimeout(forget.current);
    if (taps + 1 >= TAPS) {
      setTaps(0);
      setSaying(said.current++ % SAYINGS.length);
      sound.touch("page");
      forget.current = window.setTimeout(() => setSaying(-1), 9000);
    } else {
      setTaps(taps + 1);
      forget.current = window.setTimeout(() => setTaps(0), 2500);
    }
  };
  return (
    <div className="s-panel s-study" id="music-box" role="group" aria-label="The scholar’s music box">
      <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={onClose}><X aria-hidden="true" /></button>
      <h2>The Scholar’s Box</h2>
      <div className="s-cabinet" data-awake={saying >= 0 || undefined} data-stir={taps || undefined}>
        <ScholarBox open turning={sounding} />
        <button type="button" className="s-engraving" aria-label="The engraved owl" onClick={tap} />
        <p role="status">{saying >= 0 && SAYINGS[saying]}</p>
      </div>
      <p className="s-track"><strong>{TRACKS[track].title}</strong>by {TRACKS[track].author}<span role="status">{status}</span></p>
      <label>Piece
        <select value={track} onChange={(event) => sound.choose(event.target.value as TrackId)}>
          {WORLD_TIMES.map((time) => <optgroup key={time} label={`For ${time}`}>{fitting("library", time).filter((id) => TRACKS[id].suits[0] === time).map((id) => <option key={id} value={id}>{TRACKS[id].title}</option>)}</optgroup>)}
        </select>
      </label>
      {children}
      <Credits realm="library" />
    </div>
  );
}
