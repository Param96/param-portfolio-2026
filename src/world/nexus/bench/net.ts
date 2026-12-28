import type { Point } from "../learner";

/** A small feed-forward network: tanh inside, a sigmoid at the end, trained by gradient descent on cross-entropy. */
export interface Net {
  /** w[layer][to][from] */
  w: number[][][];
  b: number[][];
  /** Connections the visitor has cut. They stay at zero. */
  cut: boolean[][][];
}
export const LIMITS = { layers: 3, neurons: 6 } as const;

/** The same start every time, so that two visitors who do the same thing see the same thing. */
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
export function make(hidden: readonly number[], seed = 11): Net {
  const random = seeded(seed), sizes = [2, ...hidden, 1];
  const each = <T,>(value: (fan: number) => T) => sizes.slice(1).map((to, l) => Array.from({ length: to }, () => Array.from({ length: sizes[l] }, () => value(Math.sqrt(6 / (sizes[l] + to))))));
  return { w: each((reach) => (random() * 2 - 1) * reach), b: sizes.slice(1).map((to) => Array<number>(to).fill(0)), cut: each(() => false) };
}
const sigmoid = (z: number) => 1 / (1 + Math.exp(-Math.max(-60, Math.min(60, z))));

/** What every neuron says about one point, layer by layer. The last is the answer: how sure it is of a firefly. */
export function flow({ w, b }: Net, x: number, y: number): number[][] {
  const said = [[x, y]];
  w.forEach((layer, l) => said.push(layer.map((row, to) => {
    const z = row.reduce((sum, weight, from) => sum + weight * said[l][from], b[l][to]);
    return l === w.length - 1 ? sigmoid(z) : Math.tanh(z);
  })));
  return said;
}
export const answer = (net: Net, x: number, y: number) => flow(net, x, y).at(-1)![0];
export const right = (net: Net, points: readonly Point[]) => points.filter(({ x, y, kind }) => Number(answer(net, x, y) >= 0.5) === kind).length;
export const loss = (net: Net, points: readonly Point[]) => points.reduce((sum, { x, y, kind }) => { const p = Math.min(1 - 1e-9, Math.max(1e-9, answer(net, x, y))); return sum - Math.log(kind ? p : 1 - p); }, 0) / (points.length || 1);

/** One pass over every point: guess, measure the mistake, send it back through the layers, nudge every weight. */
export function learn(net: Net, points: readonly Point[], rate: number): Net {
  if (!points.length) return net;
  const { w, b, cut } = net, dw = w.map((layer) => layer.map((row) => row.map(() => 0))), db = b.map((row) => row.map(() => 0));
  for (const { x, y, kind } of points) {
    const said = flow(net, x, y);
    let blame = [said.at(-1)![0] - kind];
    for (let l = w.length - 1; l >= 0; l--) {
      blame.forEach((fault, to) => { db[l][to] += fault; said[l].forEach((value, from) => { dw[l][to][from] += fault * value; }); });
      const here = blame, layer = w[l];
      blame = said[l].map((value, from) => layer.reduce((sum, row, to) => sum + row[from] * here[to], 0) * (l ? 1 - value * value : 1));
    }
  }
  const by = rate / points.length;
  return { cut, b: b.map((row, l) => row.map((value, to) => value - by * db[l][to])), w: w.map((layer, l) => layer.map((row, to) => row.map((value, from) => (cut[l][to][from] ? 0 : value - by * dw[l][to][from])))) };
}

/** Which connection: layer, to, from. */
export type Wire = readonly [number, number, number];
const change = <T,>(all: T[][][], [l, to, from]: Wire, value: T) => all.map((layer, i) => (i !== l ? layer : layer.map((row, j) => (j !== to ? row : row.map((old, k) => (k !== from ? old : value))))));
export const setWire = (net: Net, wire: Wire, weight: number): Net => ({ ...net, w: change(net.w, wire, weight), cut: change(net.cut, wire, false) });
export const cutWire = (net: Net, wire: Wire): Net => ({ ...net, w: change(net.w, wire, 0), cut: change(net.cut, wire, true) });

/** Four corners, made up for the page: opposite ones match, so no single line can part them. */
export const CORNERS: Point[] = Array.from({ length: 28 }, (_, i) => { const q = i % 4, a = i * 2.4, r = 0.05 + ((i * 5) % 7) * 0.035, sx = q % 3 ? -1 : 1, sy = q < 2 ? 1 : -1; return { x: sx * 0.5 + Math.cos(a) * r, y: sy * 0.5 + Math.sin(a) * r, kind: (sx * sy > 0 ? 1 : 0) as 0 | 1 }; });
