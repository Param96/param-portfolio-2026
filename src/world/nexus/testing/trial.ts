import { height, line, miss, truth, type Curve, type Dot } from "../bench/curve";

/** One set-up on a testing station. */
export interface Setup {
  /** The highest power of x the curve may use. */
  complexity: number;
  /** The usual size of the random error on each point. The pattern itself is 0.62 tall. */
  noise: number;
  size: number;
  /** Which of RIDGES. */
  hold: number;
}
export const RANGE = { complexity: [1, 12], noise: [0, 0.5], size: [8, 60], hold: [0, 5] } as const;
export const RIDGES = [{ name: "None", by: 0 }, { name: "Faint", by: 0.0003 }, { name: "Light", by: 0.003 }, { name: "Medium", by: 0.03 }, { name: "Strong", by: 0.3 }, { name: "Very strong", by: 3 }] as const;
const HELD = 60;

const seeded = (seed: number) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
/** Three uniform numbers added up: near enough to a bell curve, with a spread of 1. */
const bell = (random: () => number) => (random() + random() + random() - 1.5) * 2;

/**
 * Made-up points. Turning the noise up stretches the same errors, and asking for more points keeps the ones already there,
 * so whatever changes in the result was changed by the visitor and not by luck.
 */
export function points({ noise, size }: Pick<Setup, "noise" | "size">, seed: number): { train: Dot[]; held: Dot[] } {
  const mine = seeded(seed * 7919 + 17), other = seeded(seed * 104729 + 91);
  const dot = (x: number, random: () => number): Dot => ({ x, y: truth(x) + bell(random) * noise });
  return {
    train: Array.from({ length: size }, (_, i) => dot((((0.5 + i * 0.6180339887) % 1) * 2 - 1) * 0.98, mine)),
    held: Array.from({ length: HELD }, (_, i) => dot(-0.95 + (i * 1.9) / (HELD - 1), other)),
  };
}

export type Verdict = "Underfitting" | "Good generalisation" | "Overfitting";
export interface Result {
  setup: Setup;
  curve: Curve;
  train: number;
  held: number;
  /** What the true pattern itself would miss by. No model can be expected to beat it. */
  floor: number;
  verdict: Verdict;
  /** Both errors at every complexity, with everything else as it is. */
  sweep: readonly { train: number; held: number }[];
}
/** Judged on points it never saw. If those go badly: was it already wrong about the ones it did see? */
export function judge(train: number, held: number, floor: number): Verdict {
  if (held <= floor * 1.2 + 0.045) return "Good generalisation";
  return held - train > train - floor ? "Overfitting" : "Underfitting";
}
export function test(setup: Setup, seed: number): Result {
  const { train, held } = points(setup, seed), ridge = RIDGES[setup.hold].by;
  const tries = Array.from({ length: RANGE.complexity[1] }, (_, i) => { const curve = line(train, i + 1, ridge); return { curve, train: miss(curve, train), held: miss(curve, held) }; });
  const here = tries[setup.complexity - 1], floor = Math.sqrt(held.reduce((sum, { x, y }) => sum + (truth(x) - y) ** 2, 0) / held.length);
  return { setup, curve: here.curve, train: here.train, held: here.held, floor, verdict: judge(here.train, here.held, floor), sweep: tries.map(({ train, held }) => ({ train, held })) };
}
export { height };

/** Handfuls of points that show the usual story clearly. Others exist, and small sets are sometimes lucky. */
export const HANDFULS = [2, 5, 6, 7, 8] as const;

export const NAMES: Record<keyof Setup, string> = { complexity: "Model complexity", noise: "Dataset noise", size: "Training points", hold: "Regularisation" };
export const said = (key: keyof Setup, value: number) => (key === "hold" ? RIDGES[value].name : key === "noise" ? value.toFixed(2) : key === "complexity" ? (value === 1 ? "Straight line" : `Degree ${value}`) : String(value));

const START: Setup = { complexity: 4, noise: 0.15, size: 16, hold: 0 };
/** Pairs worth comparing. Each changes one thing only. */
export const PAIRS = [
  { name: "Simple or complex", a: { ...START, complexity: 1 }, b: { ...START, complexity: 12 } },
  { name: "Few points or many", a: { ...START, complexity: 10, size: 12 }, b: { ...START, complexity: 10, size: 60 } },
  { name: "Clean or noisy", a: { ...START, complexity: 9, noise: 0.02 }, b: { ...START, complexity: 9, noise: 0.35 } },
  { name: "Free or held back", a: { ...START, complexity: 12 }, b: { ...START, complexity: 12, hold: 2 } },
] as const satisfies readonly { name: string; a: Setup; b: Setup }[];

const two = (value: number) => value.toFixed(2);
/** What the two results say about each other. Every number in it was just worked out. */
export function compare(a: Result, b: Result): string[] {
  const changed = (Object.keys(NAMES) as (keyof Setup)[]).filter((key) => a.setup[key] !== b.setup[key]);
  if (!changed.length) return ["Both stations have the same settings, so they agree exactly. Change one thing on one of them."];
  const lines = changed.length === 1
    ? [`Only one thing differs: ${NAMES[changed[0]].toLowerCase()}. So the difference between the results comes from that.`]
    : [`${changed.length} settings differ, so you cannot tell which of them made the difference. A fair test changes one at a time.`];
  if (Math.abs(a.held - b.held) < 0.02) return [...lines, `On new points they do about as well as each other: ${two(a.held)} and ${two(b.held)}.`];
  const [good, bad, names] = a.held < b.held ? [a, b, ["A", "B"]] : [b, a, ["B", "A"]];
  lines.push(`${names[0]} does better on points it has never seen: it misses by ${two(good.held)}, and ${names[1]} by ${two(bad.held)}.`);
  if (bad.train < good.train - 0.01) lines.push(`Yet ${names[1]} looked better on its own training points: ${two(bad.train)} against ${two(good.train)}. That is why models are judged on points kept back.`);
  if (a.setup.noise !== b.setup.noise) lines.push("Noisier points are harder for any model, even a perfect one.");
  return lines;
}
