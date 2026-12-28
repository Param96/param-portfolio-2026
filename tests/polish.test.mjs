import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { SCENES } from "../src/lib/arrival.ts";
import * as track from "../src/lib/track.ts";
import { generateProjectsJsonLd, pageMetadata, socialImage } from "../src/lib/seo.ts";
import { projects } from "../src/content/projects.ts";
import { undashed } from "../src/lib/github/archive.ts";

const { startTracking, whenTracking } = track, analytics = track.default.default ?? track.default;
const at = (path) => new URL(`../${path}`, import.meta.url), read = (path) => readFileSync(at(path), "utf8");
const TIMES = ["dawn", "day", "dusk", "night"];

test("nothing the site says contains an em dash", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "src", "data", "docs", "scripts", "tests", "README.md", "next.config.ts"], { cwd: at("."), encoding: "utf8" }).split("\n").filter((file) => file && existsSync(at(file)) && !/\.(woff2|png|ico|webp|jpg)$/.test(file));
  assert.ok(files.length > 200);
  assert.deepEqual(files.filter((file) => read(file).includes("\u2014")), []);
  assert.equal(undashed("a schedule \u2014 lints\n\nSystem\u2014an"), "a schedule, lints\n\nSystem, an");
});

test("the first screen's painting exists for every hour, and is the one the stylesheets use", () => {
  for (const [path, scenes] of Object.entries(SCENES)) for (const scene of new Set(scenes)) for (const time of TIMES) assert.ok(existsSync(at(`public/world/${scene}-${time}.webp`)), `${path} ${scene}-${time}`);
});

test("every smaller copy of a painting is there for all four hours, and really is smaller", () => {
  for (const kind of JSON.parse(read("src/lib/avif.json"))) {
    const size = (folder, type) => TIMES.reduce((sum, time) => sum + statSync(at(`public/world/${folder}${kind}-${time}.${type}`)).size, 0);
    assert.ok(size("avif/", "avif") < size("", "webp") * 0.76, kind);
  }
});

test("events seen before analytics loads are kept, in order and with their own times", () => {
  const seen = [];
  analytics.capture("first", { a: 1 });
  whenTracking(() => seen.push("identified"));
  startTracking({ capture: (event, facts, { timestamp }) => { assert.ok(timestamp instanceof Date); seen.push(event); } });
  analytics.capture("later");
  assert.deepEqual(seen, ["first", "identified", "later"]);
});

test("Clerk and PostHog stay out of the pages everybody loads", () => {
  assert.doesNotMatch(read("src/app/layout.tsx"), /clerk/i);
  for (const area of ["admin", "sign-in", "refused"]) assert.match(read(`src/app/${area}/layout.tsx`), /<AccountArea>/);
  const files = execFileSync("grep", ["-rlE", "^import [a-zA-Z{].*from ['\"]posthog-js['\"]", "src"], { cwd: at("."), encoding: "utf8" }).trim().split("\n");
  assert.deepEqual(files, ["src/lib/track.ts"], "a type only");
});

test("each page's search and sharing details agree, and only say what is known", () => {
  const { title, openGraph, twitter, alternates } = pageMetadata({ title: "Projects", description: "d", path: "/projects", image: "projects" });
  assert.deepEqual([title, openGraph.title, twitter.title, alternates.canonical], ["Projects", "Projects | Param Patel", "Projects | Param Patel", "/projects"]);
  for (const name of ["home", "projects", "research", "ai-lab", "blog", "contact"]) assert.ok(existsSync(at(`public${socialImage(name).url}`)), name);
  const items = generateProjectsJsonLd(projects).itemListElement.map(({ item }) => item);
  assert.equal(items.length, projects.length);
  for (const item of items) assert.ok(!("aggregateRating" in item) && !("review" in item) && !("award" in item));
  projects.forEach(({ status }, i) => assert.equal("creator" in items[i], !/team/i.test(status), "teammates' work is not claimed alone"));
});

test("the icons are complete, and the old one is gone", () => {
  for (const file of ["src/app/favicon.ico", "src/app/icon.svg", "src/app/apple-icon.png", "public/icons/icon-192.png", "public/icons/icon-512.png", "public/icons/maskable-512.png"]) assert.ok(existsSync(at(file)), file);
  assert.ok(!existsSync(at("src/app/icon.png")));
  assert.equal(readFileSync(at("src/app/favicon.ico")).readUInt16LE(4), 3, "16, 32 and 48 pixels");
});

test("the order in which style files load never moves a character or a light", () => {
  const css = (file) => readFileSync(new URL(`../src/world/${file}`, import.meta.url), "utf8");
  assert.doesNotMatch(css("journey/journey.css"), /^\.j-stretch > \* \{/m, "it would beat .n-light when it loads later");
  // .j-person places him absolutely, so a rule that stands him in a column has to be stronger than one class.
  assert.doesNotMatch(css("castle/archives/archives.css"), /^\s*\.a-archivist \{/m);
  assert.match(css("castle/archives/archives.css"), /^\.a-desk \.a-archivist \{[^}]*position: relative/m);
});

test("the ordinary cursor comes back in every window opened over the page", () => {
  assert.match(read("src/app/globals.css"), /\* \{\s+cursor: none !important;\s+\}[^}]*dialog:modal, dialog:modal::backdrop, dialog:modal \* \{ cursor: auto !important; \}/);
});
