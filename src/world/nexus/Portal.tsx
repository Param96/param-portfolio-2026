"use client";

import Link from "next/link";
import { Stand } from "../castle/Stand";
import { v } from "../colours";
import Creature from "../journey/Creature";
import { useOnScreen, useStill } from "../journey/scenery";

const WAYS = [
  { href: "/", name: "Return to The Clearing", place: "Home" },
  { href: "/projects", name: "Visit The Inventor’s Kingdom", place: "Projects" },
  { href: "/research", name: "Enter The Ancient Library", place: "Research" },
  { href: "/contact", name: "Get in Touch", place: "Contact" },
];
const line = { stroke: v("line"), strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** The connections in the glass: a picture, like the network over the pool. */
const SPOTS = [[-74, -300], [0, -340], [78, -296], [-96, -210], [-22, -246], [54, -222], [98, -176], [-62, -140], [10, -164], [66, -108], [-92, -72], [-10, -84], [40, -40]] as const;
const TIES = [[0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 5], [4, 5], [5, 6], [3, 7], [4, 8], [5, 8], [7, 8], [8, 9], [6, 9], [7, 10], [7, 11], [8, 11], [11, 12], [9, 12], [10, 11]] as const;

const Door = () => (
  <svg className="p-door" viewBox="-260 -440 520 500" aria-hidden="true">
    <defs>
      <linearGradient id="p-glass" x2="0" y2="1"><stop stopColor="#c9fff4" /><stop offset=".45" stopColor="#63d9cf" /><stop offset="1" stopColor="#ffe0a2" /></linearGradient>
      <linearGradient id="p-path" x2="0" y2="1"><stop stopColor="#ffeec0" stopOpacity=".95" /><stop offset="1" stopColor="#8ff5e6" stopOpacity="0" /></linearGradient>
      <radialGradient id="p-halo"><stop stopColor="#a6fff2" stopOpacity=".7" /><stop offset="1" stopColor="#7be6dc" stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse className="p-halo" cx="0" cy="-190" rx="258" ry="240" fill="url(#p-halo)" />
    <path d="M-124 0H124L236 58H-236Z" fill="url(#p-path)" /><path d="M-70 14H70M-104 34H104" stroke="#fff6da" strokeWidth="3" strokeLinecap="round" opacity=".7" strokeDasharray="26 18" />
    <path d="M-164 4V-226A164 176 0 0 1 164-226V4H126V-222A126 142 0 0 0-126-222V4Z" fill="#6b8a80" {...line} />
    {[-146, 146].map((x) => [-30, -90, -150, -210].map((y) => <path key={`${x} ${y}`} d={`M${x - 17} ${y}H${x + 17}`} stroke={v("line")} strokeWidth="3" opacity=".5" />))}
    <path d="M-126 2V-222A126 142 0 0 1 126-222V2Z" fill="url(#p-glass)" opacity=".86" /><path d="M-126 2V-222A126 142 0 0 1 126-222V2Z" fill="none" stroke="#c99a4e" strokeWidth="11" /><path d="M-126 2V-222A126 142 0 0 1 126-222V2Z" fill="none" {...line} strokeWidth="2.6" /><path d="M0-362V2" stroke="#c99a4e" strokeWidth="7" /><path d="M0-362V2" stroke={v("line")} strokeWidth="2" />
    <g className="p-web" stroke="#0f4a56" strokeWidth="2.4">{TIES.map(([a, b]) => <path key={`${a} ${b}`} d={`M${SPOTS[a].join(" ")}L${SPOTS[b].join(" ")}`} opacity=".6" />)}{SPOTS.map(([x, y], i) => <circle key={y} className="p-spot" cx={x} cy={y} r={i % 3 ? 6 : 9} fill={["#fff3c4", "#ffffff", "#d9ccff"][i % 3]} style={{ animationDelay: `${i * -0.6}s` }} />)}</g>
    <path d="M-104-190L-58-304M-104-150L-30-330" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".5" />
    <path d="M-18-172V-120M18-172V-120" {...line} strokeWidth="9" /><path d="M-18-172V-120M18-172V-120" stroke="#ffe3a0" strokeWidth="4" strokeLinecap="round" />
    <path d="M-34-410H34L46-378L30-352H-30L-46-378Z" fill="#c99a4e" {...line} /><circle className="p-spot" cy="-381" r="13" fill="#ffe9a8" {...line} strokeWidth="3" />
    <g fill="#3f7a58" {...line} strokeWidth="2.6"><path d="M-196 6C-206-20-190-46-172-40C-168-62-140-58-144-30C-136-10-150 6-196 6Z" /><path d="M150 6C140-16 150-44 172-38C184-54 208-40 200-14C208 0 196 8 150 6Z" /></g>
  </svg>
);

/** The way out of the laboratory, where the page used to offer a résumé. */
export default function Portal() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  return (
    <div ref={ref} className="p-portal" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <div className="p-scene">
        <Door />
        <div className="p-motes" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${8 + ((i * 37) % 84)}%`, top: `${20 + ((i * 23) % 66)}%`, animationDelay: `${i * -0.9}s` }} />)}</div>
        <div className="p-host"><Stand at={[150, 0, 1]} tall={[104, 0, 0.8]}><Creature kind="robot" className="usher" roam={[0.4, 0]} /></Stand></div>
      </div>
      <nav className="p-sign" aria-label="Where to go next"><ul>{WAYS.map(({ href, name, place }) => <li key={href}><Link href={href}><strong>{name}</strong><span>{place}</span></Link></li>)}</ul></nav>
    </div>
  );
}
