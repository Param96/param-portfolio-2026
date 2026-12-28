import { v } from "../colours";
import type { Look } from "./Person";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const fold = (d: string, colour: string, width = 2.4) => <path d={d} fill="none" stroke={colour} strokeWidth={width} strokeLinecap="round" />;

/** Alternating roots and tips, drawn as curved locks of hair. */
const tousle = (points: [number, number][]) =>
  points.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = points[i - 1];
    const k = i % 2 ? 0.62 : 0.45;
    const push = i % 2 ? 1.07 : 0.97;
    return `Q${((px + (x - px) * k) * push).toFixed(1)} ${((py + 45 + (y - py) * k) * push - 45).toFixed(1)} ${x} ${y}`;
  }).join("");

/** Param: tousled hair, open waistcoat, the red scarf. The reader under the tree. */
export const param: Look = {
  skin: "skinParam", skinShade: "skinParamShade", sleeve: "shirt", sleeveShade: "shirtShade",
  legs: "trousers", shoe: "boot", shoeLight: "bootLight", scarf: true,
  hairBack: <path d={`${tousle([[-46, -22], [-61, -34], [-53, -45], [-66, -64], [-50, -69], [-48, -88], [-33, -86], [-28, -111], [-12, -98], [4, -120], [12, -100], [34, -106], [33, -86], [60, -88], [48, -69], [64, -56], [55, -45], [60, -27], [46, -22]])}Z`} fill={v("hairParam")} {...line} />,
  hairFront: (
    <>
      <path d="M-43-31C-50-56-40-84-8-87C28-91 50-66 44-31C41-37 38-43 37-50C34-44 30-40 25-37C26-44 25-50 22-56C18-47 11-41 3-38C6-45 6-51 3-57C-3-47-11-41-20-39C-17-45-17-50-19-55C-24-46-31-41-37-40C-36-44-36-48-37-51C-40-45-42-38-43-31Z" fill={v("hairParam")} {...line} strokeWidth="2.6" />
      <path d="M-45-52C-42-80-18-96 6-94C32-92 47-72 47-50L33-68L0-74L-32-66Z" fill={v("hairParam")} />
      <path d="M4-88C10-96 20-99 28-96M-12-88C-14-97-9-104-2-107" fill="none" {...line} strokeWidth="2.4" />
      {fold("M-30-70C-24-79-14-84-4-85M10-85C20-83 29-78 34-70M-34-60C-34-64-33-66-32-68", v("hairParamLight"), 2.4)}
    </>
  ),
  body: (
    <>
      <path d="M-20 4C-24-18-22-44-15-57C-6-63 10-63 18-56C24-42 24-18 21 5C8 10-9 10-20 4Z" fill={v("shirt")} {...line} />
      {fold("M4-50C6-36 5-16 3 4M10-20C8-16 9-10 11-8", v("shirtShade"))}
      <path d="M-20 4C-25-18-23-44-15-57C-11-60-8-61-5-61C-9-44-7-14-3 8C-9 8-15 7-20 4Z" fill={v("vest")} {...line} />
      <path d="M21 5C25-18 24-42 18-56C16-58 14-60 12-60C15-44 15-16 13 8C16 7 19 6 21 5Z" fill={v("vest")} {...line} />
      {fold("M-17-12C-14-10-11-10-8-12M-16-40C-18-30-18-24-17-20", v("vestLight"))}
      <circle cx="-5.5" cy="-28" r="1.8" fill={v("gold")} /><circle cx="-5" cy="-14" r="1.8" fill={v("gold")} />
    </>
  ),
  prop: (
    <>
      <path d="M0-18C-9-26-19-27-27-24V-2C-18-5-8-4 0 3C8-4 18-5 27-2V-24C19-27 9-26 0-18Z" fill={v("page")} stroke={v("line")} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M0-14C-9-22-20-23-29-20V3C-19 0-8 1 0 8C8 1 19 0 29 3V-20C20-23 9-22 0-14Z" fill={v("book")} {...line} />
      <path d="M0-14V8" stroke={v("bookDark")} strokeWidth="4" />
      <path d="M-24-15C-18-16-10-15-5-11M24-15C18-16 10-15 5-11" fill="none" stroke={v("gold")} strokeWidth="1.8" />
      <path d="M15-10L17-6L21-6L18-3L19 1L15-1L11 1L12-3L9-6L13-6Z" fill={v("gold")} />
    </>
  ),
};

