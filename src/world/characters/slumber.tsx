import { v, type Colour } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function Zzz({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} className="n-zzz" fill="none" stroke="#fff8ee" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M0 0H12L0 12H12" /><path d="M16-20H25L16-11H25" />
    </g>
  );
}

/** A blanket over the legs of someone sat on the ground, and their breath in the cold. Shown once they settle (see night.css). */
export function Blanket({ colour, trim }: { colour: Colour; trim: Colour }) {
  return (
    <>
      <g className="n-blanket">
        <path d="M-25 1C-29-16-17-31 2-34C22-39 40-36 52-28C68-26 82-16 84 0C62 7-6 8-25 1Z" fill={v(colour)} {...line} />
        <path d="M-15-24C-6-31 4-34 14-35C10-24 9-10 12 4C2 5-8 4-15 3C-19-6-19-16-15-24ZM38-34C44-34 48-31 53-28C52-18 54-8 58 2L44 4C38-8 36-22 38-34Z" fill={v(trim)} opacity=".55" />
        <path d="M-19-26C-4-39 36-43 53-29" fill="none" stroke={v(trim)} strokeWidth="6" strokeLinecap="round" /><path d="M20-22C27-19 33-18 40-19M62-12C67-9 71-7 77-6" fill="none" stroke={v("line")} strokeWidth="1.8" strokeLinecap="round" opacity=".5" />
      </g>
      <Zzz x={46} y={-128} />
    </>
  );
}

/** An apple in the far hand, at mealtimes. */
export const Snack = () => (
  <g className="n-snack"><path d="M4-6C-4-12-12-6-10 2C-8 9 0 12 4 9C9 12 17 8 18 1C19-7 10-12 4-6Z" fill={v("scarf")} stroke={v("line")} strokeWidth="2.4" /><path d="M4-7C4-11 6-13 9-15" fill="none" stroke={v("line")} strokeWidth="2.4" strokeLinecap="round" /></g>
);
