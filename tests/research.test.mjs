import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";

import { initiative, researchInterests, roles } from "../src/content/profile.ts";
import { projects } from "../src/content/projects.ts";
import { agent, interests, manuscript, notebook, placement, standing } from "../src/content/research.ts";

const said = JSON.stringify([interests, manuscript, notebook, standing]);
const halls = readFileSync(new URL("../src/world/library/Halls.tsx", import.meta.url), "utf8");

test("the library is painted for every hour, and stays small", () => {
  for (const kind of ["nave", "navetall", "plaster", "ledge", "hearth", "hearthtall"]) for (const time of ["dawn", "day", "dusk", "night"]) {
    const file = new URL(`../public/world/${kind}-${time}.webp`, import.meta.url);
    assert.ok(existsSync(file), `${kind}-${time} is missing`);
    assert.ok(statSync(file).size < 420 * 1024, `${kind}-${time} is too heavy`);
  }
});

test("only the recorded interests are listed, and each says where it shows", () => {
  assert.deepEqual(interests.map(({ title }) => title), researchInterests);
  for (const { title, shows } of interests) {
    assert.ok(shows.length, `${title} has nothing to show`);
    for (const { href } of shows) {
      if (href.startsWith("/projects#")) assert.ok(projects.some(({ slug }) => href === `/projects#${slug}`), href);
      else assert.ok(halls.includes(`id="${href.slice(1)}"`), href);
    }
  }
});

test("the initiative keeps its CERT-In backing, and nothing stronger", () => {
  const text = JSON.stringify(manuscript);
  assert.match(text, /backed by CERT-In/);
  assert.ok(text.includes(initiative.role));
  assert.ok(text.includes(initiative.work));
  assert.ok(roles.find(({ id }) => id === "cybersecurity-research").summary.includes(initiative.work));
  assert.doesNotMatch(initiative.work, /\d/);
  assert.doesNotMatch(said + halls, /CERT-In[- ](certified|approved|operated)|government[- ]approved|certified by CERT-In/i);
});

test("nothing is written up as a finding", () => {
  assert.equal(standing.at(-1).kind, "Completed research");
  assert.equal(standing.at(-1).holds.length, 0);
  assert.equal(notebook.status, agent.status);
  assert.match(JSON.stringify(notebook), /no accuracy figures/i);
  assert.doesNotMatch(said, /\d+(\.\d+)?\s?%|state[- ]of[- ]the[- ]art|enterprise|peer[- ]reviewed/i);
});

test("no part of a record is empty", () => {
  for (const { passages } of [manuscript, notebook]) for (const { heading, text, list, terms } of passages) assert.ok(text?.trim() || list?.length || terms?.length, heading);
});

test("the library has its own way out, with the real résumé and every footer sign", () => {
  const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  assert.match(read("components/PublicLayoutWrapper.tsx"), /pathname === "\/research" \? <LibraryFooter \/>/);
  const footer = read("world/library/LibraryFooter.tsx");
  assert.match(footer, /href="\/resume\.pdf" download="Param_Patel_Resume\.pdf"/);
  assert.match(footer, /<Signpost \/>/);
  assert.match(footer, /<Farewell /);
});

test("the internship has a place of its own, in the approved words only", () => {
  const { title, organisation, tenure, summary, duties } = roles.find(({ id }) => id === "daten-and-wissen");
  assert.deepEqual(placement, { title, organisation, tenure, summary, duties });
  assert.ok(halls.indexOf('id="appointment"') < halls.indexOf('id="archives"'));
  assert.ok(standing.some(({ href }) => href === "#appointment"));
});
