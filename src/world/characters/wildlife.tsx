import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 2.8, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const mark = (d: string, colour: string, width = 2.4) => <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" />;
const Eye = ({ x, y, r = 2.8 }: { x: number; y: number; r?: number }) => <g className="k-eye"><circle cx={x} cy={y} r={r} fill={v("eye")} /><circle cx={x + r * 0.32} cy={y - r * 0.36} r={r * 0.4} fill={v("shine")} /></g>;

/* Each one stands on y = 0, faces right, and has a part with a class that journey/kingdom.css moves. */

function Deer() {
  return (
    <>
      <path className="k-leg k-leg-far" d="M-40-40L-44-2H-36L-30-36ZM18-40L20-2H28L28-40Z" fill={v("deerDark")} {...line} />
      <g className="k-lie"><path d="M-52-66C-60-72-62-62-56-54L-48-54Z" fill={v("deerLight")} {...line} strokeWidth="2.4" />
      <path d="M-52-52C-52-76-20-74 8-72C30-72 38-56 32-42C22-30-34-28-46-36C-51-40-52-46-52-52Z" fill={v("deer")} {...line} />
      <path d="M-44-38C-24-30 12-32 28-42C18-28-34-26-44-38Z" fill={v("deerLight")} />
      <g fill={v("deerLight")}><circle cx="-36" cy="-58" r="2.6" /><circle cx="-24" cy="-62" r="2.6" /><circle cx="-12" cy="-58" r="2.6" /><circle cx="-26" cy="-50" r="2.4" /><circle cx="0" cy="-62" r="2.4" /></g></g>
      <g className="k-leg"><path d="M-34-38L-34 0H-26L-22-36ZM10-38L10 0H18L22-38Z" fill={v("deer")} {...line} /><path d="M-34-6H-26V0H-34ZM10-6H18V0H10Z" fill={v("nose")} /></g>
      <g className="k-lie"><g className="k-head">
        <path d="M14-66C20-84 24-96 30-104L48-94C44-80 40-62 32-50Z" fill={v("deer")} {...line} /><path d="M30-104C18-120 10-116 12-106C18-100 24-98 30-98ZM44-106C46-122 58-124 58-112C56-104 50-100 44-100Z" fill={v("deerDark")} {...line} strokeWidth="2.4" />
        <path d="M26-100C30-114 46-114 52-104C62-98 72-92 70-84C64-78 46-80 38-84C28-86 24-92 26-100Z" fill={v("deer")} {...line} /><path d="M56-88C64-90 71-90 70-84C64-78 52-80 46-82Z" fill={v("deerLight")} /><path d="M66-93C71-93 72-88 69-86C66-87 64-90 66-93Z" fill={v("nose")} /><Eye x={46} y={-97} r={3.2} />
      </g></g>
    </>
  );
}

function Fox() {
  return (
    <>
      <g className="k-tail"><path d="M-26-10C-46-6-72-14-74-36C-60-42-38-40-24-26Z" fill={v("fox")} {...line} /><path d="M-74-36C-68-39-62-40-56-40C-60-32-62-26-62-19C-70-24-73-30-74-36Z" fill={v("page")} stroke={v("line")} strokeWidth="2.2" /></g>
      <path d="M-32 0C-38-22-18-46 6-44C24-42 26-20 22 0Z" fill={v("fox")} {...line} /><path d="M10-34C18-26 20-10 16 0H4C2-12 4-26 10-34Z" fill={v("page")} />
      <path d="M-28 0C-30-14-14-20-8-10C-4-4-6 0-8 1ZM6 1C6-9 20-9 22 1Z" fill={v("fox")} {...line} strokeWidth="2.4" />
      <g className="k-head">
        <path d="M-4-62L-6-84L12-70ZM26-68L38-82L38-60Z" fill={v("foxDark")} {...line} strokeWidth="2.6" /><path d="M-8-52C-8-70 8-76 22-74C36-72 42-60 44-52C54-48 54-40 46-38C28-32-2-34-8-52Z" fill={v("fox")} {...line} />
        <path d="M14-36C16-48 34-50 44-52C54-48 54-40 46-38C36-35 24-34 14-36Z" fill={v("page")} /><path d="M48-51C54-51 55-46 51-44C47-45 46-49 48-51Z" fill={v("nose")} /><Eye x={26} y={-55} />
      </g>
    </>
  );
}

