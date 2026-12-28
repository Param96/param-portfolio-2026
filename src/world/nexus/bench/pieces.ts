/**
 * Byte-pair encoding, the real method, on a very small scale: it learns which characters belong together from one
 * passage. (It joins characters where large models join bytes, which makes no difference to plain English.)
 */
const PASSAGE = `The researcher walks through the garden in the morning and looks at the water. The water is still, and the light is on the leaves. She is thinking about thinking. How does a machine learn a language? It reads and reads, and it learns which letters are often together. The and then and there and these all start the same way. Reading, writing, learning, thinking and training all end the same way.
A model is not a mind, but it can be a mirror. It learns from what people have written, and what people have written is full of hope, mistakes and other people. Every sentence is broken into pieces, and every piece is given a number. The numbers go in, the numbers are mixed together, and other numbers come out. Then the numbers are turned into words again, and the words sound like something a person would say.
The robot brings the researcher a new question. What is the difference between knowing and guessing? The researcher writes the question on the board. The best questions are the ones that lead to other questions. The robot is learning this. It has learned to wait, to listen and to bring the tea before the experiment and not after it.
In the evening the lights come on around the pool. The fish are swimming under the stars, and the network over the water is shining. There is always another experiment. There is always another question waiting to be explored, and the interesting ones are never the ones you expected. Understanding starts with looking, and looking starts with wondering what would happen if you changed one thing and looked again.`;

const PAIR = "\u0000";
/** Words keep the space before them, as they do in most large models. */
const words = (text: string) => text.match(/\s*\S+|\s+$/g) ?? [];
const join = (parts: readonly string[], a: string, b: string) => { const out: string[] = []; for (let i = 0; i < parts.length; i++) { if (parts[i] === a && parts[i + 1] === b) { out.push(a + b); i++; } else out.push(parts[i]); } return out; };

/** The pairs to join, most common first, until nothing left appears twice. */
export function study(text: string, most = 320): [string, string][] {
  const tally = new Map<string, number>();
  for (const word of words(text)) tally.set(word, (tally.get(word) ?? 0) + 1);
  let shelf = [...tally].map(([word, times]) => ({ parts: [...word], times }));
  const joins: [string, string][] = [];
  while (joins.length < most) {
    const pairs = new Map<string, number>();
    for (const { parts, times } of shelf) for (let i = 0; i + 1 < parts.length; i++) { const key = parts[i] + PAIR + parts[i + 1]; pairs.set(key, (pairs.get(key) ?? 0) + times); }
    let best = "", count = 1;
    for (const [key, times] of pairs) if (times > count || (times === count && best && key < best)) { best = key; count = times; }
    if (!best) break;
    const [a, b] = best.split(PAIR);
    joins.push([a, b]);
    shelf = shelf.map(({ parts, times }) => ({ parts: join(parts, a, b), times }));
  }
  return joins;
}
export const JOINS = study(PASSAGE);
const LETTERS = [...new Set(PASSAGE)].sort();
/** Every piece has a number: letters first, then the pieces in the order they were learned. */
const NUMBERS = new Map([...LETTERS, ...JOINS.map(([a, b]) => a + b)].map((piece, i) => [piece, i]));

export interface Token { text: string; /** Undefined for characters that were not in the passage. */ id?: number }
export function cut(text: string, joins = JOINS.length): Token[] {
  const known = JOINS.slice(0, joins);
  return words(text).flatMap((word) => known.reduce((parts, [a, b]) => (parts.length > 1 ? join(parts, a, b) : parts), [...word])).map((piece) => ({ text: piece, id: NUMBERS.get(piece) }));
}
