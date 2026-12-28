import { CONTACT_LIMITS, CONTACT_MIN_MESSAGE, parseContact, type ContactMessage } from "@/lib/contact";

/** The rules of the writing desk, kept apart from the page so they can be tested. The server applies its own again. */
export type Field = keyof ContactMessage;
export const FIELDS = ["name", "email", "reason", "message"] as const satisfies readonly Field[];
export type Letter = Record<Field, string>;
export const BLANK: Letter = { name: "", email: "", reason: "", message: "" };

const EMPTY: Record<Field, string> = {
  name: "Please tell me your name.",
  email: "Please leave an email address, so I can write back.",
  reason: "Please add a subject, or pick one below.",
  message: "Please write your message.",
};
const FINE: Letter = { name: "A", email: "a@b.co", reason: "A", message: "A".repeat(CONTACT_MIN_MESSAGE) };

/** What is wrong with one field, in words, or nothing. Uses the server's own check, so the two cannot disagree. */
export function fault(field: Field, value: string): string | undefined {
  if (!value.trim()) return EMPTY[field];
  const result = parseContact({ ...FINE, [field]: value });
  if (result.status !== "invalid") return undefined;
  if (field === "email") return "That email address looks unfinished. It should look like name@example.com.";
  if (field === "message" && value.trim().length < CONTACT_MIN_MESSAGE) return `A little more, please: at least ${CONTACT_MIN_MESSAGE} characters.`;
  return `Please keep this to ${CONTACT_LIMITS[field]} characters.`;
}
export function faults(letter: Letter): Partial<Record<Field, string>> {
  return Object.fromEntries(FIELDS.map((field) => [field, fault(field, letter[field])]).filter(([, wrong]) => wrong));
}

export type Outcome = { sent: true } | { sent: false; why: string };
const PATIENCE = 25000;

/** Hands the letter to the server. It counts as sent only when the server says so in as many words. */
export async function post(letter: Letter, website = "", patience = PATIENCE): Promise<Outcome> {
  const giveUp = new AbortController(), timer = setTimeout(() => giveUp.abort(), patience);
  try {
    const reply = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...letter, website }), signal: giveUp.signal });
    const body: unknown = await reply.json().catch(() => null);
    const said = (body ?? {}) as { success?: unknown; error?: unknown };
    if (reply.ok && said.success === true) return { sent: true };
    return { sent: false, why: typeof said.error === "string" ? said.error : "The message could not be sent. Please try again." };
  } catch {
    // After a long silence nobody can say whether it arrived, so this does not claim that it did not.
    return { sent: false, why: giveUp.signal.aborted ? "No answer came back in time, so I cannot tell whether it arrived. You could try again, or email me directly." : "The message was not sent. Please check your connection and try again." };
  } finally {
    clearTimeout(timer);
  }
}
