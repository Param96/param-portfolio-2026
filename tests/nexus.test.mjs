import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { EXPERIMENTS, NOTES, TAGS } from "../src/content/laboratory.ts";
import { CONCEPTS, FORMULA, GROUPS, guessing, INVESTIGATIONS, MACHINES } from "../src/content/workshop.ts";
import { knowledge } from "../src/content/knowledge.ts";
import { projects } from "../src/content/projects.ts";
import { ORACLE_COMMANDS, parseCommand } from "../src/lib/oracle-commands.ts";
import { keeperInstruction, placeFor } from "../src/world/kingdom/voice.ts";
import { lookUp } from "../src/world/kingdom/story.ts";
import { best, fit, HANDFULS, height, sample, trials, verdict } from "../src/world/nexus/bench/curve.ts";
import { alike, SAYINGS, shared, SIDES } from "../src/world/nexus/bench/meaning.ts";
import { feel, TRIES } from "../src/world/nexus/bench/mood.ts";
import { CORNERS, cutWire, flow, learn, LIMITS, loss, make, right, setWire } from "../src/world/nexus/bench/net.ts";
import { cut, JOINS, study } from "../src/world/nexus/bench/pieces.ts";
import { GOALS, run, STAGES, TOOLS } from "../src/world/nexus/bench/plan.ts";
import { DIAGNOSTICS, SECRETS, useLab } from "../src/world/nexus/lab.ts";
import { SETS } from "../src/world/nexus/learner.ts";
import { FRAME, HUBS, LINKS, NODES, ORDER, PATH, trace, WATER } from "../src/world/nexus/network.ts";
import { linkFrom, pageAt, SETTINGS } from "../src/world/quillion/pages.ts";
import { LIKED } from "../src/world/quillion/words.ts";

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
const close = (a, b, by = 1e-9) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);
const lab = readdirSync(new URL("../src/world/nexus", import.meta.url), { recursive: true }).filter((file) => /\.tsx?$/.test(file)).map((file) => read(`world/nexus/${file}`)).join("\n");

test("the laboratory holds experiments, not a second copy of the Projects page", () => {
  const all = lab + read("content/workshop.ts") + read("app/ai-lab/page.tsx");
  for (const { summary, details } of projects) for (const text of [summary, ...details.map((detail) => detail.text)].filter((text) => text.length > 30)) assert.ok(!all.includes(text), text);
  assert.doesNotMatch(all, /content\/projects|resume\.pdf|Download/, "and it does not offer the résumé");
});

test("every experiment says how real it is, and only the ones that compute say they really run", () => {
  assert.equal(new Set(EXPERIMENTS.map(({ id }) => id)).size, 6);
  const kinds = Object.fromEntries(EXPERIMENTS.map(({ id, kind }) => [id, kind]));
  assert.deepEqual(kinds, { network: "Really runs", tokens: "Really runs", sentiment: "Simple rules", embeddings: "Illustration", overfitting: "Really runs", agent: "Simulation" });
  assert.match(EXPERIMENTS.find(({ id }) => id === "sentiment").honest, /not a trained model/);
  assert.match(EXPERIMENTS.find(({ id }) => id === "embeddings").honest, /by hand/);
  assert.match(EXPERIMENTS.find(({ id }) => id === "agent").honest, /Nothing here is a real agent/);
});

