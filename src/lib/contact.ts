export const CONTACT_LIMITS = { name: 100, email: 254, reason: 100, message: 5000 } as const;
export const CONTACT_MIN_MESSAGE = 10;

export interface ContactMessage {
  name: string;
  email: string;
  reason: string;
  message: string;
}

export type ContactResult =
  | { status: "ok"; message: ContactMessage }
  | { status: "spam" }
  | { status: "invalid"; error: string };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const singleLine = (value: unknown) => text(value).replace(/[\p{Cc}\u2028\u2029]+/gu, " ");

export function parseContact(body: unknown): ContactResult {
  if (!body || typeof body !== "object") return { status: "invalid", error: "The message could not be read." };
  const fields = body as Record<string, unknown>;

  // People never see this field, so only a script fills it in.
  if (text(fields.website)) return { status: "spam" };

  const name = singleLine(fields.name);
  const email = text(fields.email);
  const reason = singleLine(fields.reason);
  const message = text(fields.message);

  if (!name || name.length > CONTACT_LIMITS.name) {
    return { status: "invalid", error: `Enter your name, up to ${CONTACT_LIMITS.name} characters.` };
  }
  if (email.length > CONTACT_LIMITS.email || !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email)) {
    return { status: "invalid", error: "Enter a valid email address." };
  }
  if (reason.length > CONTACT_LIMITS.reason) {
    return { status: "invalid", error: `Keep the reason under ${CONTACT_LIMITS.reason} characters.` };
  }
  if (message.length < CONTACT_MIN_MESSAGE || message.length > CONTACT_LIMITS.message) {
    return {
      status: "invalid",
      error: `Write a message of ${CONTACT_MIN_MESSAGE} to ${CONTACT_LIMITS.message} characters.`,
    };
  }
  return { status: "ok", message: { name, email, reason, message } };
}

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ENTITIES[character]);
}

export function contactEmail({ name, email, reason, message }: ContactMessage) {
  const shownReason = reason || "Not specified";
  return {
    subject: `New message from ${name}: ${shownReason}`,
    text: `Name: ${name}\nEmail: ${email}\nReason: ${shownReason}\n\nMessage:\n${message}`,
    html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color: #BA421A;">New Contact Request</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Reason:</strong> ${escapeHtml(shownReason)}</p>
          <hr style="border: 1px solid #eee; margin: 20px 0;" />
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      `,
  };
}
