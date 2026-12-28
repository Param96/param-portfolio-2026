import type { CSSProperties } from "react";
import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Anything inside comes on at dusk, burns through the night and fades at dawn (night.css). */
const Flame = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="w-lit"><path className="k-flame" d="M0-24C9-13 10-5 6 2H-6C-10-5-8-10-4-14C-3-10-2-10-1-12C-3-17-2-21 0-24Z" fill="#ff9d3c" stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" /><path d="M0-11C4-6 4-2 2 1H-2C-4-2-3-6 0-11Z" fill="#fff0b8" /></g>
);

const LIGHTS = {
  /** A lantern on a wooden post, beside the path. */
  post: { box: "-40 -150 80 158", glow: ["#ffc65c", 210, "50%", "26%"], drawing: (
    <>
      <ellipse cx="0" cy="2" rx="24" ry="5" fill="#120d18" opacity=".26" /><path d="M-5 2L-4-138C-4-142 4-142 4-138L6 2Z" fill={v("wood")} {...line} strokeWidth="2.6" /><path d="M-3-132L20-134M-2-116L12-130" fill="none" {...line} strokeWidth="5" /><path d="M-3-132L20-134M-2-116L12-130" fill="none" stroke={v("wood")} strokeWidth="2" />
      <path d="M20-134V-124" {...line} strokeWidth="2.2" /><path d="M8-112L14-124H26L32-112Z" fill={v("iron")} {...line} strokeWidth="2.4" /><path className="w-unlit" d="M10-111H30L28-86H12Z" fill={v("page")} opacity=".6" /><path className="w-lit" d="M10-111H30L28-86H12Z" fill="#ffc65c" /><path className="w-lit k-flame" d="M20-88C14-93 16-99 20-105C24-99 26-93 20-88Z" fill="#fff4c4" />
      <path d="M10-111L12-86H28L30-111ZM20-111V-86" fill="none" {...line} strokeWidth="2.2" /><path d="M9-86H31L29-80H11Z" fill={v("iron")} {...line} strokeWidth="2.2" />
    </>
  ) },
  /** Mushrooms that remember the daylight. */
  mushrooms: { box: "-48 -50 96 56", glow: ["#ffb65c", 130, "50%", "58%"], drawing: (
    <>
      <ellipse cx="0" cy="2" rx="40" ry="5" fill="#120d18" opacity=".22" />
      {([[-24, 0, 0.8], [22, 1, 0.64], [0, 0, 1.12]] as const).map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path d="M-5 1C-3-8-4-16-4-20H5C4-14 5-6 7 1Z" fill={v("page")} {...line} strokeWidth="2.4" /><path d="M-20-18C-20-36-8-42 1-42C12-42 22-34 21-18C10-13-10-13-20-18Z" fill={v("wingA")} {...line} strokeWidth="2.6" /><path className="w-lit" d="M-20-18C-20-36-8-42 1-42C12-42 22-34 21-18C10-13-10-13-20-18Z" fill="#ffd27a" opacity=".85" /><g fill={v("page")}><circle cx="-8" cy="-27" r="3.4" /><circle cx="6" cy="-33" r="2.8" /><circle cx="12" cy="-23" r="2.6" /></g></g>
      ))}
    </>
  ) },
  /** The one cold light on the ground: crystals, near old stone. */
  crystal: { box: "-40 -62 80 68", glow: ["#7fdcf0", 150, "50%", "56%"], drawing: (
    <>
      <ellipse cx="0" cy="2" rx="34" ry="5" fill="#120d18" opacity=".24" />
      {([[-15, -20, 0.72], [16, 22, 0.62], [0, 0, 1]] as const).map(([x, r, s]) => (
        <g key={x} transform={`translate(${x} 2) rotate(${r}) scale(${s})`}><path d="M-12 0L-13-36L0-56L13-34L11 0Z" fill={v("steel")} {...line} strokeWidth="2.8" /><path className="w-lit" d="M-12 0L-13-36L0-56L13-34L11 0Z" fill="#8fe6f2" stroke={v("line")} strokeWidth="2.8" strokeLinejoin="round" /><path d="M0-56L1 0M-13-36L1-30L13-34" fill="none" stroke={v("line")} strokeWidth="1.6" opacity=".6" /><path d="M-7-32L-7-10" stroke={v("shine")} strokeWidth="2.6" strokeLinecap="round" opacity=".8" /></g>
      ))}
    </>
  ) },
  /** Candles, for wherever somebody has been reading. */
  candle: { box: "-30 -52 60 58", glow: ["#ffbe5c", 170, "50%", "34%"], drawing: (
    <>
      <ellipse cx="0" cy="2" rx="24" ry="4" fill="#120d18" opacity=".24" /><path d="M-22-3C-14 4 14 4 22-3L19 3H-19Z" fill={v("bronze")} {...line} strokeWidth="2.2" /><path d="M-13-2V-20C-10-23-5-23-3-20V-2ZM3-1V-30C6-33 12-33 14-30V-1Z" fill={v("page")} {...line} strokeWidth="2.4" /><path d="M-8-22V-26M8.5-32V-36" {...line} strokeWidth="2" /><Flame x={-8} y={-26} s={0.62} /><Flame x={8.5} y={-36} s={0.72} />
    </>
  ) },
  /** A torch in the ground. */
  torch: { box: "-20 -100 40 106", glow: ["#ffb54a", 200, "50%", "24%"], drawing: (
    <><path d="M-3 0L-4-50H4L3 0Z" fill={v("wood")} {...line} strokeWidth="2.4" /><path d="M-10-62H10L6-46H-6Z" fill={v("iron")} {...line} strokeWidth="2.4" /><Flame x={0} y={-62} s={1.2} /></>
  ) },
} as const;
export type LightKind = keyof typeof LIGHTS;

interface Props {
  kind: LightKind;
  /** Position in the parent, as any CSS length. */
  x: string;
  y: string;
  width?: number;
  /** Seconds after sunset that it comes on, so they are lit one after another. */
  after?: number;
  flip?: boolean;
  className?: string;
}

/** A small light and the pool it throws. Painted glow only: no real-time lighting. */
export function Light({ kind, x, y, width = 58, after = 0, flip = false, className = "" }: Props) {
  const { box, glow: [colour, reach, gx, gy], drawing } = LIGHTS[kind];
  return (
    <span className={`n-light n-light-${kind} ${className}`} style={{ left: x, top: y, width, "--after": `${after}s`, "--begin": `${-after * 1.7}s` } as CSSProperties} aria-hidden="true">
      <i className="n-pool" style={{ width: reach, height: reach, left: gx, top: gy, background: `radial-gradient(closest-side, ${colour}8c, ${colour}3d 42%, ${colour}00)` }} />
      <svg viewBox={box} className={flip ? "w-flip" : undefined}>{drawing}</svg>
    </span>
  );
}
