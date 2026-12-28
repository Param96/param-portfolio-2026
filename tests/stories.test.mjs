import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { categories, EVERYTHING, find, formOf, gather, headings, layOut, openFor, passages, readNext, safeLink, SEARCH_FROM, shelve, tagsOf, toRead, video, wantsContents, wantsStories } from "../src/content/stories.ts";
import { FINDINGS, useHaven } from "../src/world/haven/findings.ts";
import { keeperInstruction, placeFor } from "../src/world/kingdom/voice.ts";
import { readJournal, readShelves } from "../src/content/published.ts";

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const raw = (slug, more = {}) => ({ _id: slug, slug, title: `Title ${slug}`, publishedAt: "2026-07-14T05:31:19Z", category: "Thoughts", tags: ["design"], summary: "A summary.", readingTime: 2, ...more });
const block = (text, style = "normal") => ({ _type: "block", style, children: [{ text }] });

test("an article keeps its title, date, summary, labels, picture, time and address", () => {
  const [story] = shelve([raw("one", { coverImageUrl: "/uploads/x-10x10.webp", coverAlt: "A door", isFeatured: true })]);
  assert.deepEqual({ ...story, text: "" }, { id: "one", slug: "one", title: "Title one", publishedAt: "2026-07-14T05:31:19Z", category: "Thoughts", tags: ["design"], summary: "A summary.", minutes: 2, featured: true, cover: { src: "/uploads/x-10x10.webp", alt: "A door" }, text: "" });
  assert.deepEqual(shelve([raw("no title", { title: " " }), raw("bad slug!"), null, 4, "x"]), []);
  assert.deepEqual(shelve(null), []);
  assert.equal(shelve([raw("bare", { category: null, tags: null, summary: "", readingTime: 0 })])[0].summary, null, "nothing is made up for a missing summary");
});

test("the featured article is on the table, or else the newest, and nothing is lost", () => {
  const all = shelve([raw("new"), raw("starred", { isFeatured: true }), raw("old")]);
  assert.equal(layOut(all).table.slug, "starred");
  assert.deepEqual(layOut(all).shelf.map(({ slug }) => slug), ["new", "old"]);
  assert.equal(layOut(shelve([raw("only")])).table.slug, "only");
  assert.deepEqual(layOut([]), { table: null, shelf: [] });
  assert.equal(SEARCH_FROM, 4);
  assert.equal(formOf({ slug: "one" }), formOf({ slug: "one" }));
});

test("search looks at titles and text, and filters combine", () => {
  const all = shelve([raw("a", { title: "On Café doors", text: "hinges and rain" }), raw("b", { category: "Design", tags: ["design", "process"] }), raw("c", { text: "It isn't finished" })]);
  const slugs = (wish) => find(all, { ...EVERYTHING, ...wish }).map(({ slug }) => slug);
  assert.deepEqual(slugs({}), ["a", "b", "c"]);
  assert.deepEqual(slugs({ words: "cafe HINGES" }), ["a"]);
  assert.deepEqual(slugs({ words: "isnt" }), ["c"]);
  assert.deepEqual(slugs({ tag: "process", category: "Design" }), ["b"]);
  assert.deepEqual(slugs({ tag: "process", category: "Thoughts" }), []);
  assert.deepEqual(categories(all), ["Thoughts", "Design"]);
  assert.deepEqual(tagsOf(all), ["design", "process"]);
});

test("the title is printed once and no other word is touched", () => {
  const content = [block("My  Title", "h1"), block("First."), block(""), block("Part", "h2"), block("Second."), { _type: "image", src: "x" }];
  assert.deepEqual(toRead(content, "My title"), [content[1], content[3], content[4], content[5]]);
  assert.deepEqual(toRead([block("Another heading", "h1"), block("x")], "My title").length, 2);
  assert.deepEqual(toRead(undefined, "x"), []);
});

test("headings get addresses of their own, and contents respect the author's switch", () => {
  const found = [...headings([block("Why bother?", "h2"), block("text"), block("Why bother", "h3"), block("…", "h2")]).values()];
  assert.deepEqual(found.map(({ id, deep }) => [id, deep]), [["why-bother", false], ["why-bother-2", true], ["part", false]]);
  assert.equal(wantsContents(found, true), true);
  assert.equal(wantsContents(found, undefined), true);
  assert.equal(wantsContents(found, false), false);
  assert.equal(wantsContents(found.slice(1), true), false);
});

test("what to read next follows the author's choice and never repeats the article", () => {
  const all = shelve(["a", "b", "c", "d"].map((slug) => raw(slug)));
  assert.deepEqual(readNext([{ slug: "d" }, { slug: "a" }, null], all, "a").map(({ slug }) => slug), ["d", "b"]);
  assert.deepEqual(readNext(null, all.slice(0, 1), "a"), []);
});

