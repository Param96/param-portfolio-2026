import { v } from "../../colours";
import { GROUND, hayBehind, RINGS, type Point } from "./range";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const PAINT = ["gold", "scarf", "page"] as const;

/** How the bow bends for a pull from 0 to 1. The grip is at 0,0 and it shoots to the right. */
export function bent(pull: number) {
  const x = -14 - 13 * pull, y = 60 - 8 * pull, string = -14 - 48 * pull;
  const limb = (up: 1 | -1) => `M0 0C${9 - 3 * pull} ${up * 20} ${5 - 9 * pull} ${up * 42} ${x} ${up * y}Q${x + 1} ${up * (y + 7)} ${x + 9} ${up * (y + 8)}`;
  return { wood: `${limb(-1)}${limb(1)}`, string: `M${x} ${-y}L${string.toFixed(1)} 0L${x} ${y}` };
}
export function Bow() {
  const { wood, string } = bent(0);
  return (
    <>
      <path data-b="string" d={string} fill="none" stroke={v("page")} strokeWidth="2.2" strokeLinejoin="round" />
      <path data-b="wood" d={wood} fill="none" stroke={v("line")} strokeWidth="12" strokeLinecap="round" />
      <path data-b="wood" d={wood} fill="none" stroke={v("wood")} strokeWidth="6.6" strokeLinecap="round" />
      <path data-b="wood" d={wood} fill="none" stroke={v("woodLight")} strokeWidth="2" strokeLinecap="round" strokeDasharray="22 7" />
      <path d="M-4-13H5V13H-4Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" /><path d="M-4-6H5M-4 1H5M-4 8H5" stroke={v("gold")} strokeWidth="1.8" />
    </>
  );
}

/** Drawn backwards from its tip, which is at 0,0. */
export const Arrow = () => (
  <g>
    <path d="M-80 0H-8" stroke={v("line")} strokeWidth="6.4" strokeLinecap="round" /><path d="M-80 0H-8" stroke={v("woodLight")} strokeWidth="2.8" strokeLinecap="round" />
    <path d="M-80-1L-86-9H-69L-60-1ZM-80 1L-86 9H-69L-60 1Z" fill={v("scarf")} stroke={v("line")} strokeWidth="2" strokeLinejoin="round" /><path d="M-78 0H-62" stroke={v("page")} strokeWidth="1.6" />
    <path d="M1 0L-15-7L-11 0L-15 7Z" fill={v("steel")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
  </g>
);

/** Rings of painted straw on a wooden stand, seen from the side the archer is on. The ground is at 0,142. */
export const Target = () => (
  <g>
    <g fill="none" strokeLinecap="round">
      {([["M14-60L48 142", 13], ["M8 40L-26 142", 13], ["M8 40L22 142", 13], ["M-17 112H42", 10]] as const).map(([d, width]) => <g key={d}><path d={d} stroke={v("line")} strokeWidth={width} /><path d={d} stroke={v("wood")} strokeWidth={width - 6} /></g>)}
    </g>
    <path d="M0-79C26-79 44-40 44 0C44 40 26 79 0 79Z" fill={v("roll")} {...line} /><path d="M22-62C31-44 36-20 36 0C36 20 31 44 22 62" fill="none" stroke={v("bandanaDark")} strokeWidth="2.4" strokeDasharray="7 5" />
    <ellipse rx="31" ry="79" fill={v("roll")} {...line} />
    {[...RINGS].reverse().map(({ zone, reach }, i) => <ellipse key={zone} rx={reach * 0.39} ry={reach} fill={v(PAINT[2 - i])} stroke={v("line")} strokeWidth="2.4" />)}
    <ellipse rx="22" ry="58" fill="none" stroke={v("denim")} strokeWidth="6" opacity=".9" />
  </g>
);

const Bale = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M2-44C22-49 60-49 78-44C82-30 82-14 78-1C56 3 24 3 2-1C-2-14-2-30 2-44Z" fill={v("gold")} {...line} />
    <path d="M10-35L24-38M32-32L48-34M56-37L70-35M8-20L20-22M34-18L50-20M60-22L72-19M14-8L30-9M46-7L64-9M4-44L-3-51M22-47L20-54M60-46L66-54M78-20L86-22M2-8L-6-5" stroke={v("bandanaDark")} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M20-47V1M58-47V1" stroke={v("band")} strokeWidth="3.4" />
  </g>
);
export function Hay({ target }: { target: Point }) {
  const { left } = hayBehind(target);
  return <><Bale x={left + 2} y={GROUND + 4} /><Bale x={left + 72} y={GROUND + 8} /><Bale x={left + 34} y={GROUND - 42} /></>;
}

