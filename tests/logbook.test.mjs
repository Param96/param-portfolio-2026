import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { board, browse, check, file, ON_BOARD, ON_PAGE, pad, relatives, safeLink, whole } from "../src/content/logbook.ts";
import { INVESTIGATIONS } from "../src/content/workshop.ts";
const { readEntry, readLogbook } = await import("../src/content/published.ts");
const { check: checkForm, kindOf } = await import("../src/lib/cms/kinds.ts");
const FORM = kindOf("notes").fields;

const doc = (id, more = {}) => ({ id, updatedAt: "2026-03-02T10:00:00Z", publishedAt: "2026-03-01T10:00:00Z", title: `Note ${id}`, slug: `slug-${id}`, body: `About ${id}.`, text: `Words of ${id}.`, category: "Observations", tags: [], ...more });
/** What a visitor's logbook would hold, by way of the real reader. */
const shelve = (all, complain = () => {}) => readLogbook(all, complain);
const slugs = (cards) => cards.map(({ slug }) => slug);

test("a published note appears on its own, and undated and future notes do not", async () => {
  const all = [doc("new"), doc("later", { publishedAt: "2999-01-01T00:00:00Z" }), doc("undated", { publishedAt: undefined })];
  assert.deepEqual(slugs(await shelve(all)), ["slug-new"]);
  assert.ok(slugs(board(await shelve(all))).includes("slug-new"), "and on the board, with no code changed");
  for (const slug of ["slug-later", "later", "../etc"]) assert.equal(await readEntry(slug, all), null, slug);
  assert.equal((await readEntry("slug-new", all)).title, "Note new");
});

test("a note already published before the logbook grew still shows, on the board while it is nearly empty", async () => {
  const old = { id: "faf8-old", slug: "faf8-old", updatedAt: "2026-07-14T06:11:44Z", publishedAt: "2026-07-14T06:03:18Z", title: "Welcome", body: "Hi and welcome ", category: "Observations", color: "parchment", tags: ["reading"] };
  const all = await shelve([old]);
  assert.deepEqual(slugs(board(all)), ["faf8-old"]); assert.equal(pad(all).length, 0, "and not twice");
  assert.deepEqual(board(all)[0].tags, ["reading"]); assert.equal(board(all)[0].category, "Observations");
  const grown = await shelve([old, ...["a", "b", "c"].map((id) => doc(id))]);
  assert.ok(!slugs(board(grown)).includes("faf8-old")); assert.deepEqual(slugs(pad(grown)), ["faf8-old"], "it moves to the pad when there are fuller notes");
  assert.deepEqual([board([]), pad([]), browse([], {}).cards], [[], [], []], "an empty logbook is empty, not broken");
});

test("one entry carries everything a note can hold", async () => {
  const text = "Hello.\n\n![A graph](/uploads/graph-800x600.webp \"Fig 1\")\n\n```python\nprint(1)\n```\n\n```diagram loop\nAsk\nAct\n```\n\n![missing file](https://elsewhere.test/a.png)";
  const rich = doc("rich", { category: "Systems", tags: ["RAG", "Tools", "rag"], featured: true, experiment: "spam", related: ["slug-other", "gone"], picture: { src: "/uploads/graph-800x600.webp", alt: "A graph" }, text });
  const dataset = [rich, doc("other")], entry = await readEntry("slug-rich", dataset);
  assert.deepEqual(entry.content.map(({ _type }) => _type), ["block", "image", "code", "diagram"], "what cannot be read is skipped");
  assert.equal(entry.content[1].width, 800);
  assert.deepEqual([entry.category, entry.tags, entry.featured, entry.experiment, entry.related], ["Systems", ["rag", "tools"], true, "spam", ["slug-other", "gone"]]);
  assert.equal(entry.updated, "2026-03-02T10:00:00Z");
  assert.equal(entry.picture.alt, "A graph");
  const all = await shelve(dataset);
  assert.deepEqual(relatives(all, entry).map(({ slug }) => slug), ["slug-other"]);
  assert.deepEqual(slugs(relatives(all, all.find(({ slug }) => slug === "slug-other"))), ["slug-rich"], "the string can be followed back");
});

