import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as blocks from "../src/components/Blocks.tsx";
import { fits, textOf, toDoc } from "../src/admin/shape.ts";
import { passages } from "../src/content/stories.ts";
import { countries, lay, suits, where } from "../src/content/travels.ts";
import { readWriting, sizeOf, spans, wordsOf, writeSpans } from "../src/content/writing.ts";
import { asDesk, asFile, carryOut, find, versionOf } from "../src/lib/cms/desk.ts";
import { check, KINDS, kindOf, slugFrom } from "../src/lib/cms/kinds.ts";
import { rowsOf } from "../src/lib/cms/rows.ts";
import { fromHere } from "../src/lib/cms/sameSite.ts";
import { readWebp } from "../src/lib/cms/webp.ts";

const root = new URL("../", import.meta.url), read = (file) => readFileSync(new URL(file, root), "utf8");
const Blocks = blocks.default.default ?? blocks.default;
const html = (text) => renderToStaticMarkup(createElement(Blocks, { blocks: readWriting(text), parts: { code: ({ code }) => createElement("pre", null, code) } }));
const real = () => asDesk((file) => (existsSync(new URL(file, root)) && !file.includes("drafts") ? JSON.parse(read(file)) : null));
const article = (more = {}) => ({ title: "A new story", slug: "a-new-story", text: "Words.", category: "Thoughts", tags: [], publishedAt: "2026-12-01T00:00:00.000Z", ...more });
const NEW = "new-abc123def";

test("the signs turn into the right marks, and nothing typed becomes HTML", () => {
  assert.equal(html("A **bold *both*** and *slanted* word, `a*b*c` and ~~gone~~."), "<p>A <strong>bold </strong><strong><em>both</em></strong> and <em>slanted</em> word, <code>a*b*c</code> and <del>gone</del>.</p>");
  assert.equal(html("5 * 3 * 2, a ** b and \\*not slanted\\*"), "<p>5 * 3 * 2, a ** b and *not slanted*</p>");
  assert.equal(html("See [the **code**](https://a.b/c_(d)) or [here](/blog)."), '<p>See <a href="https://a.b/c_(d)" target="_blank" rel="noopener noreferrer">the <strong>code</strong></a> or <a href="/blog">here</a>.</p>');
  assert.equal(html("<script>alert(1)</script> [x](javascript:alert(1))"), "<p>&lt;script&gt;alert(1)&lt;/script&gt; x</p>");
  assert.equal(html("- one\n  - deeper\n- two\n\n1. first\n2. second"), "<ul><li>one<ul><li>deeper</li></ul></li><li>two</li></ul><ol><li>first</li><li>second</li></ol>");
  assert.equal(html("## Part\ntext\nsame paragraph\n\n> said\n> twice"), "<h2>Part</h2><p>text<br/>same paragraph</p><blockquote>said<br/>twice</blockquote>");
  assert.equal(html("```js\n**not bold**\n```"), "<pre>**not bold**</pre>");
  assert.deepEqual(spans("**never closed"), [{ text: "**never closed" }]);
});

test("pictures, boxes, videos and diagrams are read, with the picture's size from its name", () => {
  const [image, box, film, diagram] = readWriting('![A cat](/uploads/cat-abc-800x600.webp "Fig 1")\n\n> [!tip] Look\n> twice\n\n@video https://youtu.be/dQw4w9WgXcQ\n\n```diagram loop\nAsk\nAct\ncaption: Round\n```');
  assert.deepEqual(image, { _type: "image", src: "/uploads/cat-abc-800x600.webp", alt: "A cat", caption: "Fig 1", width: 800, height: 600 });
  assert.deepEqual([box.type, box.text, film.url], ["tip", "Look\ntwice", "https://youtu.be/dQw4w9WgXcQ"]);
  assert.deepEqual([diagram.steps, diagram.loop, diagram.caption], [["Ask", "Act"], true, "Round"]);
  assert.deepEqual(sizeOf("/project-images/pactify.webp"), {});
  assert.equal(wordsOf(readWriting("## A\n\nb **c**")), "A\n\nb c");
});

test("everything on the site now passes its own form, unchanged", () => {
  const desk = real();
  for (const kind of KINDS) for (const entry of desk.published[kind.id]) {
    const { entry: kept, problems } = check(kind.fields, entry), { id, slug, updatedAt, ...rest } = entry, { slug: _, ...same } = kept;
    assert.deepEqual({ ...problems, ...kind.also?.({ ...kept, id, slug }) }, {}, `${kind.id} ${id ?? slug}`);
    for (const [name, value] of Object.entries(rest)) assert.deepEqual(same[name], value, `${kind.id} ${id ?? slug}: ${name}`);
  }
  assert.ok(desk.published.projects.length >= 6 && desk.published.site.length === 1);
});

