"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { HABITS, seeded } from "../behaviour/day";
import { live } from "../behaviour/live";
import { whenNear } from "../journey/near";
import { HAUNTINGS, type Spirit } from "./spirits";

const ink = { stroke: "#1d3340", strokeWidth: 2.4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const eyes = (x: number, y: number, gap = 9, r = 2.3) => <g className="n-blink"><circle cx={x - gap / 2} cy={y} r={r} fill="#1d3340" /><circle cx={x + gap / 2} cy={y} r={r} fill="#1d3340" /></g>;

/** Each is drawn around the origin and faces right. Spirits carry their own light, so their colours do not change with the hour. */
const DRAWINGS: Record<Spirit, { box: string; glow: string; body: ReactNode }> = {
  warden: { box: "-50 -70 100 120", glow: "#8fe3ea", body: (
    <>
      <path className="n-hem" d="M-22-26C-22-58 22-58 22-26C24-4 26 18 20 40C15 34 11 34 7 42C3 34-3 34-7 42C-11 34-15 34-20 40C-26 18-24-4-22-26Z" fill="#dff8f6" {...ink} />
      <path d="M-20-30C-22-58 22-58 21-30L14-34C8-40-8-40-13-34Z" fill="#a9dfe2" {...ink} /><path d="M0-54V-62M-6-60C-2-68 4-68 7-61" fill="none" {...ink} />
      {eyes(3, -25)}<path d="M-7-15C-3-10 9-10 13-15C8-6 0-6-7-15Z" fill="#f7fffd" stroke="#1d3340" strokeWidth="1.8" />
      <path d="M14-4C22-4 27-2 30 2" fill="none" {...ink} strokeWidth="6" /><path d="M14-4C22-4 27-2 30 2" fill="none" stroke="#dff8f6" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="31" cy="16" r="15" fill="#ffd57a" opacity=".32" /><path d="M31 3V7M25 9H37L35 24H27Z" fill="#ffdf8e" {...ink} strokeWidth="2" />
    </>
  ) },
  archivist: { box: "-50 -60 100 110", glow: "#7fd6ff", body: (
    <>
      <path className="n-hem" d="M-16-20C-18-46 18-46 17-20C20 0 22 14 26 30C16 26 12 34 4 28C-4 36-10 26-20 32C-20 16-18 0-16-20Z" fill="#cdeeff" {...ink} />
      <path d="M-18-16C-26-50 26-50 19-16C12-34-10-34-18-16Z" fill="#8cc6ea" {...ink} />{eyes(2, -17, 11)}<circle cx="-3.5" cy="-17" r="5.6" fill="none" stroke="#1d3340" strokeWidth="1.6" /><circle cx="7.5" cy="-17" r="5.6" fill="none" stroke="#1d3340" strokeWidth="1.6" />
      <path d="M-14 2C-8-3 0-2 4 3C8-2 16-3 22 2V16C16 12 8 12 4 17C0 12-8 12-14 16Z" fill="#f4fcff" {...ink} strokeWidth="2" /><path d="M4 3V17M-10 5L0 7M-10 10L0 12M8 7L18 5M8 12L18 10" stroke="#5aa6cf" strokeWidth="1.4" />
      <g className="n-letters" fill="none" stroke="#bdefff" strokeWidth="2" strokeLinecap="round"><path d="M-34-20V-34L-26-20V-34" /><path d="M34-30L40-44L46-30M36-35H44" /><path d="M-42 8L-34 0L-42-8" /></g>
    </>
  ) },
  hoot: { box: "-40 -56 80 66", glow: "#8ff0d8", body: (
    <>
      <path d="M-17 0C-23-18-18-41 0-41C18-41 23-18 17 0C12 6 8 2 5 7C2 2-2 2-5 7C-8 2-12 6-17 0Z" fill="#c9f7ea" {...ink} /><path d="M-15-34L-17-48L-5-41ZM15-34L17-48L5-41Z" fill="#8fd9c6" {...ink} strokeWidth="2" />
      <circle cx="-7" cy="-28" r="8" fill="#f2fffb" stroke="#1d3340" strokeWidth="1.8" /><circle cx="7" cy="-28" r="8" fill="#f2fffb" stroke="#1d3340" strokeWidth="1.8" /><g className="n-blink"><circle cx="-7" cy="-28" r="4" fill="#1d3340" /><circle cx="7" cy="-28" r="4" fill="#1d3340" /><circle cx="-5.6" cy="-29.6" r="1.4" fill="#fff" /><circle cx="8.4" cy="-29.6" r="1.4" fill="#fff" /></g>
      <path d="M-2.5-25L0-19L2.5-25Z" fill="#ffd98a" stroke="#1d3340" strokeWidth="1.4" /><g className="n-wings"><path d="M-17-24C-31-20-33-8-28-1C-22-3-17-10-16-18ZM17-24C31-20 33-8 28-1C22-3 17-10 16-18Z" fill="#a5e6d5" {...ink} strokeWidth="2" /></g>
      <path d="M-5-12L-2-10L1-12L4-10M-6-6L-3-4L0-6L3-4L6-6" fill="none" stroke="#6fbfac" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ) },
  wisp: { box: "-34 -40 68 68", glow: "#9fe8ff", body: (
    <>
      <path className="n-hem" d="M0-26C10-14 16-6 14 4C12 14 4 18-1 18C-9 18-15 11-14 2C-13-5-8-7-7-14C-3-12-2-9-2-6C2-11 2-18 0-26Z" fill="#c4f3ff" stroke="#4aa3bd" strokeWidth="2" strokeLinejoin="round" /><path d="M1-4C6 1 7 6 4 10C1 14-6 12-6 6C-6 2-1 1 1-4Z" fill="#fbffff" /><g className="n-blink"><circle cx="-3" cy="5" r="1.7" fill="#1d3340" /><circle cx="4" cy="5" r="1.7" fill="#1d3340" /></g>
    </>
  ) },
  lodger: { box: "-32 -42 64 60", glow: "#cfe0ff", body: (
    <><path className="n-hem" d="M-15 6C-17-34 17-34 15 6Q10 0 5 5Q0 10-5 5Q-10 0-15 6Z" fill="#eef4ff" {...ink} />{eyes(1, -14, 10, 2.5)}<ellipse cx="1" cy="-7" rx="2.4" ry="3" fill="#1d3340" /><path d="M-10-10H-7M9-10H12" stroke="#ffb3bf" strokeWidth="2.6" strokeLinecap="round" /></>
  ) },
  undine: { box: "-46 -78 92 100", glow: "#7df0e0", body: (
    <>
      <path className="n-hem" d="M-15-30C-20-6-28 2-30 14C-18 22-8 10 0 18C8 10 18 22 30 14C28 2 20-6 15-30Z" fill="#8ff0e4" {...ink} /><path d="M-10-12C-14 0-16 6-18 10M2-14V10M12-12C15 0 17 5 19 9" fill="none" stroke="#e9fffb" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-20-34C-30-62-8-74 2-74C20-74 28-56 20-32C28-18 26-8 20-2C18-16 14-22 12-28L-12-28C-16-20-22-14-26-6C-28-16-26-26-20-34Z" fill="#3fb9bd" {...ink} /><ellipse cx="2" cy="-44" rx="15" ry="16" fill="#e4fffa" {...ink} />
      <path d="M-15-52C-8-64 12-66 18-52C8-58-4-58-15-52Z" fill="#3fb9bd" stroke="#1d3340" strokeWidth="2" />{eyes(4, -43)}<path d="M0-36C3-33 7-33 9-36" fill="none" stroke="#1d3340" strokeWidth="1.8" strokeLinecap="round" /><circle cx="-14" cy="-60" r="4" fill="#ffd98a" stroke="#1d3340" strokeWidth="1.6" />
      <path d="M13-22C22-22 27-26 32-32" fill="none" {...ink} strokeWidth="6" /><path d="M13-22C22-22 27-26 32-32" fill="none" stroke="#e4fffa" strokeWidth="2.6" strokeLinecap="round" /><circle cx="35" cy="-38" r="5" fill="#c9fff6" stroke="#1d3340" strokeWidth="1.8" />
    </>
  ) },
  sprig: { box: "-26 -46 52 60", glow: "#c9f29a", body: (
    <><path className="n-hem" d="M-13 4C-15-24 15-24 13 4Q9-1 5 4Q0 9-5 4Q-9-1-13 4Z" fill="#eaf9d0" stroke="#2c4a2a" strokeWidth="2.2" strokeLinejoin="round" />{eyes(1, -8, 9, 2.1)}<path d="M-3-3Q1 0 5-3" fill="none" stroke="#2c4a2a" strokeWidth="1.6" strokeLinecap="round" /><path d="M0-17C-2-24-1-28 2-32M1-26C-12-24-17-32-16-39C-7-39-1-35 1-26ZM2-29C5-38 13-41 19-39C18-31 11-27 2-29Z" fill="#8fc65a" stroke="#2c4a2a" strokeWidth="2" strokeLinejoin="round" /></>
  ) },
  prism: { box: "-30 -52 60 70", glow: "#a9f1f4", body: (
    <>
      <path className="n-hem" d="M-15-14C-17 2-13 10-9 16L-3 9L2 17L7 9L13 15C17 6 17-4 15-14Z" fill="#cdf7f5" {...ink} strokeWidth="2.2" />
      <path d="M0-48L15-32L16-14L0-4L-16-14L-15-32Z" fill="#e6fffd" {...ink} /><path d="M-15-32L0-26L15-32M0-26V-4" fill="none" stroke="#6fc7cd" strokeWidth="1.6" /><path d="M-11-31L-1-42V-29Z" fill="#fff" opacity=".8" />
      {eyes(1, -18, 11, 2.2)}<path d="M-2-12Q1-9 4-12" fill="none" stroke="#1d3340" strokeWidth="1.6" strokeLinecap="round" />
    </>
  ) },
  droplet: { box: "-24 -34 48 48", glow: "#a8f4ff", body: (
    <><path d="M0-28C8-16 15-8 15 0A15 13 0 0 1-15 0C-15-8-8-16 0-28Z" fill="#aef0f4" stroke="#1d5a6a" strokeWidth="2.2" strokeLinejoin="round" />{eyes(1, -1, 10, 2.2)}<path d="M-2 5Q1 8 4 5" fill="none" stroke="#1d3340" strokeWidth="1.6" strokeLinecap="round" /><path d="M-7-10C-9-7-10-4-10-1" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></>
  ) },
};

/** What is still written on the fallen block, legible only at night. */
export const Runes = () => (
  <svg className="n-runes" viewBox="0 0 340 290" aria-hidden="true"><g className="w-lit"><path d="M126 240L132 229L138 239M129 236H135" /><path d="M146 238V227L153 236V225" /><path d="M160 235L165 225L171 233" /><path d="M132 252L140 246M136 243V254" /><path d="M150 251C150 243 158 243 158 249" /><path d="M58 150L64 138L70 150M61 145H67" /><path d="M60 186H70M65 180V194" /><path d="M208 176L214 166L220 176L214 184Z" /><path d="M210 206L220 200M212 198L219 208" /></g></svg>
);

/** A spirit, its light, and a word with it. It exists only between dusk and dawn. */
function HauntDrawn({ who }: { who: Spirit }) {
  const { label, lines, path, shy } = HAUNTINGS[who], { box, glow, body } = DRAWINGS[who];
  const about = useLivingSystemStore((state) => state.timeOfDayTheme === "night");
  const root = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const spooked = useRef(0);
  const asked = useRef(0);
  const [words, setWords] = useState<string | null>(null);

  useEffect(() => {
    const node = root.current, mover = float.current;
    if (!node || !mover) return;
    const begin = seeded(who)() * 40;
    const at = { x: 0, y: 0, solid: 0 };
    let t = begin;
    const { stop } = live(node, HABITS[who], who, (dt, _clock, daily, snap) => {
      t += dt;
      spooked.current = Math.max(0, spooked.current - dt);
      const goal = path(t, daily.doing);
      const gone = daily.doing === "absent" || daily.doing === "disappearing" || spooked.current > 0;
      const solid = gone ? 0 : daily.doing === "emerging" ? 0.5 : daily.doing === "glowing" ? 0.62 : goal.solid;
      const ease = snap ? 1 : 1 - Math.exp(-dt * 1.3);
      at.x += (goal.x - at.x) * ease;
      at.y += (goal.y - at.y) * ease;
      at.solid += (solid - at.solid) * (snap ? 1 : 1 - Math.exp(-dt * (gone ? 3 : 1.6)));
      mover.style.transform = `translate(${(at.x * 100).toFixed(1)}%, ${(at.y * 100).toFixed(1)}%)`;
      mover.style.setProperty("--lean", at.x.toFixed(2));
      mover.style.setProperty("--solid", at.solid.toFixed(3));
      mover.style.setProperty("--face", String(goal.face ?? 1));
      mover.toggleAttribute("data-gone", at.solid < 0.01);
    });
    return stop;
  }, [who, path]);
  useEffect(() => {
    if (!words) return;
    const timer = window.setTimeout(() => setWords(null), 5200);
    return () => window.clearTimeout(timer);
  }, [words]);

  const meet = () => { setWords(lines[asked.current++ % lines.length]); if (shy) spooked.current = 5; };
  return (
    <div ref={root} className={`n-haunt n-${who}`}>
      <div ref={float} className="n-float">
        <i className="n-aura" style={{ background: `radial-gradient(closest-side, ${glow}66, ${glow}22 55%, ${glow}00)` }} />
        <svg viewBox={box} aria-hidden="true">{body}</svg>
        {about && <button type="button" className="n-meet" aria-label={label} onClick={meet} onPointerEnter={(event) => { if (shy && event.pointerType === "mouse") spooked.current = 4; }} />}
        {words && <span key={words} className="j-speech" aria-hidden="true">{words}</span>}
      </div>
      <span className="sr-only" aria-live="polite">{words}</span>
    </div>
  );
}

const Haunt = whenNear(HauntDrawn);
export default Haunt;