function Squirrel() {
  return (
    <>
      <g className="k-tail"><path d="M-12-4C-34-6-42-28-30-42C-20-54-34-60-40-52C-42-68-14-74-10-52C-6-34-16-24-4-14Z" fill={v("squirrelDark")} {...line} />{mark("M-18-12C-30-18-30-32-22-42C-16-50-18-58-24-60", v("squirrel"), 3)}</g>
      <path d="M-14 0C-18-20-4-34 8-32C18-28 18-10 12 0Z" fill={v("squirrel")} {...line} /><path d="M6-26C14-22 14-8 10-1H2C0-10 2-20 6-26Z" fill={v("snout")} />
      <path d="M4-34L3-46L12-40Z" fill={v("squirrelDark")} {...line} strokeWidth="2.2" /><path d="M-2-32C-2-44 12-46 20-40C27-36 27-28 20-25C10-22-1-24-2-32Z" fill={v("squirrel")} {...line} strokeWidth="2.6" /><Eye x={14} y={-35} r={2.6} /><circle cx="24.5" cy="-32" r="2" fill={v("nose")} />
      <path d="M10-20C16-20 20-18 22-16M-12 1H6" fill="none" {...line} strokeWidth="3" /><path d="M20-20C20-26 30-26 30-20C30-14 26-11 25-10C23-11 20-14 20-20Z" fill={v("bronze")} {...line} strokeWidth="2" /><path d="M18-20C20-26 30-26 32-20Z" fill={v("bronzeDark")} stroke={v("line")} strokeWidth="1.8" />
    </>
  );
}

function Hedgehog() {
  return (
    <>
      <path d="M-14 2V-6M-2 2V-6M10 2V-5" {...line} strokeWidth="5" /><path d="M10-4C24-6 34-10 38-13C35-20 22-27 10-24Z" fill={v("snout")} {...line} /><circle cx="38" cy="-13" r="3" fill={v("nose")} /><Eye x={24} y={-18} r={2.4} />
      <path d="M-30-4L-37-9L-31-13L-37-20L-28-21L-31-30L-21-28L-20-37L-12-32L-7-40L0-33L7-38L10-30L17-31L16-22L21-18L16-12L18-6L12-2C-2 0-20 0-30-4Z" fill={v("spines")} {...line} strokeWidth="2.6" />
      {mark("M-22-12L-16-20M-12-8L-8-18M-2-12L2-22M-20-22L-14-28M-6-24L-4-32M6-10L9-18", v("spinesDark"), 2.2)}<circle cx="13" cy="-21" r="4" fill={v("snout")} stroke={v("line")} strokeWidth="2" />
    </>
  );
}

function Duck({ plain = false }: { plain?: boolean }) {
  return (
    <>
      <path d="M-32-12C-40-22-38-26-30-22C-18-22-8-24 6-20C20-18 24-8 14-2C0 4-24 4-32-12Z" fill={v("duck")} {...line} /><path d="M-22-14C-12-22 4-20 8-12C0-4-16-4-22-14Z" fill={v("duckDark")} {...line} strokeWidth="2.2" />
      <g className="k-head"><path d="M4-16C2-30 6-42 18-42C30-42 32-28 24-22C20-18 20-14 18-10Z" fill={v(plain ? "duckDark" : "drake")} {...line} /><path d="M28-34L42-30C42-26 34-24 27-26Z" fill={v("beak")} {...line} strokeWidth="2.2" /><path d="M5-18C10-14 16-14 20-17" fill="none" stroke={v("page")} strokeWidth="3.4" /><Eye x={21} y={-33} r={2.4} /></g>
      <path d="M-44 0C-30 5 22 5 34 0" fill="none" stroke={v("shine")} strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
    </>
  );
}

