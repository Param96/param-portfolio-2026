import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

import { FILING, SHELVES } from "../src/content/repositories.ts";
import { projects } from "../src/content/projects.ts";
import { dayOf, fileUnder, parseContributions, parseReadme, statistics, toRepository } from "../src/lib/github/archive.ts";
import { lookUpRepositories, namedIn, retrieveRepositories } from "../src/lib/github/chronicle.ts";
import { everyPage, getArchive } from "../src/lib/github/fetch.ts";
import { onShelf } from "../src/world/castle/archives/stacks.ts";

const text = readFileSync(new URL("../data/github-archive.json", import.meta.url), "utf8");
const archive = JSON.parse(text);
const { repositories } = archive;
const names = (list) => list.map(({ name }) => name);

const calendar = (days) => days.map(([date, level, says], i) => `<td tabindex="0" data-ix="1" data-date="${date}" id="contribution-day-component-0-${i}" data-level="${level}" class="ContributionCalendar-day"></td><tool-tip id="t${i}" for="contribution-day-component-0-${i}" popover="manual" class="sr-only">${says}</tool-tip>`).join("\n");

test("the contribution calendar is read exactly, or not at all", () => {
  const days = [["2025-01-03", 4, "1,204 contributions on January 3rd."], ["2025-01-01", 0, "No contributions on January 1st."], ["2025-01-02", 1, "1 contribution on January 2nd."], ["2025-01-04", 0, "No contributions on January 4th."]];
  assert.deepEqual(parseContributions(calendar(days), 2025, "2025-01-03"), { year: 2025, counts: [0, 1, 1204], levels: "014" });
  assert.throws(() => parseContributions("<p>Sign in</p>", 2025, "2025-12-31"));
  assert.throws(() => parseContributions(calendar([days[1], days[0]]), 2025, "2025-12-31"), /could not be read/, "a missing day");
  assert.throws(() => parseContributions(calendar([["2025-01-01", 2, "Something on January 1st."]]), 2025, "2025-12-31"), /could not be read/, "a missing count");
});

test("a README gives its opening words and sections, without its markup or code", () => {
  const readme = parseReadme("# Title\n\n![badge](x.svg)\n\nA **small** tool that [tidies](http://x) your repositories every day.\n\n```bash\n# not a heading\n```\n\n## 🚀 Setup\n\n- a list item that should not be quoted here at all.\n\n### 2. Usage\n");
  assert.deepEqual(readme, { paragraphs: ["A small tool that tidies your repositories every day."], sections: ["Setup", "Usage"] });
  assert.equal(parseReadme("# testrepo\n"), null);
});

test("every page of the list is asked for, and nothing private is kept", async () => {
  const asked = [];
  const all = await everyPage(async (page) => { asked.push(page); return Array.from({ length: page < 3 ? 100 : 7 }, (_, i) => ({ name: `${page}-${i}`, private: page === 3 && i === 0 })); });
  assert.deepEqual(asked, [1, 2, 3]);
  assert.equal(all.length, 206);
});

test("the saved archive holds every public repository and every day so far", () => {
  assert.equal(repositories.length, archive.profile.publicRepos);
  assert.equal(new Set(names(repositories)).size, repositories.length);
  for (const { year, counts, levels } of archive.years) {
    assert.equal(counts.length, levels.length);
    const last = dayOf(year, counts.length - 1);
    assert.equal(last, year === archive.years[0].year ? archive.asOf.contributions.slice(0, 10) : `${year}-12-31`);
    counts.forEach((count, i) => assert.equal(count > 0, levels[i] !== "0", `${year} day ${i}`));
  }
  assert.doesNotMatch(text, /gh[pousr]_|github_pat_|Bearer/);
  const secret = new URL("../private-evidence/unpublished-terms.txt", import.meta.url);
  if (existsSync(secret)) for (const term of readFileSync(secret, "utf8").split("\n").map((line) => line.trim()).filter(Boolean)) assert.ok(!text.toLowerCase().includes(term.toLowerCase()), "an unapproved name is in the archive");
});

test("every repository stands on a shelf, and forks are never passed off as his", () => {
  for (const repository of repositories) {
    assert.ok(repository.shelves.length, repository.name);
    assert.ok(repository.shelves.every((shelf) => shelf in SHELVES), repository.name);
    if (repository.isFork) { assert.ok(repository.forkedFrom, repository.name); assert.equal(repository.readme, null); assert.equal(repository.featured, false); }
  }
  for (const { project } of Object.values(FILING)) if (project) assert.ok(projects.some(({ slug }) => slug === project), project);
  assert.deepEqual(fileUnder({ topics: ["machine-learning"], name: "x", description: null }), ["ai"]);
  assert.deepEqual(fileUnder({ topics: [], name: "daily", description: "email rain" }), ["other"], "does not find ai inside a word");
  const bare = toRepository({ name: "new", html_url: "u", private: false, fork: false, archived: false, description: null, language: null, stargazers_count: 0, forks_count: 0, created_at: "2026-01-01", pushed_at: "2026-01-01", homepage: null }, null, undefined, null);
  assert.deepEqual([bare.quiet, bare.description, bare.describedBy], [true, null, null]);
});

test("the bookcase holds every repository, and the statistics are counted from the records", () => {
  const shelved = Object.keys(SHELVES).map((shelf) => onShelf(repositories, shelf));
  assert.deepEqual([...new Set(shelved.flatMap(names))].sort(), names(repositories).sort());
  for (const books of shelved) {
    const plain = books.findIndex(({ featured }) => !featured);
    if (plain >= 0) assert.ok(books.slice(plain).every(({ featured }) => !featured), "featured books come first");
  }
  const stats = statistics(archive);
  assert.equal(stats.stars, repositories.reduce((sum, repository) => sum + repository.stars, 0));
  for (const { name, count } of stats.languages) assert.equal(repositories.filter(({ language }) => language === name).length, count);
});

test("Sir Quillion answers from the records, or says nothing", () => {
  const titles = (question) => lookUpRepositories(question, archive)?.facts.flatMap(({ title }) => title ?? []);
  assert.ok(titles("Which AI repositories has Param built?").includes("AI-Verification-Agent"));
  assert.ok(titles("Show his Python repositories").every((title) => repositories.find(({ name }) => name === title).language === "Python"));
  assert.deepEqual(titles("Which repositories have live demos?").sort(), names(repositories.filter(({ demo }) => demo)).sort());
  assert.deepEqual(titles("tell me about learning-agent"), ["learning-agent"]);
  assert.ok(titles("Which repositories have the most stars?").length);
  assert.ok(titles("What has he updated recently?").length);
  for (const question of ["What is his password?", "Who won the cricket?", ""]) assert.equal(lookUpRepositories(question, archive), null, question);
  assert.deepEqual(names(namedIn("Try learning-agent and Jarvis.", repositories)).sort(), ["Jarvis", "learning-agent"]);
  assert.ok(retrieveRepositories("What does the daily bot do?", archive).some(({ id }) => id === "repository-daily-bot"));
});

test("when GitHub cannot be reached, the saved copy is shown and labelled", async (t) => {
  t.mock.method(console, "warn", () => {});
  t.mock.method(globalThis, "fetch", async () => new Response("rate limited", { status: 403 }));
  const offline = await getArchive();
  assert.deepEqual(offline.saved, { repositories: true, contributions: true });
  assert.deepEqual(offline.asOf, archive.asOf);
  assert.equal(offline.repositories.length, repositories.length);
});
