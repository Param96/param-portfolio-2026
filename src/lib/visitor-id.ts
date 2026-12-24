/**
 * Turns request details into an ID that cannot be read back as an IP address.
 * The date is part of the input, so the same visitor gets a new ID every day.
 */
export async function hashVisitor(value: string, secret: string, now = new Date()): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const day = now.toISOString().slice(0, 10);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${day}|${value}`));
  return Array.from(new Uint8Array(signature).slice(0, 16), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function clientIp(headers: Headers): string {
  return headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
