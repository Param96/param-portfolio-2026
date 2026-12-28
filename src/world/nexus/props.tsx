import type { CSSProperties } from "react";
import { v } from "../colours";
import { hue, LINKS, NODES } from "./network";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const link = ([a, b]: readonly [number, number]) => { const [x0, y0] = NODES[a], [x1, y1] = NODES[b]; return `M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 - 9} ${x1} ${y1}`; };
const WEB = LINKS.map(link).join("");
/** Thoughts on their way across, one link at a time. */
const THOUGHTS = [0, 6, 13, 18, 22, 10, 3, 16] as const;

/** The drawn network: what is seen before the 3D scene arrives, and instead of it when movement is off. */
export const Mind = () => (
  <g className="x-hover">
    <ellipse className="x-halo" cx="0" cy="-92" rx="240" ry="128" fill="url(#x-halo)" />
    <path d={WEB} fill="none" stroke={v("line")} strokeWidth="6" strokeLinecap="round" opacity=".5" /><path className="x-web" d={WEB} fill="none" stroke="#a8efe6" strokeWidth="2.6" strokeLinecap="round" />
    {THOUGHTS.map((at, i) => <path key={at} className="x-thought" d={link(LINKS[at])} pathLength="1" style={{ animationDelay: `${i * -0.9}s`, stroke: hue(i) }} />)}
    {NODES.map(([x, y, , r], i) => (
      <g key={i} className="x-node" style={{ animationDelay: `${(i * -1.7) % 6}s` }}>
        <circle cx={x} cy={y} r={r * 2.1} fill={hue(i)} opacity=".24" /><circle cx={x} cy={y} r={r} fill={hue(i)} {...line} strokeWidth="2.6" /><circle cx={x - r * 0.3} cy={y - r * 0.34} r={r * 0.3} fill="#fff" />
      </g>
    ))}
    <defs><radialGradient id="x-halo"><stop offset="0" stopColor="#a6fff2" stopOpacity=".62" /><stop offset=".55" stopColor="#7be6dc" stopOpacity=".2" /><stop offset="1" stopColor="#7be6dc" stopOpacity="0" /></radialGradient></defs>
  </g>
);

/** Seen from above, nose towards y = 0 on its way round. */
const Fish = ({ coat, spot }: { coat: string; spot: string }) => (
  <g className="x-swim">
    <path className="x-tail" d="M0 24C-12 36-14 46-8 52C-3 47 3 47 8 52C14 46 12 36 0 24Z" fill={spot} opacity=".9" /><path d="M-9-2C-20 2-20 10-13 14ZM9-2C20 2 20 10 13 14Z" fill={spot} opacity=".9" />
    <path d="M0-26C13-20 13 12 0 28C-13 12-13-20 0-26Z" fill={coat} stroke="#0c3444" strokeWidth="2.4" /><path d="M-5-10C2-13 7-7 5 0C-1 4-7-2-5-10Z" fill={spot} /><circle cx="-5" cy="-17" r="1.9" fill="#0c2430" /><circle cx="5" cy="-17" r="1.9" fill="#0c2430" />
  </g>
);
/** Laps of the pool: how far out, seconds a lap, where they start, and which way they go. */
const SHOAL = [
  { out: 232, lap: 38, from: 0, coat: "#ffa45c", spot: "#fff1da" }, { out: 176, lap: 29, from: -20, coat: "#f4f1e6", spot: "#f0764a", back: true }, { out: 262, lap: 46, from: -14, coat: "#8fe6e0", spot: "#e6fffa" },
  { out: 118, lap: 23, from: -17, coat: "#ffc66e", spot: "#fff6d8" }, { out: 206, lap: 41, from: -33, coat: "#c4b2ff", spot: "#f2ecff", back: true },
] as const;

/** What is in the water: fish, the Mind's reflection, and rings where something touched it. */
export const Pool = () => (
  <>
    <g transform="scale(1 .27)">
      {SHOAL.map((fish, i) => (
        <g key={i} className="x-lap" style={{ animationDuration: `${fish.lap}s`, animationDelay: `${fish.from}s`, animationDirection: "back" in fish ? "reverse" : undefined } as CSSProperties}>
          <g transform={`rotate(${i * 137}) translate(${fish.out} 0) scale(1.15 ${"back" in fish ? 1.15 : -1.15})`}><Fish coat={fish.coat} spot={fish.spot} /></g>
        </g>
      ))}
    </g>
    <g data-koi transform="translate(120 0) scale(1 .27) scale(1.35)"><Fish coat="#ff8a3d" spot="#ffffff" /></g>
    <g className="x-mirror" transform="translate(0 -28) scale(1 -.34)"><path d={WEB} fill="none" stroke="#c9fff6" strokeWidth="4" />{NODES.map(([x, y, , r], i) => <circle key={i} cx={x} cy={y} r={r} fill={hue(i)} />)}</g>
    <g fill="none" stroke="#eafffb" strokeWidth="2.4">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} data-ring rx="64" ry="17" opacity="0" />)}</g>
    <g fill="none" stroke="#eafffb" strokeWidth="2">{[[-150, 28], [92, -34], [168, 26], [-40, 46]].map(([x, y], i) => <ellipse key={x} className="x-ring" cx={x} cy={y} rx="46" ry="12" style={{ animationDelay: `${i * -2.3}s` }} />)}</g>
  </>
);

