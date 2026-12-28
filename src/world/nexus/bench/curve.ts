/** Fitting curves to a few noisy points, to see a model learn too little, enough, and too much. */
export interface Dot { x: number; y: number }
export const TOP = 11, COUNT = 14;
const truth = (x: number) => Math.sin(x * Math.PI) * 0.62;
export { truth };
const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

/** Points to learn from, and others kept back to check with. Both have the same pattern under different noise. */
export function sample(seed: number): { train: Dot[]; held: Dot[] } {
  const random = seeded(seed * 7919 + 17), noise = () => (random() + random() + random() - 1.5) * 0.3;
  const dots = (shift: number) => Array.from({ length: COUNT }, (_, i) => { const x = -0.96 + ((i + shift) / COUNT) * 1.92; return { x, y: truth(x) + noise() }; });
  return { train: dots(0.3), held: dots(0.72) };
}
/** Chebyshev polynomials: the same curves as powers of x, without the rounding trouble. */
const row = (x: number, degree: number) => { const t = [1, x]; for (let n = 2; n <= degree; n++) t.push(2 * x * t[n - 1] - t[n - 2]); return t.slice(0, degree + 1); };

export type Curve = readonly number[];
/** Least squares, by making the columns square to each other one at a time (twice, for accuracy). */
export function fit(dots: readonly Dot[], degree: number): Curve { return line(dots, degree, 0); }
/** The same, with ridge regularisation: a made-up point for every number in the curve, saying it would rather be nought. */
export function line(dots: readonly Dot[], degree: number, ridge: number): Curve {
  const n = degree + 1, pull = Math.sqrt(ridge * dots.length);
  const rows = dots.map(({ x }) => row(x, degree)), heights = dots.map(({ y }) => y);
  if (pull) for (let j = 1; j < n; j++) { rows.push(Array.from({ length: n }, (_, k) => (k === j ? pull : 0))); heights.push(0); }
  const dot = (a: number[], b: number[]) => a.reduce((sum, value, i) => sum + value * b[i], 0);
  const Q: number[][] = [], R = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let j = 0; j < n; j++) {
    let column = rows.map((r) => r[j]);
    for (let pass = 0; pass < 2; pass++) Q.forEach((q, i) => { const part = dot(q, column); R[i][j] += part; column = column.map((value, k) => value - part * q[k]); });
    R[j][j] = Math.sqrt(dot(column, column)) || 1e-12;
    Q.push(column.map((value) => value / R[j][j]));
  }
  const goal = Q.map((q) => dot(q, heights)), curve = Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) curve[i] = (goal[i] - curve.reduce((sum, value, k) => (k > i ? sum + R[i][k] * value : sum), 0)) / R[i][i];
  return curve;
}
export const height = (curve: Curve, x: number) => { const t = row(x, Math.max(1, curve.length - 1)); return curve.reduce((sum, value, i) => sum + value * t[i], 0); };
/** Typical distance from the points (root mean squared error). */
export const miss = (curve: Curve, dots: readonly Dot[]) => Math.sqrt(dots.reduce((sum, { x, y }) => sum + (height(curve, x) - y) ** 2, 0) / dots.length);

/** Handfuls of points that show all three stages clearly. */
export const HANDFULS = [1, 3, 4, 6, 2] as const;

export interface Trial { degree: number; curve: Curve; train: number; held: number }
export const trials = (seed: number): Trial[] => { const { train, held } = sample(seed); return Array.from({ length: TOP }, (_, i) => { const curve = fit(train, i + 1); return { degree: i + 1, curve, train: miss(curve, train), held: miss(curve, held) }; }); };
export const best = (all: readonly Trial[]) => all.reduce((a, b) => (b.held < a.held ? b : a));
/** Judged by the points kept back, and never by the ones it learned from. */
export function verdict(all: readonly Trial[], degree: number): "Underfitting" | "Good generalisation" | "Overfitting" {
  const winner = best(all), here = all[degree - 1];
  return here.held <= winner.held * 1.35 ? "Good generalisation" : degree < winner.degree ? "Underfitting" : "Overfitting";
}
