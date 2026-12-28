import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { readTerms, TERMS_APPROVED, TERMS_DATE } from "../src/content/terms.ts";
import { mayAdminister } from "../src/lib/admin.ts";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("only named administrators get in, and nobody does while the list is missing", () => {
  assert.equal(mayAdminister("user_a", ["user_a", "user_b"]), true);
  assert.equal(mayAdminister("user_stranger", ["user_a"]), false);
  assert.equal(mayAdminister("user_a", []), false);
  for (const list of [[], ["user_a"]]) for (const nobody of [null, undefined, ""]) assert.equal(mayAdminister(nobody, list), false);
  const kept = process.env.ADMIN_USER_IDS;
  process.env.ADMIN_USER_IDS = " user_a , user_b,";
  assert.deepEqual(["user_a", "user_b", "user_c"].map((id) => mayAdminister(id)), [true, true, false]);
  if (kept === undefined) delete process.env.ADMIN_USER_IDS; else process.env.ADMIN_USER_IDS = kept;
  assert.match(read("src/proxy.ts"), /auth\.protect\(\);[\s\S]*if \(!mayAdminister\(userId\)\)/);
  assert.match(read("src/app/api/analytics/live/route.ts"), /if \(!mayAdminister\(userId\)\)/);
});

test("nobody can register from the site", () => {
  const page = read("src/app/sign-up/[[...sign-up]]/page.tsx");
  assert.match(page, /redirect\("\/sign-in"\)/);
  assert.doesNotMatch(page, /<SignUp/);
  assert.match(read("src/app/sign-in/[[...sign-in]]/page.tsx"), /withSignUp=\{false\} transferable=\{false\}/);
});

/** Everything the page said before the additions of 28 December 2026, which Param asked to keep. */
const KEPT = [
  "PostHog and Google Analytics record how pages are used, such as pages viewed, clicks and errors. Both may use cookies or browser storage.",
  "The server counts active visitors using a scrambled ID made from your IP address and browser details. The IP address itself is not saved in that count, the ID changes daily, and inactive entries are removed within about an hour.",
  "Your name, email address, reason and message are sent to my inbox through Resend. I use them to reply. To limit spam, the server keeps a scrambled ID for up to an hour.",
  "Questions you type into the assistant are sent to Google's Gemini service to produce an answer. Please leave out anything private.",
  "Vercel hosts the site and handles standard request data, including IP addresses. Clerk manages sign-in and may set cookies.",
  "This is a personal portfolio. This page lists what it records and why.",
  "To ask about your data or have a message deleted, email",
];

test("the Privacy draft keeps every earlier statement, uses the approved retention wording, and stays unpublished", () => {
  const page = read("src/app/privacy/page.tsx");
  for (const words of KEPT) assert.ok(page.includes(words), words);
  assert.ok(page.includes("Contact messages are delivered to my email inbox. I do not maintain a separate database of contact messages. Messages are retained in my inbox until I delete them. The email delivery provider may retain associated records according to its own retention policies."));
  assert.doesNotMatch(page, /video|replay|improve Google|secure(ly)? stored|never shared/i, "nothing that has not been verified");
  assert.match(page, /if \(!PRIVACY_SHOWN\) notFound\(\)/);
  assert.match(read("src/world/journey/Farewell.tsx"), /\{PRIVACY_SHOWN && <Link href="\/privacy">/);
  assert.match(read("src/app/sitemap.ts"), /PRIVACY_APPROVED \? \[\{ route: '\/privacy'/);
});

test("what the Privacy draft says about the assistant and the browser is what the code does", () => {
  assert.match(read("src/world/kingdom/ask.ts"), /history: earlier\.slice\(-3\)/);
  assert.match(read("src/app/api/chat/route.ts"), /rateLimitMap = new Map/);
  for (const [file, name] of [["src/world/sound/store.ts", "unfolding-mind-sound"], ["src/world/store.ts", "unfolding-mind"], ["src/components/blog/BlogArticleActions.tsx", "bookmarked_articles"]]) assert.ok(read(file).includes(name), file);
});

test("the Terms stay unpublished while anything in them is undecided", () => {
  const { lead, clauses } = readTerms(read("docs/terms.md"));
  assert.ok(lead && clauses.length > 5 && clauses.every(({ title, text }) => title && text.length));
  assert.doesNotMatch([lead, ...clauses.flatMap(({ text }) => text)].join(" "), /<!--|^>|To confirm|For a lawyer/m);
  assert.equal(Boolean(TERMS_DATE), TERMS_APPROVED, "the date is the day of approval");
  if (TERMS_APPROVED) assert.deepEqual(clauses.flatMap(({ query }) => query), [], "answer every question before publishing");
  assert.match(read("src/app/terms/page.tsx"), /if \(!TERMS_SHOWN\) notFound\(\)/);
});

test("the record rooms are painted for every hour", () => {
  for (const kind of ["study", "archive", "chamber", "scribe", "ledge"]) for (const time of ["dawn", "day", "dusk", "night"]) assert.ok(existsSync(new URL(`../public/world/${kind}-${time}.webp`, import.meta.url)), `${kind}-${time}`);
});