test("a draft is kept apart, and publishing puts it in its place", () => {
  const desk = real(), kind = kindOf("articles"), before = desk.published.articles.length;
  const saved = carryOut(desk, { act: "save", kind: "articles", key: NEW, entry: { title: "Half" }, version: "none" });
  assert.ok(saved.ok); assert.deepEqual([saved.kinds, saved.drafts], [[], true]);
  assert.equal(desk.published.articles.length, before, "nothing public has changed"); assert.doesNotMatch(asFile(desk, "articles"), /Half/);
  assert.equal(rowsOf(desk, kind)[0].status, "Draft");
  const early = carryOut(desk, { act: "publish", kind: "articles", key: NEW, entry: { title: "Half" } });
  assert.equal(early.ok, false); assert.ok(early.problems.text && early.problems.slug && early.problems.category);
  const done = carryOut(desk, { act: "publish", kind: "articles", key: NEW, entry: article() }, new Date("2026-12-28T10:00:00Z"));
  assert.ok(done.ok); assert.equal(desk.drafts.length, 0); assert.equal(desk.published.articles.length, before + 1);
  assert.equal(desk.published.articles[0].slug, "a-new-story", "newest first");
  assert.equal(find(desk, kind, done.key).published.updatedAt, "2026-12-28T10:00:00.000Z");
});

test("an address stays as it was, and is never shared", () => {
  const desk = real(), [first] = desk.published.articles, entry = { ...first, slug: "somewhere-else", title: "Renamed" };
  assert.ok(carryOut(desk, { act: "publish", kind: "articles", key: first.id, entry }).ok);
  assert.deepEqual([desk.published.articles[0].slug, desk.published.articles[0].id, desk.published.articles[0].title], [first.slug, first.id, "Renamed"]);
  assert.ok(carryOut(desk, { act: "publish", kind: "articles", key: NEW, entry: article({ slug: first.slug.toUpperCase() }) }).problems.slug);
});

test("words changed in another window are never written over", () => {
  const desk = real(), { slug: key } = desk.published.projects[4], { now } = find(desk, kindOf("projects"), key), version = versionOf(now);
  assert.ok(carryOut(desk, { act: "publish", kind: "projects", key, entry: { ...now, title: "First" }, version }).ok);
  const late = carryOut(desk, { act: "publish", kind: "projects", key, entry: { ...now, title: "Second" }, version });
  assert.deepEqual([late.ok, late.status], [false, 409]); assert.equal(desk.published.projects[4].title, "First");
});

test("what other pages are built on cannot be taken down or emptied", () => {
  const desk = real();
  for (const kind of KINDS) for (const key of kind.kept ?? []) {
    assert.ok(find(desk, kind, key).published, `${kind.id} ${key} exists`);
    assert.equal(carryOut(desk, { act: "unpublish", kind: kind.id, key }).ok, false, key);
  }
  const agent = find(desk, kindOf("projects"), "ai-verify-agent").now;
  assert.ok(carryOut(desk, { act: "publish", kind: "projects", key: "ai-verify-agent", entry: { ...agent, details: agent.details.slice(1) } }).problems.details);
  assert.equal(carryOut(desk, { act: "unpublish", kind: "site", key: "text" }).ok, false);
  assert.ok(carryOut(desk, { act: "unpublish", kind: "projects", key: "pactify" }).ok); assert.equal(desk.drafts[0].key, "pactify");
  assert.ok(carryOut(desk, { act: "publish", kind: "projects", key: "pactify", entry: desk.drafts[0].entry }).ok, "and it can go back"); assert.equal(desk.drafts.length, 0);
});

test("moving, throwing away and unknown orders", () => {
  const desk = real(), names = () => desk.published.projects.map(({ slug }) => slug), [a, b] = names();
  assert.ok(carryOut(desk, { act: "down", kind: "projects", key: a }).ok); assert.deepEqual(names().slice(0, 2), [b, a]);
  assert.equal(carryOut(desk, { act: "up", kind: "projects", key: b }).ok, false);
  assert.ok(carryOut(desk, { act: "save", kind: "projects", key: a, entry: { title: "Try" } }).ok); assert.ok(carryOut(desk, { act: "discard", kind: "projects", key: a }).ok);
  assert.notEqual(find(desk, kindOf("projects"), a).now.title, "Try");
  for (const order of [{ act: "publish", kind: "nothing", key: NEW }, { act: "publish", kind: "articles", key: "../../etc" }, { act: "up", kind: "articles", key: NEW }]) assert.equal(carryOut(desk, order).ok, false);
});