test("links and videos in an article are safe", () => {
  assert.equal(safeLink("javascript:alert(1)"), null);
  assert.equal(safeLink("//evil.example"), null);
  assert.equal(safeLink("/projects"), "/projects");
  assert.equal(video("https://youtu.be/dQw4w9WgXcQ").embed, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
  assert.equal(video("https://example.com/watch?v=dQw4w9WgXcQ"), null);
});

test("drafts and future writing stay private", async () => {
  const article = (id, more = {}) => ({ id, slug: id, title: id, text: "Words.", tags: [], publishedAt: "2026-01-01T00:00:00Z", ...more });
  assert.deepEqual((await readShelves([article("out"), article("later", { publishedAt: "2999-01-01T00:00:00Z" }), article("undated", { publishedAt: undefined })])).map(({ id }) => id), ["out"]);
  const leaf = (id, more = {}) => ({ id, body: "Words.", writtenAt: "2026-01-01T00:00:00Z", ...more });
  assert.deepEqual((await readJournal([leaf("out"), leaf("later", { writtenAt: "2999-01-01T00:00:00Z" }), leaf("empty", { body: "" })])).map(({ id }) => id), ["out"]);
});

test("the journal holds only entries that were written, and says so when there are none", async () => {
  assert.deepEqual(gather([]), []);
  assert.deepEqual(gather([{ _id: "a", body: " " }, { body: "no id" }]), []);
  assert.deepEqual(gather([{ _id: "a", body: "Words.", story: { slug: "s", title: "T" } }])[0].story, { slug: "s", title: "T" });
  assert.match(read("world/haven/Notebook.tsx"), /Nothing is written here yet/);
});

test("Sir Quillion is given the published words, labelled as Param's", () => {
  const [card, first, second] = passages([{ slug: "s", title: "T", publishedAt: "2026-07-14T05:31:19Z", category: "Thoughts", summary: "Sum.", content: [block("T", "h1"), block("Opening line."), block("Why", "h2"), block("Because.")] }]);
  assert.match(card.text, /"T", published 14 July 2026, filed under Thoughts\. Its summary: Sum\. Its parts: Why\./);
  assert.match(first.text, /He writes: Opening line\./);
  assert.match(second.text, /the part called "Why"\. He writes: Because\./);
  assert.equal(second.quote, "Because.");
});

test("he opens the article being read, matches new ones, and reads out only published words", () => {
  const made = (slug, title, lines) => ({ slug, title, publishedAt: "2026-07-14T05:31:19Z", category: null, summary: `About ${title}.`, content: lines.map((line) => block(line)) });
  const all = passages([made("lamps", "On lamps", ["Copper lanterns hum before rain."]), made("maps", "On maps", ["A river is a poor border."])]);
  assert.equal(openFor(all, "Do copper lanterns hum?").quote.quote, "Copper lanterns hum before rain.");
  assert.equal(openFor(all, "What is his newest article about?").quote.slug, "lamps");
  assert.equal(openFor(all, "What is this about?", "maps").quote.slug, "maps");
  assert.equal(openFor(all, "What does he study?").quote, null, "a question about something else is left to the other records");
  assert.ok(openFor(all, "hello", "maps").entries.some(({ slug }) => slug === "maps"));
  assert.deepEqual(openFor([], "anything"), { entries: [], quote: null });
  assert.ok(wantsStories(false, "Has he written any articles?") && !wantsStories(false, "What does he study?") && wantsStories(true, "hello"));
  assert.match(keeperInstruction("[article] x", "journal"), /say it is from his article/);
  assert.doesNotMatch(keeperInstruction("[project] x", "home"), /THE ARTICLES/);
  assert.deepEqual(placeFor("He says copper lanterns hum before rain.", all).href, "/blog/lamps");
});

test("the page has one 3D scene, fetched late, and it rests with the rest of the world", () => {
  const folder = new URL("../src/world/haven/", import.meta.url), files = readdirSync(folder).filter((file) => /\.tsx?$/.test(file));
  assert.deepEqual(files.filter((file) => /from "(three|@react-three)/.test(read(`world/haven/${file}`))), ["Embers.tsx"]);
  assert.match(read("world/haven/Campfire.tsx"), /dynamic\(\(\) => import\("\.\/Embers"\), \{ ssr: false \}\)/);
  assert.match(read("world/haven/Embers.tsx"), /whileVisible\(/);
});

test("every secret has a hint, and the firefly one needs all five", () => {
  for (const { title, hint, text } of Object.values(FINDINGS)) assert.ok(title && hint && text);
  const haven = useHaven.getState();
  for (const i of [0, 1, 1, 2, 3]) haven.light(i);
  assert.ok(!useHaven.getState().found.includes("constellation"));
  haven.light(4);
  assert.ok(useHaven.getState().found.includes("constellation"));
  haven.knock(); haven.knock();
  assert.ok(!useHaven.getState().found.includes("owl"));
  haven.knock();
  assert.ok(useHaven.getState().found.includes("owl"));
});

test("the clearing is painted for every hour", () => {
  for (const kind of ["woods", "woodstall", "parting", "partingtall", "glade", "ferns"]) for (const time of ["dawn", "day", "dusk", "night"]) assert.ok(existsSync(new URL(`../public/world/${kind}-${time}.webp`, import.meta.url)), `${kind}-${time}`);
});
