/** A word list with rules for "not" and "very". It is a teaching demonstration, and there is no trained model in it. */
const list = (score: number, words: string) => words.split(" ").map((word) => [word, score] as const);
const SCORES = new Map<string, number>([
  ...list(3, "amazing awesome brilliant excellent fantastic incredible love loved loves perfect wonderful best delighted outstanding superb"),
  ...list(2, "beautiful clever delicious enjoy enjoyed enjoying excited exciting fun glad good great happy helpful impressive joy kind lovely nice pleased proud recommend win won friendly charming"),
  ...list(1, "better bright calm clean clear comfortable cosy easy fine fresh hope hopeful interesting like liked likes okay peaceful quick safe smooth thanks thank useful warm works"),
  ...list(-1, "bored boring cold confusing difficult dull hard late less loud mess messy noisy odd slow strange tired unclear"),
  ...list(-2, "angry annoying bad broken cry disappointed disappointing expensive fail failed fails lost poor problem problems rude sad scared ugly unhappy upset useless wrong worse worry worried delay delayed"),
  ...list(-3, "awful disaster disgusting dreadful furious hate hated hates horrible miserable nightmare painful terrible worst"),
]);
const FLIPS = new Set(["not", "never", "no", "hardly", "without", "cannot", "neither", "nor"]);
const LOUDER = new Map([["very", 1.5], ["really", 1.5], ["so", 1.3], ["extremely", 1.8], ["absolutely", 1.6], ["incredibly", 1.7], ["too", 1.2], ["slightly", 0.5], ["somewhat", 0.6], ["fairly", 0.8], ["rather", 0.8]]);
const REACH = 3;

export interface Word { text: string; score: number; part?: "flip" | "strength"; why?: string }
export interface Mood { words: Word[]; total: number; verdict: "Positive" | "Negative" | "Neutral" }

export function feel(text: string): Mood {
  const parts = text.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*|[^\p{L}\p{N}]+/gu) ?? [];
  const plain = parts.map((part) => part.toLowerCase().replace(/’/g, "'")), isWord = plain.map((part) => /[\p{L}\p{N}]/u.test(part));
  const flips = (i: number) => FLIPS.has(plain[i]) || plain[i].endsWith("n't");
  const words = parts.map((part, i): Word => {
    if (!isWord[i]) return { text: part, score: 0 };
    if (flips(i)) return { text: part, score: 0, part: "flip", why: "turns the next words round" };
    if (LOUDER.has(plain[i]) && !SCORES.has(plain[i])) return { text: part, score: 0, part: "strength", why: LOUDER.get(plain[i])! > 1 ? "makes the next word stronger" : "makes the next word weaker" };
    const base = SCORES.get(plain[i]);
    if (!base) return { text: part, score: 0 };
    let score = base, turned = false, seen = 0;
    const by: string[] = [];
    // Look back a few words, but never past the end of a sentence or a comma.
    for (let j = i - 1; j >= 0 && seen < REACH; j--) {
      if (!isWord[j]) { if (/[.,;:!?]/.test(plain[j])) break; continue; }
      seen++;
      if (flips(j) && !turned) { turned = true; by.push(`“${parts[j]}” turns it round`); }
      else if (seen === 1 && LOUDER.has(plain[j])) { score *= LOUDER.get(plain[j])!; by.push(`“${parts[j]}” changes its strength`); }
    }
    // "Not great" is a mild complaint and not the opposite of great.
    if (turned) score *= -0.7;
    return { text: part, score: Math.round(score * 10) / 10, why: [`listed as ${base > 0 ? "+" : "−"}${Math.abs(base)}`, ...by].join("; ") };
  });
  const total = Math.round(words.reduce((sum, { score }) => sum + score, 0) * 10) / 10;
  return { words, total, verdict: total >= 1 ? "Positive" : total <= -1 ? "Negative" : "Neutral" };
}
export const TRIES = ["I love this garden, it is so peaceful.", "The tea was not good, and the robot was late.", "The pool is next to the desk.", "Oh great, it broke again."] as const;