/** The Explorer: wide hat, auburn curls, green coat and a very full backpack. */
export const explorer: Look = {
  skin: "skinExplorer", skinShade: "skinExplorerShade", sleeve: "coat", sleeveShade: "coatDark",
  legs: "khaki", shoe: "packDark", shoeLight: "pack",
  hairBack: <path d="M-40-56C-56-52-60-36-53-28C-61-20-54-7-44-10C-40-2-29-3-27-9L30-9C36-3 47-6 47-15C57-18 58-31 51-36C56-46 50-55 42-57Z" fill={v("hairExplorer")} {...line} />,
  hairFront: (
    <>
      <path d="M-42-36C-44-50-36-58-22-60C-18-52-24-46-31-46C-32-40-37-36-42-36ZM-18-60C-8-52 6-50 15-54C12-46 4-44-2-46M44-35C46-50 38-58 24-61C22-52 28-47 34-47C35-41 39-36 44-35Z" fill={v("hairExplorer")} {...line} strokeWidth="2.4" />
      {fold("M-38-44C-38-49-34-53-29-55M38-43C38-48 35-52 31-54", v("hairExplorerLight"), 2.6)}
      <path d="M-33-62C-38-94-22-107-5-101C10-110 36-98 35-63C18-55-16-55-33-62Z" fill={v("hat")} {...line} />
      <path d="M-34-68C-16-61 18-61 35-68L35-60C18-53-16-53-33-60Z" fill={v("band")} stroke={v("line")} strokeWidth="2.2" />
      <path d="M-66-54C-54-68-36-65-33-62C-16-55 18-55 35-62C44-66 58-67 67-55C54-42 22-41 0-42C-22-41-54-42-66-54Z" fill={v("hat")} {...line} />
      {fold("M-54-53C-34-46 34-46 55-53M-22-86C-20-94-12-97-6-95", v("hatDark"), 2.6)}
      <path d="M28-68C34-84 46-90 52-88C50-78 42-68 32-64Z" fill={v("birdDark")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
  behind: (
    <g transform="translate(-27 -31)">
      <path d="M-22 25C-26 4-24-20-17-27C-6-32 10-31 15-26L16 26C4 31-14 31-22 25Z" fill={v("pack")} {...line} />
      <path d="M-23-6C-10 0 6 0 16-6L15-26C6-32-10-32-18-27Z" fill={v("packDark")} {...line} />
      <path d="M-19 8H-3V22H-19Z" fill={v("packDark")} stroke={v("line")} strokeWidth="2.4" />
      <path d="M-26-30C-26-42 17-42 17-30C17-19-26-19-26-30Z" fill={v("roll")} {...line} />
      {fold("M-16-39V-21M6-39V-21", v("band"), 3)}
      <path d="M-24 8C-33 9-33 22-24 23Z" fill={v("iron")} stroke={v("line")} strokeWidth="2" />
    </g>
  ),
  body: (
    <>
      <path d="M-23 21C-26-10-22-44-15-57C-6-63 10-63 18-56C25-42 27-8 26 22C10 27-10 27-23 21Z" fill={v("coat")} {...line} />
      <path d="M-14-58C-6-48 8-48 17-57L13-45C6-40-4-40-10-46Z" fill={v("shirt")} stroke={v("line")} strokeWidth="2.4" />
      {fold("M5-42C7-20 7 4 6 24M-20 8C-16 12-10 12-6 9M14 8C17 11 21 11 24 9", v("coatDark"))}
      <path d="M-24-8C-10-3 12-3 25-8V0C12 5-10 5-24 0Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" />
      <rect x="2" y="-6" width="9" height="9" rx="1.5" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
      {fold("M-12-55C-17-40-16-22-12-8", v("packDark"), 5)}
    </>
  ),
  faceExtra: <g fill={v("skinExplorerShade")}><circle cx="-26" cy="-23" r="1.4" /><circle cx="-21" cy="-21" r="1.4" /><circle cx="22" cy="-21" r="1.4" /><circle cx="27" cy="-23" r="1.4" /></g>,
};

/** The Researcher: round glasses, high bun, ochre cardigan, always taking notes. */
export const researcher: Look = {
  skin: "skinResearcher", skinShade: "skinResearcherShade", sleeve: "cardigan", sleeveShade: "cardiganDark",
  legs: "dress", shoe: "band", shoeLight: "blush", lashes: true,
  hairBack: (
    <>
      <path d="M-22-88C-26-110-8-120 6-116C22-116 30-100 20-86Z" fill={v("hairResearcher")} {...line} />
      {fold("M-12-98C-8-108 6-110 13-102M-6-94C0-100 8-99 12-94", v("hairResearcherLight"))}
      <path d="M-43-10C-56-20-54-68-34-80C-12-94 24-92 40-76C56-62 56-18 45-9C40-6 33-12 33-20L-32-20C-32-10-38-7-43-10Z" fill={v("hairResearcher")} {...line} />
    </>
  ),
  hairFront: (
    <>
      <path d="M-43-26C-52-60-36-86 0-86C38-86 53-60 46-26C38-36 36-52 18-66C4-50-24-50-34-46C-38-40-41-34-43-26Z" fill={v("hairResearcher")} {...line} strokeWidth="2.6" />
      {fold("M17-67C10-73 0-77-10-77M-30-68C-22-75-14-77-10-77M26-74C35-68 39-60 41-52", v("hairResearcherLight"), 2.8)}
      <path d="M-14-86C-6-81 10-81 18-86" fill="none" stroke={v("scarf")} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  faceExtra: (
    <g fill="none" stroke={v("glasses")} strokeWidth="2.6">
      <circle cx="-15" cy="-28" r="12" fill={v("shine")} fillOpacity=".13" /><circle cx="15" cy="-28" r="12" fill={v("shine")} fillOpacity=".13" /><path d="M-3-30C-1-32 1-32 3-30M-27-30L-34-33M27-30L34-33" />
    </g>
  ),
  body: (
    <>
      <path d="M-22 14C-24-16-21-44-15-57C-6-63 10-63 18-56C24-42 26-14 24 15C9 20-9 20-22 14Z" fill={v("dress")} {...line} />
      {fold("M2-44C3-24 2-4 0 14M10-30C9-14 11 2 12 12", v("dressDark"))}
      <path d="M-26 22C-29-14-25-44-15-57C-12-60-9-61-6-61C-10-42-10-8-6 24C-13 25-20 25-26 22ZM27 22C30-14 25-42 18-56C16-58 14-60 12-60C17-40 18-8 15 24C19 24 24 24 27 22Z" fill={v("cardigan")} {...line} />
      {fold("M-22-4C-18-1-14-1-11-3M-21 4V14M-13 5V15M22 4V14", v("cardiganDark"))}
      <path d="M-9-59C-3-50 7-50 13-59L10-49C5-45-2-45-6-49Z" fill={v("shirt")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
  prop: (
    <>
      <path d="M-15-22L13-19L15 8L-13 5Z" fill={v("dressDark")} {...line} />
      <path d="M-11-19L10-17L12 4L-10 2Z" fill={v("page")} />
      {fold("M-7-13L6-12M-7-8L7-7M-6-3L3-2", v("pageShade"), 1.8)}
    </>
  ),
  propOver: <path d="M-5 9L10-15L14-13L0 11L-6 13Z" fill={v("gold")} stroke={v("line")} strokeWidth="2" strokeLinejoin="round" />,
};

/** The Builder: ochre bandana, short beard, leather apron, always halfway through something. */
export const builder: Look = {
  skin: "skinBuilder", skinShade: "skinBuilderShade", sleeve: "denim", sleeveShade: "denimDark",
  legs: "trousers", shoe: "boot", shoeLight: "bootLight",
  hairBack: (
    <>
      <path d="M-40-62C-58-72-70-62-66-50C-58-52-50-50-42-44ZM-44-50C-60-48-66-34-58-26C-54-34-48-38-40-40Z" fill={v("bandanaDark")} {...line} strokeWidth="2.4" />
      <path d="M-43-20C-54-52-40-86 2-87C42-86 56-54 47-20C42-12 34-12 32-18L-30-18C-32-10-39-12-43-20Z" fill={v("hairBuilder")} {...line} />
    </>
  ),
  hairFront: (
    <>
      <path d="M-42-34C-42-12-22 3 3 3C28 3 44-12 44-34C38-18 26-7 14-5C10-7-6-7-10-5C-24-7-36-18-42-34Z" fill={v("hairBuilder")} {...line} strokeWidth="2.4" />
      {fold("M-24-5C-16-1-8 0 2 0M12-1C20-2 27-5 32-10", v("hairBuilderLight"), 1.8)}
      <path d="M-45-46C-50-84-20-96 4-95C34-95 54-78 48-46C28-58-22-59-45-46Z" fill={v("bandana")} {...line} />
      {fold("M-40-53C-18-64 26-63 44-53M-30-78C-18-86-6-88 4-88", v("bandanaDark"), 2.6)}
      <g fill={v("page")}><circle cx="-26" cy="-68" r="2.6" /><circle cx="-6" cy="-74" r="2.6" /><circle cx="15" cy="-74" r="2.6" /><circle cx="34" cy="-66" r="2.6" /><circle cx="4" cy="-86" r="2.2" /></g>
    </>
  ),
  body: (
    <>
      <path d="M-22 6C-26-18-23-44-15-57C-6-63 10-63 18-56C26-42 26-16 23 7C8 12-9 12-22 6Z" fill={v("denim")} {...line} />
      <path d="M-11-59C-4-51 8-51 15-59L11-48C6-44-3-44-7-48Z" fill={v("denimDark")} stroke={v("line")} strokeWidth="2.2" />
      <path d="M-13-38C-2-34 8-34 19-38C25-20 26 6 25 22C10 27-8 27-20 22C-20 4-19-20-13-38Z" fill={v("apron")} {...line} />
      {fold("M-13-38L-13-57M19-38L15-57", v("apronDark"), 4)}
      <path d="M-9-8H15V8C7 11-2 11-9 8Z" fill={v("apronDark")} stroke={v("line")} strokeWidth="2.2" />
      {fold("M3-7V9M-14 16C-4 20 10 20 20 16", v("line"), 1.6)}
      <path d="M8-14L10-3L14-3L15-15Z" fill={v("gold")} stroke={v("line")} strokeWidth="1.8" />
    </>
  ),
  prop: (
    <g>
      <path d="M-24 0C-27-14-24-34-22-44H24C27-30 27-12 25 0C10 5-10 5-24 0Z" fill={v("wood")} {...line} />
      {fold("M-15-34C-17-22-16-10-14-2M2-36C1-22 2-10 4 0M16-34C18-22 17-10 16-3", v("woodDark"), 2)}
      <ellipse cx="1" cy="-44" rx="24" ry="7.5" fill={v("woodLight")} {...line} /><ellipse cx="1" cy="-44" rx="12" ry="3.4" fill="none" stroke={v("woodDark")} strokeWidth="1.8" />
      <path d="M-14-50C-14-66 14-66 16-50C10-46-8-46-14-50Z" fill={v("steel")} {...line} strokeWidth="2.6" /><circle cx="1" cy="-56" r="3.4" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
    </g>
  ),
  propOver: (
    <g>
      <path d="M-3 10L-3-34H4L4 10Z" fill={v("woodLight")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-14-48L16-48C20-44 20-36 16-32L-14-32C-17-37-17-43-14-48Z" fill={v("steel")} stroke={v("line")} strokeWidth="2.6" strokeLinejoin="round" />
    </g>
  ),
};

/** The Messenger: blue uniform, brass buttons, a long braid and one letter still to deliver. */
export const messenger: Look = {
  skin: "skinMessenger", skinShade: "skinMessengerShade", sleeve: "uniform", sleeveShade: "uniformDark",
  legs: "khaki", shoe: "packDark", shoeLight: "pack", lashes: true,
  hairBack: (
    <>
      <path d="M-43-22C-54-56-38-88 2-88C42-88 54-56 47-22C42-12 34-14 32-20L-30-20C-33-10-40-12-43-22Z" fill={v("hairMessenger")} {...line} />
      <path d="M-38-26C-52-20-54-8-46-2C-56 4-56 16-47 21C-54 28-50 40-41 44C-34 36-33 26-39 20C-31 14-32 4-39-1C-31-8-31-20-34-26Z" fill={v("hairMessenger")} {...line} strokeWidth="2.6" />
      <path d="M-49 38H-35V45H-49Z" fill={v("scarf")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
  hairFront: (
    <>
      <path d="M-43-28C-49-54-40-66-26-70C10-74 40-70 46-28C38-36 34-46 32-54C16-46-14-44-28-52C-34-46-39-38-43-28Z" fill={v("hairMessenger")} {...line} strokeWidth="2.6" />
      {fold("M-36-46C-32-52-26-56-20-58M38-44C36-50 33-55 29-58", v("hairMessengerLight"), 2.4)}
      <path d="M-42-62C-48-92-24-106 4-105C32-106 54-90 46-62C22-72-18-72-42-62Z" fill={v("uniform")} {...line} />
      <path d="M-43-64C-18-74 22-74 47-64L48-55C22-65-18-65-43-55Z" fill={v("uniformDark")} stroke={v("line")} strokeWidth="2.4" />
      <path d="M-20-61C4-67 38-66 60-52C52-46 40-50 22-54C6-57-8-57-20-61Z" fill={v("hairMessenger")} {...line} strokeWidth="2.6" />
      <path d="M4-92L7-85L14-84L9-79L10-72L4-76L-2-72L-1-79L-6-84L1-85Z" fill={v("gold")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  behind: (
    <g transform="translate(-24 -4)">
      <path d="M-18-16H18V14C6 18-8 18-18 14Z" fill={v("scarfDark")} {...line} />
      <path d="M-19-17H19V-2C8 6-8 6-19-2Z" fill={v("scarf")} {...line} />
      <path d="M-4-1H4V7H-4Z" fill={v("gold")} stroke={v("line")} strokeWidth="1.8" /><path d="M-9-26L8-28L10-17L-8-16Z" fill={v("page")} stroke={v("line")} strokeWidth="2" />
    </g>
  ),
  body: (
    <>
      <path d="M-23 18C-26-12-22-44-15-57C-6-63 10-63 18-56C25-42 27-10 26 19C10 24-9 24-23 18Z" fill={v("uniform")} {...line} />
      <path d="M-13-58C-5-49 8-49 16-58L12-45C6-40-4-40-9-46Z" fill={v("page")} stroke={v("line")} strokeWidth="2.2" />
      {fold("M4-42C6-20 6 4 5 21", v("uniformDark"))}
      <g fill={v("gold")} stroke={v("line")} strokeWidth="1.4"><circle cx="11" cy="-34" r="2.8" /><circle cx="12" cy="-19" r="2.8" /><circle cx="12" cy="-4" r="2.8" /></g>
      {fold("M18-55C8-36-8-16-24-6", v("scarfDark"), 5.5)}
    </>
  ),
  propOver: (
    <g>
      <path d="M-8-22L30-26L33-1L-5 4Z" fill={v("page")} stroke={v("line")} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M-8-22L14-8L30-26" fill="none" stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" /><circle cx="14" cy="-8" r="4.6" fill={v("scarf")} stroke={v("line")} strokeWidth="1.8" />
    </g>
  ),
};

/** Param in the workshop: goggles pushed up, and the notebook that goes everywhere. */
export const inventor: Look = {
  ...param, prop: researcher.prop, propOver: researcher.propOver,
  hairFront: (
    <>
      {param.hairFront}
      <path d="M-46-54C-24-70 26-72 49-56" fill="none" stroke={v("line")} strokeWidth="10" strokeLinecap="round" /><path d="M-46-54C-24-70 26-72 49-56" fill="none" stroke={v("packDark")} strokeWidth="5" strokeLinecap="round" />
      {[-15, 17].map((x) => <g key={x}><circle cx={x} cy="-67" r="15" fill={v("bronze")} {...line} /><circle cx={x} cy="-67" r="9.4" fill={v("steel")} stroke={v("line")} strokeWidth="2.4" /><path d={`M${x - 5} -69C${x - 4} -73 ${x} -74 ${x + 3} -73`} fill="none" stroke={v("shine")} strokeWidth="2.4" strokeLinecap="round" /></g>)}
    </>
  ),
};

/** Wren, who runs the archery at the castle fair: green cap, long feather, a quiver that is mostly full. */
export const archer: Look = {
  skin: "skinMessenger", skinShade: "skinMessengerShade", sleeve: "shirt", sleeveShade: "shirtShade",
  legs: "khaki", shoe: "boot", shoeLight: "bootLight",
  hairBack: <path d="M-42-52C-56-40-55-14-46-4C-42-9-38-11-33-11L31-11C37-11 41-9 45-4C55-14 57-40 45-52Z" fill={v("hairExplorer")} {...line} />,
  hairFront: (
    <>
      <path d="M-43-24C-50-50-40-66-24-70C8-76 40-70 46-26C39-34 36-42 35-51C24-44 14-46 5-54C-4-44-18-42-29-49C-34-43-39-35-43-24Z" fill={v("hairExplorer")} {...line} strokeWidth="2.6" />
      {fold("M-36-44C-33-52-27-57-20-59M39-42C37-50 33-56 28-59", v("hairExplorerLight"), 2.6)}
      <path d="M-47-58C-50-88-28-106 0-104C30-104 48-92 74-62C52-66 22-62 0-58C-18-54-34-54-47-58Z" fill={v("coat")} {...line} />
      <path d="M-49-54C-34-48-14-50 2-55C26-62 52-66 78-60C60-50 34-49 8-46C-14-42-36-42-49-54Z" fill={v("coatDark")} {...line} strokeWidth="2.6" />
      {fold("M-34-80C-28-92-14-97-2-96", v("bladeLight"), 3)}
      <path d="M-26-66C-46-84-66-88-86-84C-78-78-82-74-88-70C-68-58-46-58-26-66Z" fill={v("scarf")} {...line} strokeWidth="2.6" />{fold("M-32-67C-48-74-62-77-76-77", v("scarfDark"), 2)}
    </>
  ),
  behind: (
    <g transform="translate(-20 -34) rotate(-24)">
      {[-7, 0, 7].map((x) => <g key={x}><path d={`M${x} 0V-42`} {...line} strokeWidth="5" /><path d={`M${x} 0V-42`} stroke={v("woodLight")} strokeWidth="2" /><path d={`M${x}-30L${x - 5}-36V-48L${x}-43L${x + 5}-48V-36Z`} fill={v(x ? "scarf" : "gold")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" /></g>)}
      <path d="M-13-26H13L10 34C4 38-4 38-10 34Z" fill={v("pack")} {...line} /><path d="M-13-26H13V-16H-13ZM-11 18H11V25H-11Z" fill={v("packDark")} stroke={v("line")} strokeWidth="2" />
    </g>
  ),
  body: (
    <>
      <path d="M-24 22C-27-10-23-44-15-57C-6-63 10-63 18-56C25-42 27-8 27 21L18 14L10 24L1 15L-7 24L-15 15Z" fill={v("coat")} {...line} />
      <path d="M-9-59C-3-46 8-46 14-59L8-34L1-28L-4-36Z" fill={v("shirt")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
      {fold("M-5-44L6-40M-3-37L5-34", v("packDark"), 2)}{fold("M14-26C17-12 17 0 16 8M-15-22C-18-10-18 0-17 8", v("coatDark"))}
      {fold("M17-55C6-38-10-20-22-10", v("packDark"), 6)}
      <path d="M-25-8C-10-2 12-2 26-8V0C12 6-10 6-25 0Z" fill={v("band")} stroke={v("line")} strokeWidth="2.4" /><rect x="-4" y="-6" width="10" height="10" rx="2" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
    </>
  ),
};

/** The Librarian: snow-white bun with a quill through it, half-moon glasses, a long blue robe and all the keys. */
export const librarian: Look = {
  skin: "skinKeeper", skinShade: "skinKeeperShade", sleeve: "uniform", sleeveShade: "uniformDark",
  legs: "uniformDark", shoe: "band", shoeLight: "blush", lashes: true,
  hairBack: (
    <>
      <path d="M46-122C62-134 76-130 80-122C70-118 62-112 52-102L6-84L2-90Z" fill={v("page")} {...line} strokeWidth="2.4" />{fold("M8-88L70-122", v("pageShade"), 2)}
      <path d="M-30-84C-36-112-14-124 4-120C26-122 38-104 28-82Z" fill={v("hairKeeper")} {...line} />{fold("M-18-98C-12-110 8-112 18-102M-12-92C-4-100 8-100 15-94", v("hairKeeperLight"))}
      <path d="M-44-14C-56-24-54-66-36-78C-12-92 24-90 40-74C56-60 56-22 46-13C41-9 34-14 34-22L-33-22C-33-12-39-10-44-14Z" fill={v("hairKeeper")} {...line} />
    </>
  ),
  hairFront: (
    <>
      <path d="M-43-24C-52-60-36-86 0-86C38-86 54-60 46-24C40-34 38-44 34-52C24-50 10-56 2-68C-6-54-22-48-34-50C-38-42-41-34-43-24Z" fill={v("hairKeeper")} {...line} strokeWidth="2.6" />
      {fold("M2-68C-2-76-8-80-16-80M2-68C6-76 14-80 22-78M-32-62C-27-70-20-75-13-76M36-60C33-68 28-73 21-75", v("hairKeeperLight"), 2.8)}
    </>
  ),
  faceExtra: (
    <>
      <g fill="none" stroke={v("gold")} strokeWidth="2.6" strokeLinecap="round"><path d="M-27-23A12 11 0 0 0-4-23ZM5-23A12 11 0 0 0 28-23Z" fill={v("shine")} fillOpacity=".22" /><path d="M-4-22C-1-24 2-24 5-22M-27-23L-36-28M28-23L36-28" /></g>
      <path d="M-33-14C-31-11-28-10-25-10M33-14C31-11 29-10 26-10" fill="none" stroke={v("skinKeeperShade")} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  body: (
    <>
      <path d="M-24 22C-26-14-22-44-15-57C-6-63 10-63 18-56C25-42 28-12 27 22C32 40 34 54 35 66C14 73-14 73-33 66C-31 50-28 36-24 22Z" fill={v("uniform")} {...line} />
      {fold("M-14 26C-17 42-19 54-19 66M8 24C10 42 11 54 11 68M20 26C23 40 25 52 25 64", v("uniformDark"))}
      <path d="M-33 59C-14 66 14 66 35 59L35 66C14 73-14 73-33 66Z" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
      <path d="M-27-6C-32-32-24-52-13-60C-4-54 8-54 16-59C28-50 34-30 30-6C22-14 16-26 3-34C-8-26-18-16-27-6Z" fill={v("cape")} {...line} />
      {fold("M-22-18C-18-30-12-40-4-46M25-18C22-30 16-40 9-46", v("capeDark"))}
      <circle cx="3" cy="-36" r="5" fill={v("gold")} stroke={v("line")} strokeWidth="2.2" />
      <path d="M-24 12C-10 18 14 18 27 12" fill="none" stroke={v("line")} strokeWidth="6" /><path d="M-24 12C-10 18 14 18 27 12" fill="none" stroke={v("bronze")} strokeWidth="2.6" />
      <g fill="none" stroke={v("line")} strokeWidth="5"><circle cx="-13" cy="22" r="5" /><path d="M-15 27L-18 40M-11 27L-8 38" /></g><g fill="none" stroke={v("gold")} strokeWidth="2.4"><circle cx="-13" cy="22" r="5" /><path d="M-15 27L-18 40M-11 27L-8 38" /></g>
    </>
  ),
  prop: param.prop,
};

/** The Researcher at the Nexus: a pale lab coat over the usual dress, and a pencil that is never where it was left. */
export const experimenter: Look = {
  ...researcher, sleeve: "shirt", sleeveShade: "shirtShade",
  body: (
    <>
      <path d="M-22 14C-24-16-21-44-15-57C-6-63 10-63 18-56C24-42 26-14 24 15C9 20-9 20-22 14Z" fill={v("dress")} {...line} />
      <path d="M-29 34C-31-10-26-42-15-57C-12-60-9-61-6-61C-9-42-10-8-5 37C-13 39-22 38-29 34ZM30 34C33-10 27-42 18-56C16-58 14-60 12-60C16-40 18-6 14 37C20 38 26 37 30 34Z" fill={v("shirt")} {...line} />
      <path d="M-15-57L-20-42L-10-36L-7-52ZM17-56L23-42L14-36L11-52Z" fill={v("page")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" />
      {fold("M-24 6H-12V18M19 6H28", v("shirtShade"))}<path d="M20-24H28V-12H20Z" fill={v("page")} stroke={v("line")} strokeWidth="1.8" /><path d="M22-25V-31M26-25V-29" stroke={v("scarf")} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-9-59C-3-50 7-50 13-59L10-49C5-45-2-45-6-49Z" fill={v("cardigan")} stroke={v("line")} strokeWidth="2.2" />
    </>
  ),
};

/** The Storyteller: silver hair, a long beard, a mossy hooded cloak and a very large book. */
export const storyteller: Look = {
  skin: "skinKeeper", skinShade: "skinKeeperShade", sleeve: "coat", sleeveShade: "coatDark",
  legs: "packDark", shoe: "boot", shoeLight: "bootLight",
  hairBack: (
    <>
      <path d="M-52-6C-68-40-58-92-22-108C10-122 52-104 58-66C64-38 60-16 50-4C34-14-36-14-52-6Z" fill={v("coatDark")} {...line} />
      <path d="M-44-20C-54-50-44-84-14-92C20-100 48-80 48-50C50-34 48-24 44-18Z" fill={v("page")} {...line} strokeWidth="2.6" />
    </>
  ),
  hairFront: (
    <>
      <path d="M-45-34C-50-62-32-90 2-90C36-90 54-62 47-34C42-44 38-54 32-62C16-54-8-56-24-66C-34-58-40-46-45-34Z" fill={v("page")} {...line} strokeWidth="2.6" />
      <path d="M-50-20C-64-62-40-108 0-110C42-110 66-66 53-20C52-60 34-90 2-91C-32-90-48-58-50-20Z" fill={v("coat")} {...line} />
      {fold("M-24-66C-14-72-6-76 4-78M32-62C28-70 22-75 14-78", v("pageShade"), 2.4)}{fold("M-40-78C-28-98-8-104 8-102", v("coatDark"), 2.6)}
    </>
  ),
  faceExtra: (
    <>
      <path d="M-33-19C-31-1-20 28 1 36C22 28 34 0 36-19C28-9 20-14 12-11C6-15-4-15-10-11C-18-14-26-9-33-19Z" fill={v("page")} {...line} strokeWidth="2.6" />
      <path d="M-14-13C-8-19-1-17 1-13C4-17 11-19 17-13C10-7 5-8 1-11C-3-8-8-7-14-13Z" fill={v("page")} {...line} strokeWidth="2" />
      {fold("M-16 0C-12 10-8 18-2 26M19 0C15 10 10 18 5 26M1-4V22", v("pageShade"), 2)}
    </>
  ),
  body: (
    <>
      <path d="M-23 8C-27-18-24-44-15-57C-6-63 10-63 18-56C27-42 28-16 25 8C10 14-9 14-23 8Z" fill={v("coat")} {...line} />
      {fold("M-13-46C-18-28-17-10-15 4M16-46C21-28 20-10 18 4", v("coatDark"), 2.8)}<path d="M-24-12H26" {...line} strokeWidth="8" /><path d="M-24-12H26" stroke={v("pack")} strokeWidth="4.4" /><rect x="-5" y="-17" width="11" height="10" rx="2" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
    </>
  ),
  prop: param.prop,
};
