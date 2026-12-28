import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { beforeEach, test } from "node:test";
import { CHAPTERS } from "../src/world/kingdom/story.ts";
import { keeperInstruction } from "../src/world/kingdom/voice.ts";
import { ask } from "../src/world/kingdom/ask.ts";
import { isPage, linkFrom, pageAt, SETTINGS, wantsRepositories } from "../src/world/quillion/pages.ts";
import { useQuillion } from "../src/world/quillion/store.ts";
import { LIKED } from "../src/world/quillion/words.ts";

const root = new URL("../", import.meta.url);
const files = (folder, kinds) => readdirSync(new URL(folder, root), { recursive: true }).filter((name) => kinds.test(name) && statSync(new URL(`${folder}${name}`, root)).isFile()).map((name) => [`${folder}${name}`, readFileSync(new URL(`${folder}${name}`, root), "utf8")]);
const sources = files("src/", /\.(tsx?|css)$/);
const knowledge = JSON.parse(readFileSync(new URL("data/knowledge-base.json", root), "utf8"));
const first = useQuillion.getState();
beforeEach(() => useQuillion.setState(first, true));

test("his name is Sir Quillion, everywhere", () => {
  for (const [name, text] of [...sources, ...files("data/", /\.json$/), ...files("public/", /\.(md|txt|json)$/)]) assert.doesNotMatch(text, /quill[-\s\u2010-\u2015]ion|sir quillon|quilion|quillian/i, name);
});

test("there is one invitation and one chat, and every page uses them", () => {
  const drawing = sources.filter(([name, text]) => !name.includes("/characters/") && /look=\{(keeper|herald|look)\}|who="herald"/.test(text)).map(([name]) => name).sort();
  assert.deepEqual(drawing, ["src/world/home/HomeScene.tsx", "src/world/journey/Inhabitant.tsx", "src/world/quillion/Chat.tsx", "src/world/quillion/Quillion.tsx"]);
  assert.match(sources.find(([name]) => name.endsWith("HomeScene.tsx"))[1], /<Encounter/);
  assert.deepEqual(sources.filter(([, text]) => /kingdom\/ask"|"\.\/ask"/.test(text)).map(([name]) => name).sort(), ["src/world/nexus/agents/Pipeline.tsx", "src/world/quillion/Chat.tsx"]);
  // The Agent Workshop shows the steps behind one answer from the same assistant. It is not a chat: it sends no conversation and keeps none.
  assert.match(sources.find(([name]) => name.endsWith("agents/Pipeline.tsx"))[1], /ask\(question, \[\],/);
  assert.equal(sources.filter(([, text]) => text.includes("<ChatHost")).length, 1);
  // Nothing but the Ask button opens it.
  assert.deepEqual(sources.filter(([, text]) => /\btalk\(spot\)/.test(text)).map(([name]) => name), ["src/world/quillion/Encounter.tsx"]);
});

test("coming near brings an invitation, once, and never the chat", () => {
  const he = useQuillion.getState();
  assert.equal(he.approach("gate"), true);
  assert.deepEqual([useQuillion.getState().inviting, useQuillion.getState().talking], ["gate", null]);
  he.leave("gate");
  assert.equal(useQuillion.getState().inviting, null);
  assert.equal(he.approach("gate"), false, "not twice in one place");
  assert.equal(he.approach("desk"), true, "but again somewhere new");
});

test("a dismissed invitation comes back only when he is spoken to", () => {
  const he = useQuillion.getState();
  he.approach("gate");
  he.dismiss();
  for (const spot of ["gate", "desk"]) assert.equal(he.approach(spot), false, spot);
  assert.equal(he.call("gate"), true);
  assert.equal(useQuillion.getState().inviting, "gate");
});

test("the chat closes, ignores the click that closed it, and reopens with the conversation kept", (t) => {
  let now = 1000;
  t.mock.method(performance, "now", () => now);
  const he = useQuillion.getState();
  he.call("gate");
  he.talk("gate");
  assert.deepEqual([useQuillion.getState().talking, useQuillion.getState().inviting], ["gate", null]);
  const id = he.say({ question: "Who?", answer: null }, "home");
  he.close();
  // An answer that arrives after it closed is still there next time.
  he.settle(id, { remark: "Param.", facts: [] });
  assert.equal(useQuillion.getState().talking, null);
  now += 100;
  assert.equal(he.call("gate"), false, "a stray click");
  now += 1000;
  assert.equal(he.approach("desk"), false, "he does not interrupt after a conversation");
  assert.equal(he.call("gate"), true);
  he.talk("gate");
  assert.equal(useQuillion.getState().turns.at(-1).answer.remark, "Param.");
});

test("he knows which page he is on", () => {
  for (const [path, page] of [["/", "home"], ["/projects", "projects"], ["/research", "research"], ["/blog/some-post", "journal"], ["/contact", "contact"], ["/ai-lab", "lab"]]) assert.equal(pageAt(path), page, path);
  assert.ok(isPage("research") && !isPage("toString") && !isPage(undefined));
  const ids = knowledge.map(({ id }) => id);
  for (const [page, { open }] of Object.entries(SETTINGS)) {
    for (const id of open) assert.ok(ids.includes(id), `${page} opens ${id}`);
    for (const chapter of LIKED[page].chapters) assert.ok(chapter in CHAPTERS, chapter);
  }
  assert.match(keeperInstruction("[project] Synphi.", "projects"), /Inventor's Kingdom/);
  assert.match(keeperInstruction("[project] Synphi.", "research"), /an interest is not a finding/);
  assert.doesNotMatch(keeperInstruction("[project] Synphi.", "projects"), /REPOSITORY RECORDS/);
  assert.match(keeperInstruction("[project] Synphi.\n\n[repository] x", "home"), /never the code/);
  assert.ok(wantsRepositories("projects", "what is this?") && wantsRepositories("home", "Which repos have stars?") && !wantsRepositories("home", "What does he study?"));
});

test("his answers lead somewhere real from any page", () => {
  const to = (href) => ({ href, label: "x" });
  assert.equal(linkFrom("home", to("#skills")).href, "#skills");
  assert.equal(linkFrom("projects", to("#skills")).href, "/#skills");
  assert.equal(linkFrom("projects", to("#experiments")).href, "#inventions");
  assert.equal(linkFrom("projects", to("/projects#jarvis")).href, "#jarvis");
  assert.equal(linkFrom("research", to("#experiments")).href, "/projects");
});

test("the page goes with every question, and a failure is marked so it can be asked again", async (t) => {
  let sent;
  t.mock.method(globalThis, "fetch", async (_, { body }) => { sent = JSON.parse(body); return new Response(JSON.stringify({ status: "answered", answer: "Yes." })); });
  assert.equal((await ask("What is Synphi?", ["Who is he?"], { page: "projects", story: "one" })).trouble, undefined);
  assert.equal(sent.story, "one");
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response(JSON.stringify({ status: "unavailable", quote: { title: "T", text: "His words." }, to: { href: "/blog/t", label: "x" } }), { status: 503 }), 1);
  const read = await ask("What does he say about colour?", [], { page: "journal" });
  assert.deepEqual([read.facts, read.to.href, read.trouble], [[{ title: "From “T”", text: "His words." }], "/blog/t", true]);
  assert.deepEqual([sent.guide, sent.page, sent.history], ["keeper", "projects", [{ role: "user", text: "Who is he?" }]]);
  globalThis.fetch.mock.mockImplementation(async () => { throw new TypeError("offline"); });
  assert.equal((await ask("What is Synphi?", [])).trouble, true);
  assert.equal((await ask("Does he know Haskell?", [])).trouble, true);
});
