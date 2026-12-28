import type { Page } from "../quillion/pages";
import { lookUp as readTheBook, UNWRITTEN, type Answer } from "./story";

/** What happened on the way to an answer, for the Agent Workshop in the AI Lab. */
export interface Steps {
  /** The passages he had in front of him, and why each was there. */
  found: { about: string; opening: string; how: "Matched" | "Always open here" | "GitHub records"; words: string[] }[];
  model: "wrote" | "not in the book" | "away";
  /** The look at every figure and address before anything is said. */
  check: "passed" | "stopped" | "not needed";
}
/** Why he is reading from the book instead of answering in his own words. Never hidden from the visitor. */
export const FALLBACK = {
  busy: "The messenger birds are run off their feet, so here is the page itself.",
  model: "My far-seeing glass is dark just now, so here is the page itself.",
} as const;
export const LOST = "My far-seeing glass is dark just now, and I cannot find that page on my own. Try one of the questions below, or ask me again in a little while.";

/**
 * Puts a question to the site's assistant, in his voice. If it cannot be reached, he looks the
 * question up in the site's own records, and says that is what he is doing.
 */
export async function ask(question: string, earlier: string[], { page = "home", story, lookUp = readTheBook, onSteps }: { page?: Page; /** The article being read, if there is one. */ story?: string; lookUp?: (question: string) => Answer | null; onSteps?: (steps: Steps) => void } = {}): Promise<Answer> {
  // Greetings and questions about himself need no research.
  const written = lookUp(question);
  if (written && !written.facts.length) return written;
  let reason: keyof typeof FALLBACK = "model", quoted: Answer | null = null;
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guide: "keeper", page, story, message: question, steps: onSteps ? true : undefined, history: earlier.slice(-3).map((text) => ({ role: "user", text })) }),
      signal: AbortSignal.timeout(15_000),
    });
    const told = await response.json();
    if (told.steps) onSteps?.(told.steps as Steps);
    if (response.ok && told.status === "answered" && typeof told.answer === "string") return { remark: told.answer, facts: [], to: told.to };
    if (response.ok && told.status === "unwritten") return { remark: UNWRITTEN, facts: [] };
    if (typeof told.quote?.text === "string") quoted = { remark: "", facts: [{ title: `From “${told.quote.title}”`, text: told.quote.text }], to: told.to };
    if (response.status === 429 || told.reason === "busy") reason = "busy";
  } catch {
    // Offline, too slow, or not JSON: the book is still here.
  }
  if (quoted) return { ...quoted, remark: `${FALLBACK[reason]} These are his own words.`, trouble: true };
  return written ? { ...written, remark: `${FALLBACK[reason]} ${written.remark}`, trouble: true } : { remark: LOST, facts: [], trouble: true };
}
