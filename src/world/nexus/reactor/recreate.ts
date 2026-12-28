/**
 * The experiment behind the perfect score, small enough to run in a browser. Records are made up the way the original
 * training script made them (14 columns, five rules), and a decision tree is really trained on them. The original used
 * XGBoost and another random number generator, so these scores are this machine's own.
 */
export const LABELS = ["Valid", "Partial match", "Outdated", "Invalid", "Broken link"] as const;
/** In the order they are tried. The first that fits gives the label. */
export const RULES = [
  { when: "the link is broken", gives: 4 }, { when: "the course name is a poor match (under 0.3)", gives: 3 },
  { when: "the fee is off by more than 500, or the length by more than 6", gives: 2 }, { when: "the name is a close match (over 0.8) and the subject agrees", gives: 0 }, { when: "none of these", gives: 1 },
] as const;

export const CONTROLS = [
  { id: "rows", name: "Records", hint: "How many to make up", min: 100, max: 2000, step: 100 },
  { id: "scrambled", name: "Scrambled labels", hint: "Labels swapped for a random one", min: 0, max: 50, step: 5 },
  { id: "depth", name: "Tree depth", hint: "How many questions it may ask in a row", min: 1, max: 8, step: 1 },
  { id: "held", name: "Kept back", hint: "Records it is tested on", min: 10, max: 50, step: 5 },
] as const;
export type Control = (typeof CONTROLS)[number]["id"];
export type Settings = Readonly<Record<Control, number>>;
/** As in the original: 2,000 records, clean labels, a fifth kept back. */
export const USUAL: Settings = { rows: 2000, scrambled: 0, depth: 6, held: 20 };

export interface Record_ { x: readonly number[]; /** What the five rules say. */ rule: number; /** What the label says, which may have been scrambled. */ label: number }
const BROKEN = 0, NAME = 4, FEE = 7, LENGTH = 8, SUBJECT = 10;
export const labelOf = (x: readonly number[]) => (x[BROKEN] ? 4 : x[NAME] < 0.3 ? 3 : x[FEE] > 500 || x[LENGTH] > 6 ? 2 : x[NAME] > 0.8 && x[SUBJECT] ? 0 : 1);

const seeded = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export function make({ rows, scrambled }: Pick<Settings, "rows" | "scrambled">, seed: number): Record_[] {
  const random = seeded(seed * 7919 + 11), swap = seeded(seed * 104729 + 5);
  const chance = (p: number) => Number(random() < p), waits = (scale: number) => -Math.log(1 - random()) * scale;
  const sum = (n: number) => { let total = 0; for (let i = 0; i < n; i++) total += waits(1); return total; };
  const beta = (a: number, b: number) => { const p = sum(a); return p / (p + sum(b)); };
  return Array.from({ length: rows }, () => {
    const x = [chance(0.1), chance(0.2), 5000 + (sum(12) - 12) * 577, waits(500), beta(5, 2), beta(7, 1), beta(4, 3), waits(1000), waits(2), 0.5 + random() / 2, chance(0.8), beta(8, 2), chance(0.5), chance(0.5)], rule = labelOf(x);
    // Both numbers are drawn either way, so scrambling more never changes the records themselves.
    const unlucky = swap() * 100 < scrambled, other = Math.floor(swap() * LABELS.length);
    return { x, rule, label: unlucky ? other : rule };
  });
}

interface Leaf { says: number; at?: { column: number; below: number; yes: Leaf; no: Leaf } }
const tally = (rows: readonly Record_[]) => { const counts = LABELS.map(() => 0); for (const { label } of rows) counts[label]++; return counts; };
const mixed = (counts: readonly number[], n: number) => n - counts.reduce((sum, count) => sum + count * count, 0) / n;
/** A plain classification tree: at each step it takes the question that separates the labels best (Gini impurity). */
export function grow(rows: readonly Record_[], depth: number): Leaf {
  const counts = tally(rows), says = counts.indexOf(Math.max(...counts)), n = rows.length, before = mixed(counts, n);
  if (!depth || n < 4 || before === 0) return { says };
  let best = { gain: 1e-9, column: -1, below: 0 };
  for (let column = 0; column < rows[0].x.length; column++) {
    const sorted = [...rows].sort((a, b) => a.x[column] - b.x[column]), left = LABELS.map(() => 0), right = [...counts];
    for (let i = 1; i < n; i++) {
      const { label } = sorted[i - 1]; left[label]++; right[label]--;
      if (sorted[i].x[column] === sorted[i - 1].x[column]) continue;
      const gain = before - mixed(left, i) - mixed(right, n - i);
      if (gain > best.gain) best = { gain, column, below: (sorted[i].x[column] + sorted[i - 1].x[column]) / 2 };
    }
  }
  const { column, below } = best;
  if (column < 0) return { says };
  return { says, at: { column, below, yes: grow(rows.filter(({ x }) => x[column] < below), depth - 1), no: grow(rows.filter(({ x }) => x[column] >= below), depth - 1) } };
}
/** What the tree says if it may ask no more than `depth` questions. */
export const ask = (tree: Leaf, x: readonly number[], depth: number): number => { let leaf = tree; for (let i = 0; i < depth && leaf.at; i++) leaf = x[leaf.at.column] < leaf.at.below ? leaf.at.yes : leaf.at.no; return leaf.says; };

export interface Scores { /** Agreement with the labels, on records kept back. */ labels: number; /** Agreement with what the rules really said. */ rules: number; trained: number }
export interface Trial { /** A label with no record to learn it from, which ends the trial. */ missing?: string; tested: number; guess: number; /** One for each level the tree has grown. */ levels: Scores[] }
const share = (rows: readonly Record_[], right: (row: Record_) => boolean) => rows.filter(right).length / rows.length;
export function recreate(settings: Settings, seed: number): Trial {
  const all = make(settings, seed), cut = Math.round((all.length * settings.held) / 100), test = all.slice(0, cut), train = all.slice(cut);
  const absent = LABELS.find((_, i) => !train.some(({ label }) => label === i));
  if (absent) return { missing: absent, tested: test.length, guess: 0, levels: [] };
  const tree = grow(train, settings.depth);
  return {
    tested: test.length, guess: Math.max(...tally(test)) / test.length,
    levels: Array.from({ length: settings.depth }, (_, i) => ({ labels: share(test, (row) => ask(tree, row.x, i + 1) === row.label), rules: share(test, (row) => ask(tree, row.x, i + 1) === row.rule), trained: share(train, (row) => ask(tree, row.x, i + 1) === row.label) })),
  };
}
