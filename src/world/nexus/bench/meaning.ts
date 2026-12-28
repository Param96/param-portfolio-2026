/** Sentences as lists of numbers. The numbers were chosen by hand to show the idea; no model made them. */
export const SIDES = ["Animals", "Food", "Weather", "Machines", "Rest", "Movement"] as const;
export interface Saying { text: string; at: readonly number[] }
export const SAYINGS: readonly Saying[] = [
  { text: "The kitten is asleep.", at: [0.9, 0, 0, 0, 0.9, 0.1] },
  { text: "A cat naps on my chair.", at: [0.85, 0, 0.05, 0, 0.95, 0.05] },
  { text: "Our dog chases every ball.", at: [0.9, 0, 0, 0.05, 0, 0.9] },
  { text: "Soup is ready for dinner.", at: [0, 0.95, 0.05, 0.05, 0.1, 0] },
  { text: "She baked fresh bread.", at: [0, 0.9, 0.05, 0.15, 0, 0.1] },
  { text: "Heavy rain is coming.", at: [0, 0, 0.95, 0, 0, 0.35] },
  { text: "Storm clouds gather over the hills.", at: [0.05, 0, 0.9, 0, 0.05, 0.4] },
  { text: "The robot is charging overnight.", at: [0.1, 0.05, 0, 0.9, 0.75, 0] },
  { text: "This engine turns a wheel.", at: [0, 0, 0, 0.95, 0, 0.7] },
];
/** Cosine similarity: 1 for the same direction, 0 for nothing in common. */
export function alike(a: readonly number[], b: readonly number[]): number {
  const dot = a.reduce((sum, value, i) => sum + value * b[i], 0), long = (v: readonly number[]) => Math.sqrt(v.reduce((sum, value) => sum + value * value, 0));
  return dot / (long(a) * long(b) || 1);
}
const SMALL = new Set(["the", "a", "is", "my", "our", "for", "on", "this", "over", "every", "she"]);
const bag = (text: string) => new Set((text.toLowerCase().match(/[a-z]+/g) ?? []).filter((word) => !SMALL.has(word)));
export const shared = (a: string, b: string) => [...bag(a)].filter((word) => bag(b).has(word));

/** The two directions in which the sentences differ most, so that six numbers can be drawn on a flat map. */
function flatten(rows: readonly (readonly number[])[]): [number, number][] {
  const middle = SIDES.map((_, i) => rows.reduce((sum, row) => sum + row[i], 0) / rows.length);
  let left = rows.map((row) => row.map((value, i) => value - middle[i]));
  const axes = [0, 1].map((n) => {
    let axis = SIDES.map((_, i) => 1 + ((i * 7 + n * 3) % 5));
    for (let pass = 0; pass < 200; pass++) {
      const next = axis.map(() => 0);
      for (const row of left) { const along = row.reduce((sum, value, i) => sum + value * axis[i], 0); row.forEach((value, i) => { next[i] += along * value; }); }
      const long = Math.hypot(...next) || 1;
      axis = next.map((value) => value / long);
    }
    const along = left.map((row) => row.reduce((sum, value, i) => sum + value * axis[i], 0));
    left = left.map((row, r) => row.map((value, i) => value - along[r] * axis[i]));
    return along;
  });
  return rows.map((_, i) => [axes[0][i], axes[1][i]]);
}
export const MAP = flatten(SAYINGS.map(({ at }) => at));