test("the form turns away what the site must not hold", () => {
  const { fields } = kindOf("articles"), wrong = (more) => check(fields, article(more)).problems;
  assert.deepEqual(wrong({}), {});
  assert.ok(wrong({ text: "A \u2014 b" }).text); assert.ok(wrong({ text: "[x](javascript:alert)" }).text); assert.ok(wrong({ text: "![x](https://evil.test/a.png)" }).text); assert.ok(wrong({ text: "![](/uploads/a-1x1.webp)" }).text);
  assert.ok(wrong({ text: "```js\nnever closed" }).text); assert.ok(wrong({ text: "```diagram\nA\nB\n```" }).text, "articles have no diagrams");
  assert.ok(wrong({ cover: { src: "/uploads/../../x.webp", alt: "x" } }).cover); assert.ok(wrong({ cover: { src: "/uploads/a-1x1.webp" } }).cover); assert.ok(wrong({ category: "Else" }).category);
  assert.equal("extra" in check(fields, article({ extra: 1, id: "x" })).entry, false);
  const links = (github) => check(kindOf("site").fields, { links: { github } }).problems["links.github"];
  assert.ok(links("javascript:alert(1)") && links("http://a.b") && !links("https://github.com/x"));
  assert.equal(slugFrom("Why my Café isn’t a Website!"), "why-my-cafe-isnt-a-website");
});

test("a picture is measured from its own bytes, and one with hidden details is noticed", () => {
  const chunk = (name, body) => { const head = Buffer.alloc(8); head.write(name, 0, "latin1"); head.writeUInt32LE(body.length, 4); return Buffer.concat([head, body, Buffer.alloc(body.length % 2)]); };
  const webp = (...chunks) => { const body = Buffer.concat(chunks), head = Buffer.alloc(12); head.write("RIFF", 0, "latin1"); head.writeUInt32LE(body.length + 4, 4); head.write("WEBP", 8, "latin1"); return Buffer.concat([head, body]); };
  const x = Buffer.alloc(10); x.writeUIntLE(799, 4, 3); x.writeUIntLE(599, 7, 3);
  assert.deepEqual(readWebp(webp(chunk("VP8X", x), chunk("ALPH", Buffer.alloc(9)))), { width: 800, height: 600, tagged: false });
  assert.equal(readWebp(webp(chunk("VP8X", x), chunk("EXIF", Buffer.alloc(20)))).tagged, true);
  assert.equal(readWebp(Buffer.from("<svg onload=alert(1)>".padEnd(60))), null);
});

