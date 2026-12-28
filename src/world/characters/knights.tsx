import { v } from "../colours";
import type { Look } from "./Person";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const fold = (d: string, colour: string, width = 2.4) => <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" />;
const ARMOUR = { sleeve: "plate", sleeveShade: "plateDark", legs: "plateDark", shoe: "plate", shoeLight: "plateLight", glove: "plate" } as const;

/** The back of a helmet, behind the face. */
const bowl = <path d="M-44-12C-58-58-42-95 2-97C46-95 60-58 47-12C42-4 34-6 33-16L-32-16C-33-6-40-4-44-12Z" fill={v("plateDark")} {...line} />;
/** Shoulder plates, drawn over the chest. */
const shoulders = (
  <>
    <path d="M-24-41C-28-56-14-64-4-58C-6-46-14-38-24-41Z" fill={v("plate")} {...line} strokeWidth="2.6" /><path d="M27-41C32-56 18-64 8-58C10-46 18-38 27-41Z" fill={v("plate")} {...line} strokeWidth="2.6" />
    {fold("M-21-46C-20-52-15-56-9-55M12-55C18-56 22-53 24-47", v("plateLight"))}
  </>
);

/** Sir Quillion, who keeps the story: silver beard, raised visor, and a quill where the plume should be. */
export const keeper: Look = {
  ...ARMOUR, skin: "skinKeeper", skinShade: "skinKeeperShade",
  hairBack: (
    <>
      <path d="M-6-92C-26-104-44-128-42-160C-30-152-24-158-14-170C2-152 10-124 4-92Z" fill={v("page")} {...line} />
      {fold("M-1-90C-4-118-14-142-32-154M-8-112L-26-116M-11-124L-32-134M0-114L4-128M-6-128L-4-146", v("pageShade"), 2.6)}
      <path d="M-42-160C-30-152-24-158-14-170C-10-166-7-161-4-155C-18-150-30-146-40-144Z" fill={v("cape")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
      {bowl}
    </>
  ),
  hairFront: (
    <>
      <path d="M-42-34C-45-8-24 10-10 14L2 30L14 14C30 10 47-8 44-34C39-20 28-9 15-7C10-9-6-9-11-7C-24-9-37-20-42-34Z" fill={v("hairKeeper")} {...line} strokeWidth="2.4" />
      <path d="M2-19C-6-25-20-22-27-10C-17-8-6-10 2-15C10-10 21-8 30-10C23-22 10-25 2-19Z" fill={v("hairKeeperLight")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
      {fold("M-26-4C-18 4-10 8-6 10M30-4C22 4 14 8 10 10M2 4V20", v("hairKeeperLight"), 2.2)}
      <path d="M-47-18C-58-62-38-98 2-99C42-98 62-62 50-18L38-22C42-38 40-52 33-57C16-66-12-66-29-57C-37-52-38-38-35-22Z" fill={v("plate")} {...line} />
      <path d="M-47-52C-50-82-24-96 2-96C30-96 54-82 50-52C30-70-26-70-47-52Z" fill={v("plateLight")} {...line} strokeWidth="2.6" />
      {fold("M-34-68C-14-78 18-78 38-68M-22-82C-12-87 4-89 14-88", v("plate"), 3)}
      <path d="M-47-52C-26-70 30-70 50-52" fill="none" stroke={v("line")} strokeWidth="7" strokeLinecap="round" /><path d="M-47-52C-26-70 30-70 50-52" fill="none" stroke={v("gold")} strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="-44" cy="-44" r="5" fill={v("gold")} stroke={v("line")} strokeWidth="2.2" /><circle cx="47" cy="-44" r="5" fill={v("gold")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
  behind: (
    <>
      <path d="M-13-56C-34-34-44 8-46 56C-30 62-14 56-4 60C8 56 20 58 28 52C26 10 24-30 16-56Z" fill={v("cape")} {...line} />
      {fold("M-20-30C-28 0-30 28-30 54M-6-20C-10 10-12 34-10 54M14-20C14 10 14 30 14 52", v("capeDark"), 2.8)}
    </>
  ),
  body: (
    <>
      <path d="M-23 24C-27-10-23-44-15-57C-6-63 10-63 18-56C26-42 28-8 27 25C18 30 10 24 2 30C-6 24-14 30-23 24Z" fill={v("dress")} {...line} />
      {fold("M-12 4V24M14 4V24", v("dressDark"))}
      <path d="M-20-8C-24-28-20-48-14-57C-6-62 10-62 17-56C24-46 26-28 23-8C10-2-8-2-20-8Z" fill={v("plate")} {...line} />
      {fold("M2-52V-8M-14-22C-10-34-10-42-8-48", v("plateDark"), 2)}
      <path d="M-22-9C-8-3 12-3 25-9V0C12 6-10 6-23 0Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" /><circle cx="2" cy="-1" r="5" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
      <path d="M12-36C16-42 21-42 22-38C18-34 14-30 10-28Z" fill={v("page")} stroke={v("line")} strokeWidth="1.6" />
      {shoulders}
    </>
  ),
  prop: (
    <>
      <path d="M0-20C-10-29-22-30-33-27V6C-22 3-9 4 0 11C9 4 22 3 33 6V-27C22-30 10-29 0-20Z" fill={v("cape")} {...line} />
      <path d="M0-20C-9-27-19-28-29-25V1C-20-2-9-1 0 5C9-1 20-2 29 1V-25C19-28 9-27 0-20Z" fill={v("page")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
      {fold("M-24-18C-17-19-11-18-5-14M-24-11C-17-12-11-11-5-7M6-14C12-18 18-19 24-18M6-7C12-11 18-12 24-11", v("pageShade"), 1.8)}
      <path d="M0-20V8" stroke={v("capeDark")} strokeWidth="3" /><path d="M8 4V22L12 18L16 22V3Z" fill={v("scarf")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
};

/** The same knight on castle business, with the book left at home and a scroll to read from. */
export const herald: Look = {
  ...keeper,
  prop: (
    <>
      <path d="M-27-34H27V26C18 30 9 23 0 27C-9 31-18 24-27 27Z" fill={v("page")} {...line} strokeWidth="2.6" />
      {fold("M-17-18H17M-17-9H12M-17 0H17M-17 9H8", v("pageShade"), 2.2)}
      <circle cx="15" cy="17" r="5.4" fill={v("scarf")} stroke={v("line")} strokeWidth="1.8" />
      <path d="M-32-41H32V-30H-32Z" fill={v("roll")} {...line} strokeWidth="2.6" /><path d="M-38-39H-32V-32H-38ZM32-39H38V-32H32Z" fill={v("cape")} {...line} strokeWidth="2" />
    </>
  ),
};

/** Dame Rosalind keeps the gate: open helmet, red crest, and a spear she has never had to use. */
export const guard: Look = {
  ...ARMOUR, skin: "skinGuard", skinShade: "skinGuardShade", lashes: true,
  hairBack: (
    <>
      <path d="M-38-20C-50 0-46 22-36 28C-26 20-28 0-28-14ZM38-20C50 0 46 22 38 28C28 20 30 0 30-14Z" fill={v("hairGuard")} {...line} strokeWidth="2.6" />
      <path d="M-58-66C-62-104-24-128 12-118C34-116 48-104 50-90L4-88C-14-92-34-84-44-58Z" fill={v("scarf")} {...line} />
      {fold("M-50-74C-46-98-20-112 8-108M-42-68C-34-88-16-98 6-98", v("scarfDark"), 2.8)}
      {bowl}
    </>
  ),
  hairFront: (
    <>
      <path d="M-46-10C-58-58-40-95 2-96C44-95 60-58 48-10C42-6 37-8 36-14C42-34 40-48 32-54L6-60L2-44L-2-60L-28-54C-38-48-38-34-34-14C-35-8-40-6-46-10Z" fill={v("plate")} {...line} />
      {fold("M-38-58C-32-76-18-86-4-88M-40-24V-14M42-24V-14", v("plateLight"), 3.4)}<path d="M-28-54L-2-60L2-44L6-60L32-54" fill="none" stroke={v("gold")} strokeWidth="2.6" strokeLinejoin="round" />
    </>
  ),
  body: (
    <>
      <path d="M-22 20C-26-10-23-44-15-57C-6-63 10-63 18-56C25-42 27-10 25 21L14 14L2 24L-10 14Z" fill={v("scarf")} {...line} />
      <path d="M-19-10C-22-30-19-48-14-57C-6-62 10-62 17-56C23-46 24-28 22-10C10-4-8-4-19-10Z" fill={v("plate")} {...line} />
      <path d="M-8-34L2-42L12-34" fill="none" stroke={v("gold")} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-20-10C-8-5 12-5 23-10V-2C12 3-9 3-21-2Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" />{shoulders}
    </>
  ),
  propOver: (
    <g>
      <path d="M-3 72V-118H4V72Z" fill={v("wood")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" /><path d="M-10-114L.5-150L11-114L.5-106Z" fill={v("plateLight")} {...line} strokeWidth="2.6" />
      <path d="M-4-104C-18-110-26-98-40-102C-36-94-38-88-42-82C-28-80-18-88-4-82Z" fill={v("scarf")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
    </g>
  ),
};

/** Sir Pottle patrols: a bucket helmet, a shield on his back, and most of his view of the world through one slot. */
export const patroller: Look = {
  ...ARMOUR, skin: "skinBuilder", skinShade: "skinBuilderShade",
  hairBack: null,
  hairFront: (
    <>
      <path d="M-46-2C-48-34-48-62-42-84C-20-96 26-96 46-84C52-62 52-34 50-2C24 8-22 8-46-2Z" fill={v("plate")} {...line} />
      <path d="M-42-84C-20-96 26-96 46-84C24-74-20-74-42-84Z" fill={v("plateLight")} {...line} strokeWidth="2.6" />
      <path d="M-34-40C-14-46 20-46 40-40V-20C20-14-14-14-34-20Z" fill={v("eye")} stroke={v("line")} strokeWidth="2.6" />
      <g fill={v("shine")}><ellipse cx="-11" cy="-29" rx="4.6" ry="6" /><ellipse cx="17" cy="-29" rx="4.6" ry="6" /></g><g fill={v("eye")}><circle cx="-9.6" cy="-28.5" r="2.5" /><circle cx="18.4" cy="-28.5" r="2.5" /></g>
      <path d="M-1-78H6V6H-1ZM-46-49C-20-56 24-56 50-49V-43C24-50-20-50-46-43Z" fill={v("bronze")} stroke={v("line")} strokeWidth="2.2" />
      <g fill={v("line")}><circle cx="-24" cy="-8" r="2.3" /><circle cx="-14" cy="-6" r="2.3" /><circle cx="18" cy="-6" r="2.3" /><circle cx="28" cy="-8" r="2.3" /></g>
      <path d="M2-90C0-104-14-110-26-104C-22-98-24-94-28-90C-18-86-8-86 2-90ZM2-90C4-106 20-112 32-104C27-99 28-94 32-89C22-85 10-86 2-90Z" fill={v("denim")} {...line} strokeWidth="2.4" />
    </>
  ),
  behind: (
    <g transform="translate(-20 -26)">
      <path d="M-25-26H21C23 6 12 26-2 36C-17 26-27 6-25-26Z" fill={v("denim")} {...line} /><path d="M-25-26H-2V36C-17 26-27 6-25-26Z" fill={v("page")} stroke={v("line")} strokeWidth="2.4" />
      <circle cx="-2" cy="-2" r="7" fill={v("bronze")} stroke={v("line")} strokeWidth="2.4" />
    </g>
  ),
  body: (
    <>
      <path d="M-24 16C-28-14-23-44-15-57C-6-63 10-63 18-56C27-42 30-14 27 17C12 22-10 22-24 16Z" fill={v("denim")} {...line} /><path d="M2-61C10-62 15-59 18-56C27-42 30-14 27 17C18 20 10 21 2 20Z" fill={v("page")} stroke={v("line")} strokeWidth="2.4" />
      <path d="M-26-8C-10-2 14-2 28-8V1C14 7-10 7-26 1Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" /><rect x="-4" y="-7" width="11" height="10" rx="2" fill={v("bronze")} stroke={v("line")} strokeWidth="2" />{shoulders}
    </>
  ),
};

/** Sir Dunstan is off duty: red beard, chain-mail hood, bronze plate, asleep more often than not. */
export const rester: Look = {
  ...ARMOUR, sleeve: "bronze", sleeveShade: "bronzeDark", skin: "skinExplorer", skinShade: "skinExplorerShade", glove: undefined, legs: "khaki", shoe: "bronze", shoeLight: "gold",
  hairBack: <path d="M-46-14C-58-56-40-90 2-91C44-90 58-56 49-14C46 6 24 14 2 14C-22 14-44 6-46-14Z" fill={v("plateDark")} {...line} />,
  hairFront: (
    <>
      <path d="M-40-32C-44-4-26 18-8 20L-4 27L2 21L9 27L13 20C31 17 48-4 43-32C38-18 28-8 15-6C10-8-6-8-11-6C-24-8-36-18-40-32Z" fill={v("hairExplorer")} {...line} strokeWidth="2.4" />
      <path d="M2-18C-6-24-18-21-24-10C-15-8-6-9 2-14C10-9 19-8 28-10C22-21 10-24 2-18Z" fill={v("hairExplorerLight")} stroke={v("line")} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-47-14C-58-58-40-91 2-92C44-91 60-58 50-14L41-18C44-38 42-50 34-56C16-66-12-66-30-56C-38-50-40-38-38-18Z" fill={v("plate")} {...line} />
      <path d="M-42-60C-22-78 26-78 46-60M-34-76C-16-88 20-88 38-76M-48-40H-39M44-40H53M-48-28H-39M43-28H52" fill="none" stroke={v("plateDark")} strokeWidth="3.4" strokeDasharray="1 5" strokeLinecap="round" />
    </>
  ),
  body: (
    <>
      <path d="M-25 10C-30-16-24-44-15-57C-6-63 10-63 18-56C28-42 32-16 28 11C12 16-10 16-25 10Z" fill={v("bronze")} {...line} />
      {fold("M2-54V6M-18-14C-8-8 12-8 22-14M-16-44C-19-34-20-26-19-20", v("bronzeDark"), 2.4)}
      <path d="M-27-4C-10 2 14 2 30-4V5C14 11-10 11-27 5Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" /><path d="M-9-59C-3-52 8-52 14-59L11-50C6-46-2-46-6-50Z" fill={v("plate")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
};
