import { X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useStill } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import Credits from "./Credits";
import { sound } from "./engine";
import { TRACKS, type TrackId } from "./recordings";
import { fitting } from "./soundscapes";

const INK = "#2a1d18", NOTE = "M0 0V-15l9-2.4V-3";
/** Three bells of a small carillon: where each hangs, and its size. */
const BELLS = [[36, 34, 0.8], [62, 32, 1.12], [89, 34, 0.68]] as const;

/** A little oak frame with a slate roof, a winding drum and three bells. The shutter over the drum lifts, and the bells swing while the music plays. */
export function BellFrame({ open, turning }: { open: boolean; turning: boolean }) {
  const still = useStill(), moving = (turning && !still) || undefined;
  return (
    <svg className="s-bellframe" viewBox="0 -34 120 146" data-open={open || undefined} data-lit={turning || undefined} data-turning={moving} aria-hidden="true">
      <defs>
        <linearGradient id="c-oak" x2=".3" y2="1"><stop stopColor="#a87447" /><stop offset="1" stopColor="#67402a" /></linearGradient>
        <linearGradient id="c-bell" x2="1"><stop stopColor="#f3cf73" /><stop offset=".55" stopColor="#d49a35" /><stop offset="1" stopColor="#94601f" /></linearGradient>
      </defs>
      <g stroke={INK} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path d="M14 24H106V78H14Z" fill="#26314a" /><path d="M14 24H106V78H14Z" fill="#ffcf73" opacity={turning ? 0.34 : 0.1} stroke="none" />
        {BELLS.map(([x, y, size], i) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><g className="s-bell" style={{ animationDelay: `${-i * 0.43}s` }}>
            <path d="M0 24V33" strokeWidth="2.4" /><circle cy="35" r="3.4" fill="#6a4320" strokeWidth="2" />
            <path d="M-4-2H4V4C11 6 11 16 13 23L17 29H-17L-13 23C-11 16-11 6-4 4Z" fill="url(#c-bell)" strokeWidth="2.6" /><path d="M-12 23H12M-7 9C-8 13-8 16-9 19" fill="none" strokeWidth="1.4" stroke="#fff3c4" />
          </g></g>
        ))}
        <path d="M10 22H22V104H10ZM98 22H110V104H98Z" fill="url(#c-oak)" /><path d="M10 74H110V104H10Z" fill="url(#c-oak)" />
        <path d="M40 80H80V99H40Z" fill="#2c2018" strokeWidth="2.4" /><g className="s-drum" strokeWidth="1.4"><path d="M43 83H77V96H43Z" fill="#e0b04a" />{[47, 53, 59, 65, 71].map((x, i) => <circle key={x} cx={x} cy={86 + ((i * 3) % 7)} r="1.5" fill="#6a3f22" stroke="none" />)}</g>
        <path className="s-hatch" d="M40 80H80V99H40Z" fill="#8a5a38" strokeWidth="2.4" />
        <path d="M110 88H117V80" fill="none" strokeWidth="5.4" /><path d="M110 88H117V80" fill="none" stroke="#e0b04a" strokeWidth="2.4" /><circle cx="117" cy="77" r="3.6" fill="#a5351f" strokeWidth="2" />
        <path d="M60-26L118 18V26H2V18Z" fill="#53617c" /><path d="M43-12H77M26 2H94M10 14H110M60-24V-12M50-12V2M72-12V2M38 2V14M60 2V14M84 2V14" fill="none" strokeWidth="1.6" /><circle cx="60" cy="-28" r="4.4" fill="#e0b04a" strokeWidth="2.2" />
        <path d="M4 104H116V111H4Z" fill="#6a452c" />
      </g>
      {turning && <g className="s-notes" data-turning={moving}>{[[20, 8], [58, -14], [100, 10]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><g className="s-drift"><path d={NOTE} fill="none" stroke={INK} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /><path d={NOTE} fill="none" stroke="#ffe27a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><g fill="#ffe27a" stroke={INK} strokeWidth="1.2"><ellipse cx="-2.6" cy="0" rx="3.2" ry="2.4" /><ellipse cx="6.4" cy="-3" rx="3.2" ry="2.4" /></g></g></g>)}</g>}
    </svg>
  );
}

const INSCRIPTION = ["“Three bells: one for sent, one for carried, one for read.”", "“Property of the Hill Post. Ring kindly.”", "“If nobody answers, ring again tomorrow.”"];

/** The Contact page's music box, opened. The buttons and sliders are the player's own. */
export default function Chime({ track, status, sounding, onClose, children }: { track: TrackId; status: string; sounding: boolean; onClose: () => void; children: ReactNode }) {
  const [read, setRead] = useState(-1);
  return (
    <div className="s-panel s-study s-chime" id="music-box" role="group" aria-label="The Messenger’s Chime">
      <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={onClose}><X aria-hidden="true" /></button>
      <h2>The Messenger’s Chime</h2>
      <div className="s-cabinet">
        <BellFrame open turning={sounding} />
        <button type="button" className="s-engraving" aria-label="The words cut under the bells" onClick={() => setRead((n) => (n + 1) % INSCRIPTION.length)} />
        <p role="status">{read >= 0 && INSCRIPTION[read]}</p>
      </div>
      <p className="s-track"><strong>{TRACKS[track].title}</strong>written for this hill<span role="status">{status}</span></p>
      <label>Piece
        <select value={track} onChange={(event) => sound.choose(event.target.value as TrackId)}>
          {WORLD_TIMES.map((time) => <optgroup key={time} label={`For ${time}`}>{fitting("signal", time).filter((id) => TRACKS[id].suits[0] === time).map((id) => <option key={id} value={id}>{TRACKS[id].title}</option>)}</optgroup>)}
        </select>
      </label>
      {children}
      <Credits realm="signal" />
    </div>
  );
}