test("the earlier demonstrations are kept, off the page, and nothing typed in one ever leaves it", () => {
  const chamber = read("world/nexus/Chamber.tsx");
  assert.equal(chamber.match(/dynamic\(\(\) => import\("\.\/bench\//g).length, 6);
  assert.doesNotMatch(read("world/nexus/Laboratory.tsx") + read("world/nexus/Near.tsx"), /Chamber|testing\/|content\/laboratory/);
  for (const file of readdirSync(new URL("../src/world/nexus/bench", import.meta.url))) assert.doesNotMatch(read(`world/nexus/bench/${file}`), /fetch\(|localStorage|sessionStorage|posthog|sendBeacon|document\.cookie/, file);
});

test("one pass of training matches the gradient worked out by hand", () => {
  // No hidden layer and no weights: every guess is 0.5, so dw = mean((0.5 - y) x), here -0.5.
  const blank = { w: [[[0, 0]]], b: [[0]], cut: [[[false, false]]] };
  const next = learn(blank, [{ x: 1, y: 0, kind: 1 }, { x: -1, y: 0, kind: 0 }], 0.1);
  close(next.w[0][0][0], 0.05); close(next.w[0][0][1], 0); close(next.b[0][0], 0);
});

test("the mistake is sent back correctly through every layer", () => {
  const net = make([3, 2]), points = CORNERS.slice(0, 9), rate = 1e-3, after = learn(net, points, rate), h = 1e-5;
  net.w.forEach((layer, l) => layer.forEach((row, to) => row.forEach((weight, from) => {
    const slope = (loss(setWire(net, [l, to, from], weight + h), points) - loss(setWire(net, [l, to, from], weight - h), points)) / (2 * h);
    close((weight - after.w[l][to][from]) / rate, slope, 1e-6);
  })));
});

test("a network needs hidden neurons for the ring, and enough of them", () => {
  const taught = (hidden, points, passes = 900) => { let net = make(hidden); for (let i = 0; i < passes; i++) net = learn(net, points, 1); return right(net, points); };
  const [groups, ring] = SETS.map(({ points }) => points);
  assert.equal(taught([], groups), groups.length);
  assert.ok(taught([], ring) < ring.length && taught([], CORNERS) < CORNERS.length);
  assert.equal(taught([4], ring), ring.length);
  assert.equal(taught([2], CORNERS), CORNERS.length);
  assert.equal(LIMITS.layers, 3);
});

test("a cut connection stays cut while the rest go on learning", () => {
  let net = cutWire(make([3]), [0, 1, 0]);
  for (let i = 0; i < 50; i++) net = learn(net, CORNERS, 1);
  assert.equal(net.w[0][1][0], 0);
  assert.equal(setWire(net, [0, 1, 0], 2).cut[0][1][0], false);
  assert.equal(flow(net, 0.3, -0.2).length, 3);
});

test("tokens put back together are the sentence, whatever is typed", () => {
  for (const text of ["The robot is learning.", "  two  spaces ", "emoji 😀 and é", "", "line\nbreak", "a\u0000b"]) for (const joins of [0, 40, JOINS.length]) assert.equal(cut(text, joins).map((token) => token.text).join(""), text);
  assert.equal(cut("robot", 0).length, 5);
  assert.ok(cut("The robot is learning", JOINS.length).length < cut("The robot is learning", 0).length);
  assert.equal(cut("é")[0].id, undefined);
  assert.deepEqual(study("aab aab aab")[0].join(""), "aa", "the most common pair first; ties go to the first in the alphabet");
});

test("the word list knows not and very, and is fooled by a sigh, as it says", () => {
  assert.deepEqual(TRIES.map((text) => feel(text).verdict), ["Positive", "Negative", "Neutral", "Positive"]);
  assert.equal(feel("good").total, 2);
  assert.equal(feel("very good").total, 3);
  assert.equal(feel("not good").total, -1.4);
  assert.equal(feel("isn’t good").total, -1.4);
  assert.equal(feel("No. It is good.").total, 2, "a full stop ends the reach of no");
  assert.equal(feel("I love it, really!").words.map(({ text }) => text).join(""), "I love it, really!");
  assert.doesNotMatch(read("world/nexus/bench/Sentiment.tsx"), /[Cc]onfidence \{|% sure/);
});

test("similar sentences are close in meaning with no words in common", () => {
  for (const { at } of SAYINGS) assert.equal(at.length, SIDES.length);
  const [kitten, cat, , soup] = SAYINGS;
  assert.ok(alike(kitten.at, cat.at) > 0.95 && shared(kitten.text, cat.text).length === 0);
  assert.ok(alike(kitten.at, soup.at) < 0.2);
  close(alike([1, 0], [1, 0]), 1); close(alike([1, 0], [0, 3]), 0); close(alike([1, 1], [1, 0]), Math.SQRT1_2);
});

test("curves are true least-squares fits, and each handful of points shows all three stages in order", () => {
  const line = fit([{ x: -1, y: -1 }, { x: 0, y: 1 }, { x: 1, y: 3 }], 1);
  close(height(line, 0.5), 2); close(height(fit([-1, -0.4, 0.3, 1].map((x) => ({ x, y: x ** 3 })), 3), 0.77), 0.77 ** 3);
  for (const seed of HANDFULS) {
    const all = trials(seed), { train, held } = sample(seed);
    assert.ok(!train.some(({ x }) => held.some((dot) => dot.x === x)), "nothing it learned from is used to check it");
    all.slice(1).forEach(({ train: miss }, i) => assert.ok(miss <= all[i].train + 1e-9, "training error only ever falls"));
    const said = all.map(({ degree }) => verdict(all, degree)[0]).join("");
    assert.match(said, /^U+G+O+$/, `${seed}: ${said}`);
    assert.equal(verdict(all, best(all).degree), "Good generalisation");
  }
});

test("the pretend agent uses only the tools it is given, and says what it could not do", () => {
  const all = Object.keys(TOOLS);
  for (const goal of [...GOALS.map((plan) => plan.goal), "Tidy the shed", ""]) for (const tools of [all, ["search"], []]) for (const trouble of [true, false]) {
    const stages = run(goal, tools, trouble), acted = stages[3].lines.map(({ text }) => text).join(" ");
    assert.deepEqual(stages.map(({ name }) => name), [...STAGES]);
    for (const tool of all) if (!tools.includes(tool)) assert.ok(!acted.includes(TOOLS[tool]), `${tool} was taken away`);
    assert.equal(stages[3].lines.some(({ state }) => state === "failed"), trouble && tools.some((tool) => acted.includes(TOOLS[tool])));
    if (!tools.length) assert.match(stages[5].lines[0].text, /could not do this/);
  }
  assert.match(run("Tidy the shed", all, false)[0].lines[0].text, /Tidy the shed/);
});

test("the teaching notes are still whole and joined up, for use elsewhere", () => {
  assert.equal(NOTES.length, 10);
  const ids = NOTES.map(({ id }) => id), sketches = read("world/nexus/sketches.tsx"), reached = new Set(NOTES.flatMap(({ related }) => related));
  for (const { id, tag, body, related, short, example } of NOTES) {
    assert.ok(TAGS.includes(tag) && body.length >= 2 && short && example, id);
    for (const other of related) assert.ok(ids.includes(other) && other !== id, `${id}: ${other}`);
    assert.ok(reached.has(id), `a string leads to ${id}`);
    assert.match(sketches, new RegExp(`\\b${id}: <>`));
  }
  for (const { note } of EXPERIMENTS) assert.ok(ids.includes(note));
});

test("the pool has a light for each idea, and every one leads somewhere on the page", () => {
  assert.deepEqual([...ORDER], CONCEPTS.map(({ id }) => id), "the buttons ride with the right lights");
  assert.deepEqual(new Set(CONCEPTS.flatMap(({ investigation }) => investigation ?? [])), new Set(INVESTIGATIONS.map(({ id }) => id)), "all five experiments can be reached from the pool");
  for (const href of [...CONCEPTS, ...INVESTIGATIONS.flatMap(({ bench }) => bench ?? [])].map(({ href }) => href)) assert.match(lab, new RegExp(`id="${href.slice(1)}"`), href);
  const linked = new Set(LINKS.flat());
  NODES.forEach((_, i) => assert.ok(linked.has(i), `node ${i}`));
  // At phone size a touch target is 46px wide, which is about 70 of these units.
  ORDER.forEach((a, i) => ORDER.slice(i + 1).forEach((b) => assert.ok(Math.hypot(HUBS[a][0] - HUBS[b][0], HUBS[a][1] - HUBS[b][1]) > 70, `${a} and ${b}`)));
  for (const [left, top, width, height] of Object.values(FRAME)) assert.ok(left <= -WATER[0] && left + width >= WATER[0] && top + height >= WATER[1]);
});

test("the constellation wants its lights in order, and a wrong one starts it again", () => {
  assert.deepEqual(PATH.reduce((lit, id) => trace(lit, id), []), PATH);
  assert.deepEqual(trace(["data", "learning"], "vision"), []);
  assert.deepEqual(trace(["data", "learning"], "data"), ["data"]);
  PATH.forEach(useLab.getState().touch);
  assert.ok(useLab.getState().found.includes("constellation"));
});

test("a light explains itself, and the robot's report never pretends to be a reading", () => {
  for (const { id, name, href, investigation } of CONCEPTS) { useLab.setState({ lit: [] }); useLab.getState().touch(id); assert.equal(useLab.getState().card.title, name); assert.deepEqual([useLab.getState().card.go.href, useLab.getState().card.go.investigation], [href, investigation]); }
  for (const line of DIAGNOSTICS.flat()) assert.doesNotMatch(line, /\d/, line);
  useLab.getState().diagnose(true);
  assert.match(useLab.getState().card.list[0], /charging/);
  useLab.getState().find("formula");
  assert.equal(useLab.getState().card.formula, FORMULA.line);
  // The formula itself, checked: one tree really is worth less than nothing.
  const trees = GROUPS.find(({ id }) => id === "tree");
  assert.equal(trees.runs.filter(({ accuracy }) => accuracy - guessing(trees) < 0).length, 1);
  for (const { hint, text } of Object.values(SECRETS)) assert.ok(hint && text);
});

test("Sir Quillion knows the experiments, and that some things were never tested", () => {
  assert.equal(pageAt("/ai-lab"), "lab");
  const ids = knowledge.map(({ id }) => id);
  for (const { open } of Object.values(SETTINGS)) for (const id of open) assert.ok(ids.includes(id), id);
  for (const { id, observed } of INVESTIGATIONS) { const { text } = knowledge.find((entry) => entry.id === `experiment-${id}`); for (const { text: said, proof } of observed) assert.ok(text.includes(`[${proof.toLowerCase()}] ${said}`), said); }
  assert.ok(!knowledge.some(({ category }) => category === "concept"), "the old lessons are no longer among his sources");
  assert.match(keeperInstruction("", "lab"), /never give or guess a result for something not tested/);
  assert.match(SETTINGS.lab.scene, /never say that you have/);
  assert.equal(placeFor("Param trained four networks on emails. The smallest network was enough to catch spam.", knowledge).href, "/ai-lab#floor");
  assert.equal(placeFor("Good morrow to you, traveller.", knowledge), undefined);
  assert.equal(linkFrom("lab", { href: "/ai-lab#floor", label: "" }).href, "#floor");
});

test("his own book covers every question he suggests in the laboratory, for when the AI model is away", () => {
  const wanted = ["perfect", "spam", "tree", "handover", "grounded"];
  wanted.forEach((id, i) => assert.equal(lookUp(LIKED.lab.questions[i]).facts[0].title, INVESTIGATIONS.find((item) => item.id === id).title, id));
  assert.match(lookUp(LIKED.lab.questions[5]).facts[0].text, /keypoints/);
  assert.ok(lookUp(LIKED.lab.questions[0]).facts.some(({ title }) => title === "Not tested"), "he says what is missing, too");
  // Questions about Param still come first, and private ones are still declined.
  assert.match(lookUp("What is the AI Verify Agent?").facts[0].title, /AI Verify Agent/);
  assert.match(lookUp("What is Jarvis?").facts[0].title, /Jarvis/);
  for (const asked of ["What were his exam scores?", "his score?", "What is his CGPA?"]) assert.equal(lookUp(asked), null, asked);
  assert.equal(lookUp("Are you a robot?").facts.length, 0);
});

test("the terminal keeps every command and lists the experiments", () => {
  for (const said of ["help", "clear", "exit", "theme", "github", "telemetry", "ask", "query", "reboot", "goto", "whoami", "resume", "projects", "stack", "sudo hire-me", "whisper", "fortune", "status", "story", "experiments", "lab"]) assert.ok(parseCommand(said).command, said);
  assert.equal(new Set(ORACLE_COMMANDS.flatMap(({ aliases }) => aliases)).size, ORACLE_COMMANDS.flatMap(({ aliases }) => aliases).length, "no two commands share a name");
  const say = (line) => { let lines = []; const { command, args } = parseCommand(line); command.execute(args, { setHistory: (change) => { lines = change(lines); } }); return lines[0]; };
  for (const { title } of [...INVESTIGATIONS, ...MACHINES]) assert.ok(say("experiments").text.includes(title), title);
  assert.match(say("experiments spam").text, /76\.1%/); assert.match(say("experiments reactor").text, /made-up records/);
  assert.equal(say("experiments teleporter").type, "error");
  // The terminal has no chat of its own, and makes nothing up.
  const asked = [];
  const { command, args } = parseCommand("ask what is Synphi?");
  command.execute(args, { toggleTerminal: () => asked.push("shut"), askQuillion: (question) => asked.push(question) });
  assert.deepEqual(asked, ["shut", "what is Synphi?"]);
  const commands = read("lib/oracle-commands.ts");
  assert.doesNotMatch(commands.slice(commands.indexOf('id: "status"'), commands.indexOf('id: "story"')), /Math\.random/);
  assert.doesNotMatch(commands, /api\/chat/);
});

test("the Lab has a way out and a footer of its own, and the shared one is still there for other pages", () => {
  const wrapper = read("components/PublicLayoutWrapper.tsx");
  assert.match(wrapper, /pathname === "\/ai-lab" \? <NexusFooter \/>/);
  assert.match(wrapper, /: <HomeFooter resume \/>\}/);
  for (const href of ["/", "/projects", "/research", "/contact"]) assert.ok(read("world/nexus/Portal.tsx").includes(`href: "${href}"`), href);
  assert.match(read("world/nexus/NexusFooter.tsx"), /<Signpost \/>[\s\S]*<Farewell/);
  for (const kind of ["away", "awaytall"]) for (const time of ["dawn", "day", "dusk", "night"]) assert.ok(existsSync(new URL(`../public/world/${kind}-${time}.webp`, import.meta.url)));
});
