import assert from "node:assert/strict";
import test from "node:test";
import { CONTACT_LIMITS, contactEmail, parseContact } from "../src/lib/contact.ts";
import { clientIp, hashVisitor } from "../src/lib/visitor-id.ts";

const valid = { name: "Asha", email: "asha@example.com", reason: "Project Inquiry", message: "Hello, I have a project." };

test("accepts a normal message", () => {
  assert.deepEqual(parseContact(valid), { status: "ok", message: valid });
});

test("rejects missing, malformed and oversized input", () => {
  const bad = [
    null, "text", {},
    { ...valid, name: "" },
    { ...valid, name: "a".repeat(CONTACT_LIMITS.name + 1) },
    { ...valid, name: { $ne: "" } },
    { ...valid, email: "not-an-email" },
    { ...valid, email: "a@example.com,b@example.com" },
    { ...valid, reason: "r".repeat(CONTACT_LIMITS.reason + 1) },
    { ...valid, message: "short" },
    { ...valid, message: "m".repeat(CONTACT_LIMITS.message + 1) },
  ];
  for (const body of bad) assert.equal(parseContact(body).status, "invalid", JSON.stringify(body)?.slice(0, 80));
});

test("flags the hidden field as spam", () => {
  assert.equal(parseContact({ ...valid, website: "https://spam.example" }).status, "spam");
});

test("escapes HTML and keeps the subject on one line", () => {
  const result = parseContact({
    ...valid,
    name: 'A\r\nBcc: x@example.com <b title="q">',
    message: "<img src=x onerror=alert(1)> & 'quotes'",
  });
  assert.equal(result.status, "ok");
  const email = contactEmail(result.message);
  assert.doesNotMatch(email.subject, /[\r\n]/);
  assert.doesNotMatch(email.html, /<img|<b /);
  assert.match(email.html, /&lt;img src=x onerror=alert\(1\)&gt; &amp; &#39;quotes&#39;/);
});

test("visitor IDs hide the address, are stable for a day and then change", async () => {
  const day = new Date("2026-12-24T01:00:00Z");
  const id = await hashVisitor("203.0.113.7", "secret", day);
  assert.match(id, /^[0-9a-f]{32}$/);
  assert.equal(id, await hashVisitor("203.0.113.7", "secret", new Date("2026-12-24T23:00:00Z")));
  assert.notEqual(id, await hashVisitor("203.0.113.7", "secret", new Date("2026-12-25T01:00:00Z")));
  assert.notEqual(id, await hashVisitor("203.0.113.8", "secret", day));
  assert.notEqual(id, await hashVisitor("203.0.113.7", "other", day));
});

test("uses the first forwarded address", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" })), "203.0.113.7");
  assert.equal(clientIp(new Headers()), "unknown");
});