test("only an administrator, on this site, can change anything", () => {
  const from = (headers) => fromHere(new Request("https://parampatel.in/api/admin/content", { method: "POST", headers }));
  assert.equal(from({ origin: "https://parampatel.in", host: "parampatel.in" }), true);
  assert.equal(from({ origin: "https://evil.test", host: "parampatel.in" }), false); assert.equal(from({ host: "parampatel.in" }), false);
  const files = readdirSync(new URL("src/app", root), { recursive: true }).filter((file) => /^(api\/)?admin\/.*(route|page)\.tsx?$/.test(file));
  assert.ok(files.length >= 10); assert.match(read("src/lib/cms/answer.ts"), /admin = await administrator\(\);\s+if \(!admin\) return no\("Not allowed\.", 401\);\s+if \(!fromHere/);
  for (const file of files) { const code = read(`src/app/${file}`), handlers = code.match(/export (default )?async function/g).length; assert.equal(code.match(/await (administrator|mayChange)\(/g).length, handlers, `${file} asks who it is, every time`); }
  assert.match(read("src/proxy.ts"), /"\/admin\(\.\*\)"/);
});

test("no public page can reach the drafts", () => {
  const files = readdirSync(new URL("src", root), { recursive: true }).filter((file) => /\.tsx?$/.test(file) && !/_archive|^admin\/|^app\/(api\/)?admin\/|^app\/api\/cron\/|^lib\/cms\//.test(file));
  for (const file of files) assert.doesNotMatch(read(`src/${file}`), /lib\/cms\/(store|desk|archive|audit|db)"|sanity/i, file);
  const live = read("src/lib/cms/live.ts"); assert.match(live, /select published from entries where kind = \$\{kind\} and published is not null and archived_at is null/); assert.doesNotMatch(live, /select [^`]*draft/);
  assert.doesNotMatch(read("package.json"), /sanity/i);
});

test("the visual editor gives back exactly the blocks it was given", () => {
  const rich = ["## A *heading*\n\nSome **bold *both*** words, `a*b` and [a **link**](/blog).\nSecond line.", "- one\n  1. deeper\n  2. again\n- two\n\n> said\n> twice", "| A | **B** |\n| --- | --- |\n| 1 \\| 2 | [x](https://a.b) |\n| | end |", '![A cat](/media/cat-1x1.webp "Fig")\n\n> [!tip] Look\n> twice\n\n@video https://youtu.be/dQw4w9WgXcQ\n\n```diagram loop\nAsk\nAct\n```\n\n```py a.py\nprint(1)\n```', "1\\. not a list\n\n\\# not a heading \\*here\\*"];
  const real = ["articles", "notes", "research"].flatMap((id) => JSON.parse(read(`content/${id}.json`)).flatMap(({ text }) => text ?? []));
  for (const text of [...rich, ...real]) { assert.ok(fits(text), text.slice(0, 60)); assert.deepEqual(readWriting(textOf(toDoc(readWriting(text)))), readWriting(text)); }
  assert.match(html(rich[2]), /<th scope="col">A<\/th>.*<td>1 \| 2<\/td><td><a href="https:\/\/a\.b"/); assert.equal(html("a | b\n| c |"), "<p>a | b<br/>| c |</p>", "a line of text is not a table");
  assert.equal(writeSpans([{ text: "a " }, { text: " b ", marks: ["strong"] }, { text: "*" }]), "a  **b** \\*");
});

test("a result marked as measured or simulated needs its evidence, and a journey needs a photograph", () => {
  const kind = kindOf("experiments"), [first] = JSON.parse(read("content/experiments.json")), wrong = (observed) => kind.also(check(kind.fields, { ...first, observed }).entry).observed;
  for (const proof of ["Measured", "Simulated"]) { assert.match(wrong([{ text: "x", proof }]), /needs its evidence/); assert.equal(wrong([{ text: "x", proof, evidence: "run.log" }]), undefined); }
  assert.ok(check(kind.fields, { ...first, observed: [{ text: "x", proof: "Certain" }] }).problems.observed);
  const travels = kindOf("travels"), trip = (more) => { const { entry, problems } = check(travels.fields, { title: "T", slug: "t", destination: "D", country: "C", intro: "I", pages: [{ story: "S" }], ...more }); return { ...travels.also({ pages: [], ...entry }), ...problems }; };
  assert.ok(trip({}).pages); assert.deepEqual(trip({ pages: [{ photos: [{ src: "/media/a.webp", alt: "A" }] }, { photos: [] }] }), {});
  assert.match(trip({ pages: [{ photos: [{ src: "/media/a.webp" }] }] }).pages, /Photograph 1/); assert.ok(trip({ pages: [{ photos: [{ src: "https://evil.test/a.webp", alt: "A" }] }] }).pages);
});

test("a journey is laid out from its photographs, and nothing is made up for it", () => {
  const photo = (n, more) => ({ src: `/media/${n}.webp`, alt: `${n}`, width: 3, height: 2, ...more }), one = (more) => ({ id: "a", slug: "a", title: "A", destination: "Delhi", country: "India", intro: "I", pages: [{ photos: [photo(1)] }], ...more });
  assert.deepEqual([[1], [1, 2], [1, 2, 3], [1, 2, 3, 4, 5]].map((all) => suits(all.map((n) => photo(n)))), ["full", "pair", "editorial", "masonry"]); assert.equal(suits([photo(1, { height: 5 })]), "polaroid");
  const [last, first] = lay([one({ slug: "b", pages: [{ story: "One.\n\nTwo.", photos: [photo(1)] }, { layout: "polaroid", photos: [photo(2), photo(3)] }] }), one({ featured: true }), one({ pages: [{ story: "No photographs" }] })]).reverse();
  assert.deepEqual([first.slug, last.slug, last.count, last.cover.src, last.sheets[0].story, last.sheets[1].layout, last.sheets[1].photos.map(({ at }) => at)], ["a", "b", 3, "/media/1.webp", ["One.", "Two."], "polaroid", [1, 2]]);
  assert.equal(where(one({})), "Delhi, India"); assert.equal(where({ destination: "Delhi, India", country: "India" }), "Delhi, India");
  assert.deepEqual(countries(Array.from({ length: 5 }, (_, i) => ({ country: `C${i}` }))), []); assert.deepEqual(countries(Array.from({ length: 6 }, (_, i) => ({ country: i ? "India" : "Nepal" }))), ["Nepal", "India"]);
  const [told] = passages([], [], [first]); assert.deepEqual([told.slug, told.quote], ["travels/a", "I"]); assert.match(told.text, /travel journal.*Delhi, India, with 1 photograph\./);
});
