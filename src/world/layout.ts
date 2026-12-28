/**
 * Scene geometry in world units: the scene is always 900 units tall, x is
 * measured from the middle. Must match LAYOUT in scripts/world/paint.js.
 */
export type Composition = "wide" | "tall";

export const BRIDGE = {
  wide: { x: -60, y: 676, s: 0.92 },
  tall: { x: 24, y: 652, s: 0.74 },
} as const;

const SPAN = 330;
const PATH: Record<Composition, [number, number][]> = {
  wide: [[-430, 722], [-300, 692], [-212, 676], [92, 676], [120, 671]],
  tall: [[-250, 696], [-170, 668], [-98, 652], [146, 652], [160, 646]],
};

export const ROUTE = {
  wide: { from: -400, middle: -60, to: 112, scale: 0.45 },
  tall: { from: -165, middle: 24, to: 150, scale: 0.4 },
} as const;

/** Height of the ground, or the bridge deck, under a walker. */
export function groundAt(x: number, view: Composition): number {
  const bridge = BRIDGE[view];
  const u = (x - bridge.x) / (SPAN * bridge.s) + 0.5;
  if (u > 0 && u < 1) return bridge.y - Math.sin(Math.PI * u) * 40 * bridge.s;
  const path = PATH[view];
  const i = Math.max(0, Math.min(path.length - 2, path.findIndex(([px]) => px > x) - 1));
  const [x0, y0] = path[i];
  const [x1, y1] = path[i + 1];
  return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
}
