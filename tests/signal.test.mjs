import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { mock, test } from "node:test";
import { socialLinks } from "../src/data/social.ts";
import { CONTACT_LIMITS, CONTACT_MIN_MESSAGE, parseContact } from "../src/lib/contact.ts";
import { CURRENT_FOCUS, EXCITES, OPEN_FOR, QUOTES, SUBJECTS } from "../src/content/signal.ts";
import { knowledge } from "../src/content/knowledge.ts";
import { lookUp } from "../src/world/kingdom/story.ts";
import { linkFrom, SETTINGS } from "../src/world/quillion/pages.ts";
import { LIKED } from "../src/world/quillion/words.ts";
import { BLANK, fault, faults, FIELDS, post } from "../src/world/signal/desk.ts";
import { FINDS, useOutpost } from "../src/world/signal/finds.ts";

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const letter = { name: "Asha", email: "asha@example.com", reason: "Project Inquiry", message: "Hello there, Param." };
const answer = (status, body) => mock.method(globalThis, "fetch", async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status }));

test("the desk asks for every field, in words, and lets a good letter through", () => {
  assert.deepEqual(Object.keys(faults(BLANK)), [...FIELDS]);
  assert.deepEqual(faults(letter), {});
  assert.match(fault("email", "asha@"), /name@example\.com/);
  assert.match(fault("message", "Hi"), new RegExp(`${CONTACT_MIN_MESSAGE}`));
  assert.match(fault("name", "a".repeat(CONTACT_LIMITS.name + 1)), /100/);
  assert.equal(fault("name", "   "), fault("name", ""), "blank space is not a name");
});

test("the desk and the server agree about every letter", () => {
  for (const change of [{}, { name: "" }, { email: "nope" }, { reason: "r".repeat(101) }, { message: "short" }, { message: "m".repeat(5001) }, { reason: SUBJECTS[0] }]) {
    const tried = { ...letter, ...change };
    assert.equal(Object.keys(faults(tried)).length === 0, parseContact(tried).status === "ok", JSON.stringify(change).slice(0, 60));
  }
  // The one difference: the server can do without a subject, and the desk asks for it.
  assert.deepEqual([Object.keys(faults({ ...letter, reason: "" })), parseContact({ ...letter, reason: "" }).status], [["reason"], "ok"]);
});

test("a letter counts as sent only when the server says so", async (t) => {
  t.after(() => mock.restoreAll());
  const sent = answer(200, { success: true });
  assert.deepEqual(await post(letter), { sent: true });
  assert.equal(sent.mock.callCount(), 1);
  assert.deepEqual(JSON.parse(sent.mock.calls[0].arguments[1].body), { ...letter, website: "" });
  for (const [status, body] of [[200, {}], [200, { success: false }], [200, "<html>"], [200, { success: "true" }], [500, { success: true }], [502, { error: "Down." }], [429, { error: "Too many." }]]) {
    mock.restoreAll();
    answer(status, body);
    const outcome = await post(letter);
    assert.equal(outcome.sent, false, `${status} ${JSON.stringify(body)}`);
    assert.equal(outcome.why, body.error ?? "The message could not be sent. Please try again.");
  }
});

test("a lost connection and a long silence are told apart, and neither is called sent", async (t) => {
  t.after(() => mock.restoreAll());
  mock.method(globalThis, "fetch", async () => { throw new TypeError("offline"); });
  assert.match((await post(letter)).why, /not sent.*connection/);
  mock.restoreAll();
  mock.method(globalThis, "fetch", (_, { signal }) => new Promise((_, fail) => signal.addEventListener("abort", () => fail(signal.reason))));
  const silent = await post(letter, "", 20);
  assert.equal(silent.sent, false);
  assert.match(silent.why, /cannot tell whether it arrived/);
});

