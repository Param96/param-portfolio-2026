import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { GROUPS, guessing, INVESTIGATIONS, MACHINES, NOW, percent } from "../src/content/workshop.ts";
import { projects } from "../src/content/projects.ts";
import { ask } from "../src/world/kingdom/ask.ts";
import { isPrivate } from "../src/world/kingdom/story.ts";
import { explain, handOver, TRIES } from "../src/world/nexus/agents/rule.ts";

const evidence = JSON.parse(readFileSync(new URL("../data/lab-evidence.json", import.meta.url), "utf8"));
const item = (id) => INVESTIGATIONS.find((one) => one.id === id), told = (id) => JSON.stringify(item(id));
const everything = JSON.stringify([INVESTIGATIONS, GROUPS, MACHINES, NOW]);

test("the seven recorded runs are exactly what the notebooks printed", () => {
  const [spam, tree] = GROUPS;
  assert.deepEqual(spam.runs.map(({ id, accuracy, ms }) => [id, accuracy, ms]), evidence.spam.runs.map(({ layers, accuracy, ms }) => [layers.join("-"), accuracy, ms]));
  assert.deepEqual([spam.tested, spam.commonest], [evidence.spam.tested, evidence.spam.commonest]);
  assert.deepEqual(tree.runs.map(({ id, accuracy, found }) => [id, accuracy, Object.fromEntries(found.map(({ kind, share }) => [kind, share]))]), evidence.trees.runs.map(({ id, accuracy, recall }) => [id, accuracy, recall]));
  assert.deepEqual([tree.tested, tree.commonest], [evidence.trees.tested, evidence.trees.support.Low]);
  assert.equal(Object.values(evidence.trees.support).reduce((a, b) => a + b), evidence.trees.tested);
});

test("every figure in the measured experiments follows from the evidence", () => {
  const { rows, tested, accuracy, confusion } = evidence.classifier, truth = confusion.map((row) => row.reduce((a, b) => a + b));
  assert.equal(truth.reduce((a, b) => a + b), tested); assert.equal(confusion.reduce((sum, row, i) => sum + row[i], 0) / tested, accuracy);
  for (const figure of [rows.toLocaleString("en"), (rows - tested).toLocaleString("en"), `the ${tested} records`, "100%", percent(Math.max(...truth) / tested)]) assert.ok(told("perfect").includes(figure), figure);
  const [spam, tree] = GROUPS;
  for (const figure of [evidence.spam.rows.toLocaleString("en"), spam.tested.toLocaleString("en"), "98.7%", "98.6%", percent(guessing(spam)), "2.3 and 5.1"]) assert.ok(told("spam").includes(figure), figure);
  assert.equal(Math.round((spam.runs[0].accuracy - spam.runs[3].accuracy) * spam.tested), 1, "that gap is one email");
  const [slow, slower] = [...spam.runs].sort((a, b) => b.ms - a.ms); for (const run of [slow, slower]) assert.ok(run.accuracy <= spam.runs[0].accuracy);
  for (const figure of [tree.tested.toLocaleString("en"), percent(tree.runs[0].accuracy), percent(tree.runs[1].accuracy), percent(guessing(tree)), "about 1%", "about 5%"]) assert.ok(told("tree").includes(figure), figure);
  assert.ok(tree.runs[1].accuracy - tree.runs[0].accuracy > 0.06);
});

test("every experiment says what was not covered, and one that was never measured claims no measurement", () => {
  assert.equal(INVESTIGATIONS.length, 5);
  for (const { id, observed, limits, failed, learned, origin, code } of INVESTIGATIONS) {
    assert.ok(limits && failed && learned && observed.length >= 3, id);
    if (["handover", "grounded"].includes(id)) { assert.ok(!observed.some(({ proof }) => proof === "Measured"), id); assert.ok(observed.some(({ proof }) => proof === "Not tested"), id); }
    if (origin === "Coursework") assert.match(limits, /One run of each/);
    if (code) assert.match(code.href, /^https:\/\/github\.com\/Param96\//);
  }
  assert.ok(item("perfect").observed.some(({ text, proof }) => proof === "Not tested" && /real course pages/.test(text)));
  assert.match(item("perfect").limits, /backed by CERT-In\. CERT-In has not certified or approved the tool/);
});

test("nothing private is in the workshop: no employer, no findings, and nothing waiting for approval", () => {
  assert.doesNotMatch(everything + JSON.stringify(evidence), /daten|wissen|intern(ship)?\b|company|client|cgpa|\/Users\//i);
  assert.match(NOW.caution, /not a result/); assert.doesNotMatch(NOW.text + NOW.title, /\d/);
  const list = new URL("../private-evidence/unpublished-terms.txt", import.meta.url);
  if (existsSync(list)) for (const term of readFileSync(list, "utf8").split("\n").map((line) => line.trim()).filter((line) => line && !line.startsWith("#"))) assert.ok(!everything.toLowerCase().includes(term.toLowerCase()), "an unpublished name");
});

test("the handover rule does what the code of Jarvis does, faults and all", () => {
  const to = (text, from = "Triage") => handOver(text, from).to;
  assert.equal(to("Write a Python script"), "Coder"); assert.equal(to("PYTHON"), "Coder");
  assert.equal(to("What is the postcode?"), "Coder", "letters, not meaning"); assert.equal(to("Fix this broken function"), "Triage");
  assert.deepEqual([handOver("Update my Python code", "Triage").clock, to("Update my Python code")], [true, "Triage"], "“update” holds “date”, and the clock goes first");
  assert.equal(to("Hello", "Coder"), "Coder", "nothing hands it back"); assert.equal(to("Search the web for AI news"), "Triage", "the research agent is never called");
  assert.match(explain(handOver("Update my Python code", "Triage")), /“date” inside “update”/); assert.match(explain(handOver("What is the postcode?", "Triage")), /accident of spelling/);
  for (const line of TRIES) assert.ok(explain(handOver(line, "Triage")).length > 20);
});

test("Jarvis is described on the Projects page as its code has it", () => {
  const text = JSON.stringify(projects.find(({ slug }) => slug === "jarvis"));
  assert.match(text, /keyword rule/); assert.match(text, /nothing calls it yet/); assert.match(text, /does not call them yet/);
  assert.doesNotMatch(text, /Separate agents handle|hands over anything|Searches the web and reads pages/);
});

test("the steps of an answer are handed on when they are asked for, and only then", async () => {
  const real = globalThis.fetch, sent = [], steps = { found: [{ about: "project", opening: "x", how: "Matched", words: ["x"] }], model: "away", check: "not needed" };
  try {
    globalThis.fetch = async (_, { body }) => { sent.push(JSON.parse(body)); return { ok: false, status: 503, json: async () => ({ status: "unavailable", reason: "model", steps }) }; };
    let seen; const answer = await ask("Does a bigger network catch more spam?", [], { page: "lab", onSteps: (got) => { seen = got; } });
    assert.deepEqual(seen, steps); assert.ok(answer.trouble && answer.facts.length);
    await ask("What is Synphi?", []);
    assert.deepEqual(sent.map((body) => body.steps), [true, undefined]);
  } finally { globalThis.fetch = real; }
  for (const asked of ["What is his phone number?", "his exam scores", "What percentage did he get?"]) assert.ok(isPrivate(asked), asked);
  assert.equal(isPrivate("Why was the perfect score bad news?"), false);
});