test("a bad note is left out and named, and never takes the others with it", async () => {
  const said = [];
  const all = await shelve([doc("good"), doc("bad", { slug: "../etc" }), doc("empty", { title: "", body: "" }), doc("twin", { slug: "slug-good", publishedAt: "2026-01-01T00:00:00Z" })], (problem) => said.push(problem));
  assert.deepEqual(slugs((all)), ["slug-good"]);
  assert.equal(said.length, 3);
  for (const junk of [null, 3, {}, { _id: "a" }, { _id: "a", title: "b", publishedAt: "soon" }]) assert.ok("problem" in check(junk));
  assert.equal(new Set(slugs(all)).size, all.length);
});

test("only safe links and this site's own pictures are shown", () => {
  for (const href of ["https://a.b", "mailto:a@b.c", "/research", "#pool"]) assert.equal(safeLink(href), href);
  for (const href of ["javascript:alert(1)", "data:text/html,x", "//evil.test", "", null]) assert.equal(safeLink(href), undefined);
  assert.equal(whole({ ...doc("p"), _id: "p", slug: "p", content: [{ _type: "image", src: "https://evil.test/a.png" }] }).content.length, 0);
});

const many = async (n) => shelve(Array.from({ length: n }, (_, i) => doc(`n${i}`, { publishedAt: new Date(Date.UTC(2025, 0, 1) + i * 3600000).toISOString(), title: i % 50 ? `Trial ${i}` : `Résumé of trial ${i}`, category: ["Learning", "Systems", "Observations"][i % 3], tags: [i % 2 ? "odd" : "even", "trial"], featured: i === 3 })));

test("hundreds of notes are turned a page at a time, and each is met exactly once", async () => {
  const all = await many(600), met = [];
  let page = 1, leaf;
  do { leaf = browse(all, { page }); met.push(...slugs(leaf.cards)); assert.ok(leaf.cards.length <= ON_PAGE); page++; } while (page <= leaf.pages);
  assert.equal(met.length, 600); assert.equal(new Set(met).size, 600);
  assert.equal(met[0], "slug-n599", "newest first");
  assert.ok(JSON.stringify(browse(all, {})).length < 9000 && !("text" in leaf.cards[0]), "the full text stays on the server");
  assert.equal(browse(all, { page: 9999 }).page, leaf.pages); assert.equal(browse(all, { page: Number.NaN }).page, 1); assert.equal(browse(all, { page: -4 }).page, 1);
  const pinned = board(all);
  assert.equal(pinned.length, ON_BOARD); assert.equal(pinned[0].slug, "slug-n3", "featured first"); assert.equal(pinned[1].slug, "slug-n599");
});

test("search and filters work together, and every count is true", async () => {
  const all = await many(120);
  assert.equal(browse(all, { q: "resume" }).found, 3, "accents do not matter");
  assert.deepEqual(slugs(browse(all, { q: "WORDS n7." }).cards), ["slug-n7"], "every word, in the full text too");
  const two = await shelve([doc("in-text", { text: "A sieve.", publishedAt: "2026-05-01T00:00:00Z" }), doc("in-title", { title: "The sieve" })]);
  assert.deepEqual(slugs(browse(two, { q: "sieve" }).cards), ["slug-in-title", "slug-in-text"], "a match in the title comes first");
  assert.equal(browse(all, { q: "zzz" }).found, 0);
  for (const { name, count } of browse(all, { tag: "odd" }).categories) assert.equal(browse(all, { tag: "odd", category: name }).found, count, name);
  for (const { name, count } of browse(all, { category: "Systems" }).tags) assert.equal(browse(all, { category: "Systems", tag: name }).found, count, name);
});

test("the form offers every field, and will not take a badly formed address", () => {
  const names = FORM.map(({ name }) => name);
  for (const name of ["title", "slug", "body", "text", "category", "tags", "featured", "related", "publishedAt", "picture", "color", "experiment"]) assert.ok(names.includes(name), name);
  const address = (slug) => checkForm(FORM, doc("a", { slug })).problems.slug;
  assert.equal(address("my-note"), undefined); assert.ok(address("../etc")); assert.ok(address(""));
});

test("no part of the page counts the notes or names one of them", () => {
  for (const name of ["Logbook", "Ledger", "OpenNote", "Content"]) { const code = readFileSync(new URL(`../src/world/nexus/logbook/${name}.tsx`, import.meta.url), "utf8"); assert.doesNotMatch(code, /content\/laboratory"[^\n]*NOTES|NOTES/); }
  assert.deepEqual(FORM.find(({ name }) => name === "experiment").options.map(({ value }) => value), INVESTIGATIONS.map(({ id }) => id));
});
