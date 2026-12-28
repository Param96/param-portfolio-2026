import type { ConceptId } from "@/content/workshop";

/**
 * The network over the pool, shared by the drawing (props.tsx) and the 3D scene (Depths.tsx) so that one can stand in
 * for the other. It is a picture of an idea and shows no real model. Units are the drawing's own; y goes up as it shrinks.
 */
export type Node = readonly [x: number, y: number, z: number, r: number];

/** The eight lights that can be touched: two rows, each from left to right. */
export const HUBS: Record<ConceptId, Node> = {
  language: [-146, -166, -26, 13], reasoning: [-34, -184, 24, 13], vision: [72, -176, -20, 13], memory: [170, -160, 24, 13],
  learning: [-178, -62, 20, 14], intelligence: [-62, -72, 44, 15], data: [54, -66, 34, 14], automation: [166, -60, 16, 14],
};
const LESSER: readonly Node[] = [[-206, -118, -30, 7], [-108, -118, 36, 8], [-4, -126, -36, 8], [104, -118, 38, 8], [208, -112, -28, 7], [-122, -30, -24, 7], [-2, -30, 14, 7], [112, -28, -22, 7], [20, -214, 0, 6]];
export const ORDER = Object.keys(HUBS) as ConceptId[];
export const NODES: readonly Node[] = [...Object.values(HUBS), ...LESSER];
export const LINKS: readonly (readonly [number, number])[] = [
  [0, 8], [8, 4], [0, 9], [9, 4], [0, 1], [9, 5], [1, 9], [1, 10], [10, 5], [10, 6], [2, 10], [1, 16], [16, 2], [2, 11], [11, 6], [2, 3], [3, 11], [3, 12], [12, 7], [11, 7], [4, 13], [13, 5], [5, 14], [14, 6], [6, 15], [15, 7],
];
const HUES = ["#8ff5e6", "#c9b6ff", "#ffcf8a"] as const;
/** The ones that can be opened are amber, so they can be told from the rest. */
export const hue = (i: number) => (i < ORDER.length ? HUES[2] : HUES[i % 3 === 1 ? 1 : 0]);

/** Half the width and height of the water in its own drawing. The same shape tells how steeply the scene looks down. */
export const WATER = [326, 88] as const;
export const PITCH = Math.asin(WATER[1] / WATER[0]);
/** Where the network floats over the water: how high above its middle, and at what size, in the pool's units. */
export const FLOAT = { wide: { lift: 52, size: 1.14 }, tall: { lift: 329, size: 1.308 } } as const;

/** The five that join up when they are touched in this order. Any other light starts it again. */
export const PATH: readonly ConceptId[] = ["data", "learning", "memory", "reasoning", "intelligence"];
export const trace = (lit: readonly ConceptId[], next: ConceptId): ConceptId[] => (next === PATH[lit.length] ? [...lit, next] : next === PATH[0] ? [next] : []);
/** The part of the pool's drawing that the 3D canvas covers: left, top, width, height. */
export const FRAME = { wide: [-350, -330, 700, 430], tall: [-350, -660, 700, 760] } as const;
