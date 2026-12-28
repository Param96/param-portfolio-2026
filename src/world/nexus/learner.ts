/** A practice point for the network playground: a moth (0) or a firefly (1). */
export interface Point { x: number; y: number; kind: 0 | 1 }

/** Practice points, made up for the page. They run from -1 to 1 each way. */
export const SETS: { id: string; name: string; points: Point[] }[] = [
  { id: "groups", name: "Two groups", points: Array.from({ length: 24 }, (_, i) => { const a = i * 2.4, r = 0.1 + ((i * 7) % 12) * 0.031, kind = (i % 2) as 0 | 1; return { x: (kind ? 0.42 : -0.42) + Math.cos(a) * r, y: (kind ? 0.32 : -0.3) + Math.sin(a) * r, kind }; }) },
  { id: "ring", name: "A ring", points: Array.from({ length: 26 }, (_, i) => { const kind = (i % 2) as 0 | 1, a = i * 2.4, r = kind ? 0.76 : 0.08 + (i % 5) * 0.05; return { x: Math.cos(a) * r, y: Math.sin(a) * r, kind }; }) },
];