/** On the library staff. One scroll at a time, and every one of them arrives. */
function Tortoise() {
  return (
    <>
      <path d="M-40-6L-52-1L-39 0Z" fill={v("bladeLight")} {...line} strokeWidth="2.2" /><path d="M-32-10V0H-19V-10ZM16-10V0H29V-10Z" fill={v("blade")} {...line} strokeWidth="2.6" />
      <g className="k-head"><path d="M28-12C36-16 38-30 48-33C58-35 64-28 62-21C60-14 50-13 46-11C42-7 36-4 28-5Z" fill={v("bladeLight")} {...line} /><Eye x={53} y={-26} r={2.6} />{mark("M61-19C58-17 55-17 52-18", v("line"), 1.8)}</g>
      <path d="M-42-6C-42-30-22-44-2-44C20-44 36-28 36-6Z" fill={v("bronze")} {...line} /><path d="M-14-42L-20-26L-34-22M-20-26L-10-10H12L20-26L10-42M20-26L32-22M-10-10L-14-6M12-10L16-6" fill="none" stroke={v("bronzeDark")} strokeWidth="2.6" strokeLinejoin="round" /><path d="M-46-7H40C41-2 38 0 34 0H-40C-45 0-47-3-46-7Z" fill={v("bronzeDark")} {...line} strokeWidth="2.4" />
      <path d="M-32-58H24V-43H-32Z" fill={v("page")} {...line} strokeWidth="2.4" /><path d="M-37-60H-29V-41H-37ZM21-60H29V-41H21Z" fill={v("scarf")} {...line} strokeWidth="2.2" /><path d="M-7-59V-42" stroke={v("dress")} strokeWidth="6" />
    </>
  );
}

/** Keeps the Nexus company: a brass pot of a robot with a sprout for an aerial. The face says how it feels, and nothing else. */
function Robot() {
  const face = "#a9fff1";
  return (
    <>
      <g className="k-tail"><path d="M-2-108C-6-120-2-130 6-136" fill="none" {...line} strokeWidth="6" /><path d="M-2-108C-6-120-2-130 6-136" fill="none" stroke={v("bladeLight")} strokeWidth="2.8" /><path d="M6-136C-10-142-14-154-10-162C4-160 10-150 6-136ZM6-136C10-150 24-154 32-150C30-138 18-132 6-136Z" fill={v("bladeLight")} {...line} strokeWidth="2.4" /></g>
      <ellipse cx="-17" cy="-7" rx="13" ry="8" fill={v("iron")} {...line} /><ellipse cx="19" cy="-7" rx="13" ry="8" fill={v("iron")} {...line} />
      <path d="M-34-14C-42-34-38-54-28-60H32C42-52 44-32 36-14C18-7-16-7-34-14Z" fill={v("bronze")} {...line} />{mark("M-29-24C-33-36-31-46-27-52", v("gold"), 3.6)}<path d="M-31-22C-10-16 16-16 35-22" fill="none" stroke={v("bronzeDark")} strokeWidth="3" />
      <g className="k-note"><path d="M40-46L74-54L80-18L46-10Z" fill={v("page")} {...line} strokeWidth="2.6" /><path d="M48-39L70-44M50-30L66-34M52-21L70-25" stroke={v("line")} strokeWidth="2" strokeLinecap="round" /></g><circle className="k-heart" cx="4" cy="-36" r="8" fill="#8ff5e6" stroke={v("line")} strokeWidth="2.6" /><circle cx="1.6" cy="-38.6" r="2.4" fill={v("shine")} />
      <g className="k-arm"><path d="M37-48C50-46 54-36 50-27" fill="none" {...line} strokeWidth="10" /><path d="M37-48C50-46 54-36 50-27" fill="none" stroke={v("plate")} strokeWidth="5" /><circle cx="49" cy="-24" r="6" fill={v("bronzeDark")} {...line} strokeWidth="2.4" /></g><path d="M-33-48C-45-45-48-35-44-27" fill="none" {...line} strokeWidth="10" /><path d="M-33-48C-45-45-48-35-44-27" fill="none" stroke={v("plate")} strokeWidth="5" /><circle cx="-43" cy="-24" r="6" fill={v("bronzeDark")} {...line} strokeWidth="2.4" />
      <g className="k-head"><path d="M-40-66C-48-96-28-110 2-110C34-110 52-94 44-66C24-58-20-58-40-66Z" fill={v("plate")} {...line} /><path d="M-26-70C-30-92-16-98 6-98C30-98 40-90 37-70C20-64-10-64-26-70Z" fill="#12333a" stroke={v("line")} strokeWidth="2.6" />{mark("M-33-88C-29-97-20-101-12-103", v("plateLight"), 3.4)}<circle cx="-42" cy="-80" r="6" fill={v("bronze")} {...line} strokeWidth="2.4" />
        <g className="k-open" fill={face}><g className="k-eye"><ellipse cx="-3" cy="-84" rx="4.6" ry="6" /><ellipse cx="21" cy="-84" rx="4.6" ry="6" /></g>{mark("M4-74C7-71 12-71 15-74", face, 2.6)}</g><g className="k-shut">{mark("M-8-82C-5-79-1-79 2-82M16-82C19-79 23-79 26-82", face, 2.8)}</g>
      </g>
    </>
  );
}