/** Flags on a rope between two poles, for a festival. They stand on the lawn at `base`, behind the range. */
export function Bunting({ from, to, base }: { from: Point; to: Point; base: number }) {
  const dip = 40, count = 9, spot = (t: number) => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t + 4 * dip * t * (1 - t) });
  const colours = ["scarf", "gold", "dress", "page"] as const;
  return (
    <g>
      {[from, to].map(({ x, y }) => <g key={x}><path d={`M${x} ${base + 2}V${y - 14}`} stroke={v("line")} strokeWidth="11" strokeLinecap="round" /><path d={`M${x} ${base}V${y - 14}`} stroke={v("wood")} strokeWidth="5" strokeLinecap="round" /><circle cx={x} cy={y - 18} r="7" fill={v("gold")} {...line} strokeWidth="2.6" /></g>)}
      <path d={`M${from.x} ${from.y}Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 + 2 * dip} ${to.x} ${to.y}`} fill="none" stroke={v("line")} strokeWidth="2.8" />
      {Array.from({ length: count }, (_, i) => { const { x, y } = spot((i + 0.7) / (count + 0.4)); return <path key={i} className="t-flag" style={{ animationDelay: `${i * -0.37}s` }} d={`M${x - 13} ${y}H${x + 13}L${x} ${y + 31}Z`} fill={v(colours[i % 4])} {...line} strokeWidth="2.4" />; })}
    </g>
  );
}

/** Spare arrows, and a shield nobody has claimed. */
export const Barrel = ({ x }: { x: number }) => (
  <g transform={`translate(${x} ${GROUND + 6})`}>
    {[-12, -3, 7, 15].map((at, i) => <g key={at} transform={`translate(${at} -56) rotate(${at * 0.9})`}><path d="M0 8V-28" stroke={v("line")} strokeWidth="5.4" /><path d="M0 8V-28" stroke={v("woodLight")} strokeWidth="2.2" /><path d="M0-18L-7-24V-38L0-32L7-38V-24Z" fill={v(i % 2 ? "gold" : "scarf")} stroke={v("line")} strokeWidth="2" strokeLinejoin="round" /></g>)}
    <path d="M-24-54C-30-36-30-18-23 0C-8 5 10 5 24 0C31-18 31-36 25-54Z" fill={v("wood")} {...line} /><path d="M-9-52C-12-34-12-18-8 1M10-52C13-34 13-18 9 1" fill="none" stroke={v("woodDark")} strokeWidth="2.2" />
    <path d="M-28-40C-10-35 12-35 29-40M-28-14C-10-9 12-9 29-14" fill="none" stroke={v("iron")} strokeWidth="5" /><ellipse cy="-54" rx="24.5" ry="6" fill="none" {...line} />
    <g transform="translate(-34 -2) rotate(-9)"><path d="M-22-50C-8-46 8-46 22-50C25-22 14-4 0 4C-14-4-25-22-22-50Z" fill={v("dress")} {...line} /><path d="M0-47V2M-22-28H22" stroke={v("gold")} strokeWidth="5" /></g>
  </g>
);