test("the surprise follows a confirmed letter only, sends nothing, and never shows what was written", () => {
  const surprise = read("world/signal/Surprise.tsx"), writing = read("world/signal/Writing.tsx");
  assert.doesNotMatch(surprise, /fetch\(|post\(|\/api\/|letter\.|useSound|Canvas/);
  assert.match(surprise, /Well, that was unexpected! 🍎/);
  assert.match(surprise, /Your message has found its way to me!/);
  assert.match(surprise, /Thanks for stopping by\. I’ll get back to you as soon as I can\./);
  const refused = writing.indexOf("outcome.sent === false"), shown = writing.indexOf("setSurprise(true)");
  assert.ok(refused > 0 && shown > refused, "nothing is shown before the answer has been read");
  assert.match(writing, /if \(busy\.current\) return;/);
});

test("the ordinary cursor comes back over the surprise, which the drawn one cannot reach", () => {
  assert.match(read("world/signal/signal.css"), /\.o-surprise, \.o-surprise::backdrop, \.world\.o-surprise \* \{ cursor: auto !important; \}/);
});

test("the noticeboard keeps his own words", () => {
  assert.deepEqual([EXCITES.length, OPEN_FOR.length, CURRENT_FOCUS.length, QUOTES.length, SUBJECTS.length], [6, 8, 4, 2, 4]);
  const board = read("world/signal/Board.tsx");
  for (const list of ["EXCITES", "OPEN_FOR", "CURRENT_FOCUS", "QUOTES"]) assert.ok(board.includes(`${list}.map`), list);
  assert.equal(QUOTES[0].words, "I like ambitious people with weird ideas.");
});

test("the four links are the site's own, and no other account is named", () => {
  const ways = read("world/signal/Ways.tsx");
  assert.doesNotMatch(ways, /https?:|mailto:[a-z]|youtube|twitter/i, "addresses live in data/social.ts only");
  for (const { name } of socialLinks) assert.ok(ways.includes(name), name);
  assert.match(ways, /social_link_clicked/);
});

test("the hill's secrets can all be found, and lighting the tower finds the first", () => {
  const hill = read("world/signal/Outpost.tsx");
  for (const find of Object.keys(FINDS)) if (find !== "tower") assert.ok(hill.includes(`look("${find}"`), find);
  useOutpost.getState().flare();
  assert.deepEqual([useOutpost.getState().card, useOutpost.getState().found], ["tower", ["tower"]]);
  assert.equal(FINDS.tower.text, "“Somewhere beyond these hills, a new connection begins.”");
});

test("every painting exists at every hour, and the page draws one 3D scene", () => {
  for (const kind of ["outpost", "outposttall", "homeward", "homewardtall", "moor", "coping"]) for (const time of ["dawn", "day", "dusk", "night"]) assert.ok(existsSync(new URL(`../public/world/${kind}-${time}.webp`, import.meta.url)), `${kind}-${time}`);
  const parts = ["Outpost", "Beacon", "Lamp", "Slip", "Writing", "Surprise", "Panda", "Ways", "Board", "HillFooter"].map((name) => read(`world/signal/${name}.tsx`));
  assert.equal(parts.join("").match(/<Canvas/g).length, 1);
});

test("Sir Quillion knows what is on the noticeboard, and not what is in the diary", () => {
  const entry = knowledge.find(({ id }) => id === "open-for");
  for (const item of [...OPEN_FOR, ...CURRENT_FOCUS]) assert.ok(entry.text.includes(item), item);
  assert.match(entry.text, /does not say when he is free/);
  assert.ok(SETTINGS.contact.open.includes("open-for"));
  assert.match(SETTINGS.contact.scene, /never say when he is free/);
  for (const asked of LIKED.contact.questions) assert.equal(lookUp(asked).facts[0].title, "Open for", `${asked} (without the model)`);
  assert.equal(lookUp("When is he free for a call?"), null, "nothing is guessed about his time");
  assert.equal(linkFrom("contact", lookUp("What is he open to?").to).href, "#noticeboard");
  assert.equal(linkFrom("contact", { href: "#contact", label: "" }).href, "#message");
  assert.match(read("app/api/chat/route.ts"), /do not promise a reply time/);
});