/** Works nights. By day it is a lump on a stone, and proud of it. */
function Frog() {
  return (
    <>
      <path d="M-26-4C-40-6-40-20-28-24C-16-26-10-12-14-1Z" fill={v("blade")} {...line} strokeWidth="2.6" /><path d="M-26 1C-28-24-10-36 10-32C26-30 32-14 24 0Z" fill={v("bladeLight")} {...line} /><path d="M4-1C2-14 12-22 24-18C30-12 28-4 24 0Z" fill={v("snout")} />
      <path className="k-throat" d="M12-10C16-18 30-18 32-10C32-2 14-2 12-10Z" fill={v("snout")} stroke={v("line")} strokeWidth="2.2" /><g className="k-head"><path d="M0-24C-2-38 12-42 22-38C34-36 38-24 32-18C22-12 4-14 0-24Z" fill={v("bladeLight")} {...line} strokeWidth="2.6" /><circle cx="8" cy="-39" r="7" fill={v("bladeLight")} {...line} strokeWidth="2.4" /><circle cx="24" cy="-38" r="7" fill={v("bladeLight")} {...line} strokeWidth="2.4" /><g className="k-open"><Eye x={9} y={-39} r={3.6} /><Eye x={25} y={-38} r={3.6} /></g><g className="k-shut">{mark("M4-39H12M20-38H28", v("line"), 2.2)}</g>{mark("M10-20C18-16 26-17 32-22", v("line"), 2.2)}</g>
      <path d="M-20 1H-34M14 1H28M6 1C6-6 12-9 15-8" {...line} strokeWidth="4" fill="none" />
    </>
  );
}

export function Cat() {
  return (
    <>
      <g className="k-tail"><path d="M-34-6C-52-2-60-16-50-24" fill="none" stroke={v("line")} strokeWidth="13" strokeLinecap="round" /><path d="M-34-6C-52-2-60-16-50-24" fill="none" stroke={v("cat")} strokeWidth="8" strokeLinecap="round" /></g>
      <g className="k-breath"><path d="M-40 0C-46-22-24-34 2-32C24-32 36-18 34 0Z" fill={v("cat")} {...line} />{mark("M-22-28L-20-20M-10-31L-9-22M2-32L2-23", v("catDark"), 3)}</g>
      <path d="M-28 1C-26-8-8-9-4 0ZM18 1C20-9 44-9 46 0Z" fill={v("catLight")} {...line} strokeWidth="2.4" />
      <g className="k-head">
        <path d="M10-32L8-50L22-42ZM34-42L48-49L46-31Z" fill={v("catDark")} {...line} strokeWidth="2.6" /><path d="M6-24C6-42 20-46 30-45C42-44 50-36 49-23C46-10 10-10 6-24Z" fill={v("cat")} {...line} /><path d="M18-16C20-24 36-24 39-16C34-11 23-11 18-16Z" fill={v("catLight")} />
        {mark("M26-44V-37M32-44L31-37", v("catDark"), 2.6)}<path d="M26-23H32L29-19.5Z" fill={v("petalDark")} stroke={v("line")} strokeWidth="1.4" /><path d="M29-19C28-16 25-15 23-16M29-19C30-16 33-15 35-16M44-20L56-23M44-17L56-16M13-20L2-23M13-17L2-16" fill="none" stroke={v("line")} strokeWidth="1.6" strokeLinecap="round" />
        <g className="k-shut">{mark("M15-27C17-24 21-24 23-27M35-27C37-24 41-24 43-27", v("line"), 2.4)}</g><g className="k-open"><Eye x={19} y={-28} r={3.4} /><Eye x={39} y={-28} r={3.4} /></g>
      </g>
    </>
  );
}

export const WILD = { deer: { box: "-80 -128 160 134", Drawing: Deer }, fox: { box: "-80 -90 140 96", Drawing: Fox }, squirrel: { box: "-48 -76 86 82", Drawing: Squirrel }, hedgehog: { box: "-42 -44 88 50", Drawing: Hedgehog }, duck: { box: "-48 -48 96 58", Drawing: Duck }, tortoise: { box: "-56 -64 124 70", Drawing: Tortoise }, robot: { box: "-60 -166 120 170", Drawing: Robot }, frog: { box: "-44 -50 88 56", Drawing: Frog } } as const;
export type Wild = keyof typeof WILD;
