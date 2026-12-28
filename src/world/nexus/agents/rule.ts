/**
 * The rule in Jarvis that decides who answers, as it stands in jarvis_backend/services/conversation.py. Copied step by
 * step, faults and all, so that they can be seen. Nothing here calls a model or a tool.
 */
export type Agent = "Triage" | "Coder" | "Researcher";
export const CLOCK = ["time", "date"] as const, CODE = ["code", "python", "script"] as const;
export interface Handover { text: string; from: Agent; to: Agent; clock: boolean; /** The letters that set it off. */ hit?: string }
export function handOver(text: string, active: Agent): Handover {
  const lowered = text.toLowerCase(), clock = CLOCK.find((word) => lowered.includes(word));
  // The clock is looked for first, and when it is used the rule for code is skipped.
  if (clock) return { text, from: active, to: active, clock: true, hit: clock };
  const hit = active === "Triage" ? CODE.find((word) => lowered.includes(word)) : undefined;
  return { text, from: active, to: hit ? "Coder" : active, clock: false, hit };
}
const inside = ({ text, hit }: Handover) => { const words: string[] = text.toLowerCase().match(/[a-z]+/g) ?? []; return hit ? words.find((word: string) => word !== hit && word.includes(hit)) : undefined; };
export function explain(handover: Handover): string {
  const { clock, hit, from, to } = handover, word = inside(handover);
  if (clock) return `It found “${hit}”${word ? ` inside “${word}”` : ""}, so the clock tool runs. When it does, the rule for code is not even tried.`;
  if (hit) return `It found “${hit}”${word ? ` inside “${word}”` : ""}, so the coding agent takes over. ${word ? "That was an accident of spelling." : "A sensible choice, made for a simple reason."}`;
  if (from === "Coder") return "The coding agent keeps the conversation. No rule hands it back.";
  return `None of the words matched, so ${to === "Triage" ? "the triage agent" : "the same agent"} answers it.`;
}
export const TRIES = ["Write a Python script to sort my files", "What is the postcode for Vadodara?", "Fix this broken function", "Update my Python code", "Search the web for AI news"] as const;