const glass = { fill: "#9ff3e6", fillOpacity: 0.2, stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round" } as const;
/** The workbench. The two panes of light stand in for screens; what they show is made up. */
export const Desk = () => (
  <>
    <ellipse cx="0" cy="4" rx="172" ry="13" fill="#0d1520" opacity=".3" />
    <path d="M-138-78L-146 2H-126L-118-78ZM138-78L146 2H126L118-78Z" fill={v("woodDark")} {...line} /><path d="M-124-70H124V-22H-124Z" fill={v("woodDark")} {...line} /><path d="M-116-62H-6V-30H-116ZM6-62H116V-30H6Z" fill={v("wood")} stroke={v("line")} strokeWidth="2.4" /><circle cx="-61" cy="-46" r="4.4" fill={v("gold")} stroke={v("line")} strokeWidth="1.8" /><circle cx="61" cy="-46" r="4.4" fill={v("gold")} stroke={v("line")} strokeWidth="1.8" />
    <path d="M-160-94H160V-76C100-71-100-71-160-76Z" fill={v("woodLight")} {...line} /><path d="M-120-87C-60-84 20-90 104-85" fill="none" stroke={v("wood")} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M-34-106H46L54-93H-42Z" fill={v("plateDark")} {...line} strokeWidth="2.6" /><path className="x-lit" d="M-26-102H-14M-8-102H4M10-102H22M28-102H40M-30-97H-10M-4-97H22M28-97H46" stroke="#9ff3e6" strokeWidth="2.6" strokeLinecap="round" />
    <g transform="translate(-116 0)"><path d="M64-94C62-110 66-114 78-114C90-114 94-110 92-94Z" fill={v("scarf")} {...line} strokeWidth="2.6" /><path d="M92-109C102-109 102-98 91-98" fill="none" {...line} strokeWidth="2.6" /></g>
    <path d="M100-94H146V-101H100ZM104-101H142V-108H104Z" fill={v("page")} {...line} strokeWidth="2.2" /><path d="M106-116C116-120 130-120 140-116V-108H106Z" fill={v("dress")} {...line} strokeWidth="2.2" />
    <g className="x-notes"><path d="M20-95L28-104C40-108 48-107 54-103C60-107 70-108 82-104L90-95C76-99 64-98 55-94C46-98 34-99 20-95Z" fill={v("page")} {...line} strokeWidth="2.4" /><path d="M54-103L55-95M33-101L47-101M62-101L77-101" fill="none" stroke={v("line")} strokeWidth="1.6" strokeLinecap="round" /></g>
    <g className="x-pane"><path d="M-150-94L-142-102H-88L-80-94Z" fill={v("bronze")} {...line} strokeWidth="2.6" /><path d="M-168-214C-140-219-90-219-62-214V-124C-90-119-140-119-168-124Z" {...glass} /><g className="x-lit" fill="none" stroke="#d6fff7" strokeWidth="2.6" strokeLinecap="round"><path d="M-154-146L-136-168L-118-156L-98-190L-78-178" /><path d="M-154-134H-76" opacity=".7" /></g><g className="x-lit" fill="#ffe0a6"><circle cx="-136" cy="-168" r="4" /><circle cx="-118" cy="-156" r="4" /><circle cx="-98" cy="-190" r="4" /></g></g>
    <g className="x-pane x-late"><path d="M98-120C122-124 146-124 170-120V-196C146-200 122-200 98-196Z" {...glass} fill="#c9b6ff" /><g className="x-lit" fill="none" stroke="#f1ebff" strokeWidth="2.6" strokeLinecap="round"><path d="M112-178H138M112-166H154M112-154H130M112-142H148" /></g><circle className="x-lit" cx="154" cy="-180" r="5" fill="#ffe0a6" /></g>
  </>
);

/** Where the robot plugs itself in for the night. */
export const Dock = () => (
  <>
    <ellipse cx="0" cy="6" rx="58" ry="12" fill={v("plateDark")} {...line} /><ellipse className="x-lit" cx="0" cy="4" rx="40" ry="7" fill="none" stroke="#8ff5e6" strokeWidth="3" />
    <path d="M-52 2V-118C-52-134-36-134-36-118" fill="none" {...line} strokeWidth="10" /><path d="M-52 2V-118C-52-134-36-134-36-118" fill="none" stroke={v("bronze")} strokeWidth="5" /><circle className="x-plug" cx="-36" cy="-110" r="7" fill="#8ff5e6" stroke={v("line")} strokeWidth="2.6" />
  </>
);
