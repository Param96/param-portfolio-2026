import { mix, tone, WORLD_TIMES } from "./palette";

/** Local colours of everything that moves. Lit per time of day by `tone`. */
const LOCAL = {
  line: "#211a1c",
  skinParam: "#d9a077", skinParamShade: "#b97b56",
  skinExplorer: "#f0c39c", skinExplorerShade: "#d2986f",
  skinResearcher: "#a86d49", skinResearcherShade: "#86512f",
  blush: "#d9614f", eye: "#241718", shine: "#fff8ee", mouth: "#7a2a2c",
  hairParam: "#2a2125", hairParamLight: "#5a464b",
  hairExplorer: "#a4512c", hairExplorerLight: "#d88448",
  hairResearcher: "#3b2621", hairResearcherLight: "#74493a",
  shirt: "#efe6d6", shirtShade: "#cdbfa9", vest: "#4a4a58", vestLight: "#686877",
  trousers: "#3d4358", boot: "#6d4630", bootLight: "#9a6a47",
  scarf: "#c8372f", scarfDark: "#93231f",
  coat: "#5f7f45", coatDark: "#456031", khaki: "#b59764", hat: "#c79a55", hatDark: "#94692f", band: "#7c3b2c",
  pack: "#a5673a", packDark: "#77451f", roll: "#d8c08c",
  cardigan: "#dd9f3c", cardiganDark: "#b27622", dress: "#2f7370", dressDark: "#215452", glasses: "#4a2b22",
  skinBuilder: "#c68a5c", skinBuilderShade: "#a06a40", hairBuilder: "#2b2326", hairBuilderLight: "#5b4a4a",
  bandana: "#e0a32e", bandanaDark: "#b17c1a", denim: "#4f7196", denimDark: "#38557a", apron: "#8a5a36", apronDark: "#653f25",
  skinMessenger: "#e6b48d", skinMessengerShade: "#c48a63", hairMessenger: "#262a3a", hairMessengerLight: "#4c5470",
  uniform: "#31568c", uniformDark: "#223e69", steel: "#9aa1ab",
  blade: "#5f9440", bladeLight: "#8fc255",
  track: "#d3b27c", trackLight: "#e6cb98", trackDark: "#8b7046",
  book: "#8b2f39", bookDark: "#5f1c27", gold: "#e8b850", page: "#fbf1da", pageShade: "#dcc9a0",
  dog: "#e6b06a", dogLight: "#f7d7a0", dogDark: "#bd7f3f", nose: "#33221f", tongue: "#ec8088",
  bird: "#4f86c6", birdLight: "#f4e3c4", birdDark: "#33609a", beak: "#eaa23b",
  owl: "#9b7550", owlLight: "#e2c49a", owlDark: "#6e4e33",
  rabbit: "#c9ad8c", rabbitLight: "#f3e5d0", rabbitDark: "#9a7c5d",
  wingA: "#f08a4b", wingB: "#7f9fe8", wingC: "#f6d35c",
  wood: "#a06c43", woodLight: "#cf9a65", woodDark: "#6d4529", iron: "#3f3a3d",
  plate: "#b4bec9", plateLight: "#e6ebf0", plateDark: "#7d8896", bronze: "#c08a4a", bronzeDark: "#8a5a2c",
  skinKeeper: "#e2ac82", skinKeeperShade: "#c08860", hairKeeper: "#d9d3c9", hairKeeperLight: "#f7f3ea", cape: "#7a2f4c", capeDark: "#57203a",
  skinGuard: "#8a5638", skinGuardShade: "#6b3f27", hairGuard: "#2a1f22",
  deer: "#c08a55", deerLight: "#f0d9b4", deerDark: "#8a5a34", fox: "#dc763a", foxDark: "#a94f24", squirrel: "#a9603a", squirrelDark: "#7d4327",
  spines: "#7a5f4a", spinesDark: "#54402f", snout: "#dfc39e", drake: "#3f7a55", duck: "#efe6d6", duckDark: "#a08a6c", cat: "#6f6877", catLight: "#a9a2b0", catDark: "#4d4756",
  sail: "#efe2c6", petal: "#ffc3d0", petalDark: "#f08fa8", fish: "#ee8b4a",
} as const;

export type Colour = keyof typeof LOCAL;

export const v = (name: Colour) => `var(--w-${name})`;

/** Faces must stay readable after dark, so living things keep some of their own colour. */
const OWN_LIGHT = { dawn: 0, day: 0, dusk: 0.12, night: 0.24 };

export const worldColourCss = WORLD_TIMES.map((time) => {
  const vars = Object.entries(LOCAL).map(([name, hex]) => `--w-${name}:${name === "line" ? tone(hex, time) : mix(tone(hex, time), hex, OWN_LIGHT[time])}`);
  const selector = time === "day" ? `.world,[data-theme="day"] .world` : `[data-theme="${time}"] .world`;
  return `${selector}{${vars.join(";")}}`;
}).join("\n");
