import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GROUPS, guessing, MACHINES } from "../src/content/workshop.ts";
import { lookUp } from "../src/world/kingdom/story.ts";
import { fit, height, line, truth } from "../src/world/nexus/bench/curve.ts";
import { compare as weigh } from "../src/world/nexus/observatory/compare.ts";
import { ask, grow, LABELS, labelOf, make, recreate, RULES, USUAL } from "../src/world/nexus/reactor/recreate.ts";
import { activate, APART, apart, begin, busy, cold, cycling, grown, lit, PARTS, pause, progress, scores, step, stop, WARM_UP } from "../src/world/nexus/reactor/simulation.ts";
import { compare, HANDFULS, judge, PAIRS, points, RANGE, RIDGES, test as run } from "../src/world/nexus/testing/trial.ts";

const awake = () => { let r = activate(); for (let i = 0; i < WARM_UP; i++) r = step(r); return r; };
const cycle = (settings, seed = 3) => { let r = begin(awake(), recreate({ ...USUAL, ...settings }, seed)); const seen = []; for (let i = 0; i < 900 && busy(r); i++) { r = step(r); if (seen.at(-1) !== r.phase) seen.push(r.phase); } return { r, seen }; };

test("the reactor wakes one part at a time, and does nothing until it is awake", () => {
  const trial = recreate(USUAL, 3);
  assert.equal(begin(cold(), trial), cold()); assert.equal(step(cold()), cold()); assert.equal(lit(cold()), 0);
  let r = activate(), on = 0; assert.equal(r.phase, "initialising"); assert.equal(begin(r, trial), r, "not before it has warmed up");
  for (let i = 0; i < WARM_UP; i++) { r = step(r); assert.ok(lit(r) >= on && lit(r) - on <= 1); on = lit(r); }
  assert.equal(on, PARTS); assert.equal(r.phase, "standby"); assert.ok(r.powered); assert.equal(scores(r), null);
});

test("every state comes from the trial itself", () => {
  const calm = cycle({}), torn = cycle({ scrambled: 40 }), empty = cycle({ rows: 100 }, 1);
  assert.deepEqual(calm.seen, ["running", "stable", "complete"]); assert.equal(grown(calm.r), USUAL.depth); assert.equal(progress(calm.r), 1);
  assert.deepEqual(torn.seen, ["running", "unstable", "complete"]); assert.ok(apart(scores(torn.r)) > APART);
  assert.deepEqual(empty.seen, ["running", "error"]); assert.equal(scores(empty.r), null, "no score is shown for a trial that could not be run");
});

test("pause holds everything still, stop ends the trial, and power off forgets it", () => {
  let r = begin(awake(), recreate(USUAL, 3)); for (let i = 0; i < 30; i++) r = step(r);
  const held = pause(r); assert.equal(step(held), held); assert.ok(cycling(held));
  assert.deepEqual(step(pause(held)), step(r), "it carries on exactly where it was");
  const stopped = stop(r); assert.equal(stopped.phase, "standby"); assert.equal(stopped.trial, null); assert.ok(stopped.powered);
  assert.equal(pause(cold()), cold()); assert.equal(stop(cold()), cold());
});

test("records follow the original's five rules, and scrambling changes the labels and nothing else", () => {
  const x = (more) => Object.assign([0, 0, 5000, 100, 0.9, 0.9, 0.5, 100, 1, 0.8, 1, 0.8, 0, 0], more);
  assert.deepEqual([x({ 0: 1, 4: 0.1 }), x({ 4: 0.1, 7: 900 }), x({ 7: 501 }), x({ 8: 6.1 }), x(), x({ 10: 0 }), x({ 4: 0.8 })].map((row) => LABELS[labelOf(row)]), ["Broken link", "Invalid", "Outdated", "Outdated", "Valid", "Partial match", "Partial match"]);
  assert.equal(new Set(RULES.map(({ gives }) => gives)).size, LABELS.length);
  const clean = make(USUAL, 2), messy = make({ ...USUAL, scrambled: 30 }, 2), share = messy.filter(({ rule, label }) => rule !== label).length / messy.length;
  assert.deepEqual(messy.map(({ x }) => x), clean.map(({ x }) => x)); assert.ok(clean.every(({ rule, label }) => rule === label));
  assert.ok(share > 0.2 && share < 0.28, `a fifth of the swaps land on the same label: ${share}`);
  // The make-up of a batch is close to the original's own: 57% outdated or so, and about one in a hundred invalid.
  const part = (label) => clean.filter(({ rule }) => rule === label).length / clean.length;
  assert.ok(Math.abs(part(2) - 0.56) < 0.03 && part(3) > 0.004 && part(3) < 0.02);
});

test("the tree is really grown: it learns a split, and is judged only on records it never saw", () => {
  const rows = [[1, 0], [2, 0], [3, 0], [7, 1], [8, 1], [9, 1]].map(([v, label]) => ({ x: [0, v], rule: label, label })), tree = grow(rows, 1);
  assert.deepEqual([tree.at.column, tree.at.below], [1, 5]); assert.equal(ask(tree, [0, 4], 1), 0); assert.equal(ask(tree, [0, 6], 1), 1); assert.equal(ask(tree, [0, 6], 0), 0, "no question, so only the commonest");
  for (const seed of [1, 2, 3, 5, 8]) {
    const clean = recreate(USUAL, seed), messy = recreate({ ...USUAL, scrambled: 40 }, seed), [a, b] = [clean.levels.at(-1), messy.levels.at(-1)];
    assert.equal(clean.missing, undefined); assert.equal(clean.tested, 400);
    assert.ok(a.labels > 0.985 && a.labels === a.rules, `clean labels are copied almost perfectly, ${seed}`);
    assert.ok(b.rules - b.labels > 0.2 && b.rules > 0.88, `the two scores separate, ${seed}`);
    assert.ok(clean.guess < 0.62);
  }
  assert.ok([1, 2, 3, 5, 8].some((seed) => { const last = recreate({ ...USUAL, scrambled: 45 }, seed).levels.at(-1); return last.rules >= 0.9 && last.rules - last.labels >= 0.25; }), "the challenge can be met");
  assert.deepEqual(recreate(USUAL, 2), recreate(USUAL, 2));
});

test("the observatory says only what the records say", () => {
  const [spam, tree] = GROUPS, said = (group, a, b) => weigh(group, group.runs.find(({ id }) => id === a), group.runs.find(({ id }) => id === b)).join(" ");
  assert.match(said(spam, "16", "64"), /scored the same: 98\.7%.*B took 2\.2 times as long/); assert.match(said(spam, "16", "128-64"), /one email out of 1,146/);
  assert.match(said(tree, "full", "short"), /B got about 19,500 more rows right.*A scored less than always answering “Low”.*A found more of the rare “High” rows: 5% against 1%\. So the better score hides/);
  assert.match(said(tree, "short", "pruned"), /very small gap/); assert.match(said(spam, "16", "16"), /same run/);
  for (const group of GROUPS) assert.equal(new Set(group.runs.map(({ id }) => id)).size, group.runs.length);
  assert.ok(guessing(tree) > tree.runs[0].accuracy);
});

test("ridge regularisation is the real thing", () => {
  const dots = points(PAIRS[0].b, 2).train;
  line(dots, 5, 0).forEach((value, i) => assert.ok(Math.abs(value - fit(dots, 5)[i]) < 1e-12, "none of it is plain least squares"));
  // One slope, by hand: with x = -1, 0, 1 and y = 2x, slope = sum(xy) / (sum(xx) + ridge * n) = 4 / (2 + 3).
  assert.ok(Math.abs(line([-1, 0, 1].map((x) => ({ x, y: 2 * x })), 1, 1)[1] - 0.8) < 1e-12);
  const size = (hold) => { const curve = line(dots, 12, RIDGES[hold].by); return Math.hypot(...curve.slice(1)); };
  for (let hold = 1; hold < RIDGES.length; hold++) assert.ok(size(hold) < size(hold - 1), "a stronger pull makes smaller weights");
  assert.ok(Math.abs(height(line(dots, 1, 0), 0) - height(fit(dots, 1), 0)) < 1e-12);
});

test("a fair test: changing one dial leaves everything else as it was", () => {
  const few = points({ noise: 0.2, size: 12 }, 5), many = points({ noise: 0.2, size: 60 }, 5), loud = points({ noise: 0.4, size: 12 }, 5);
  assert.deepEqual(many.train.slice(0, 12), few.train, "more points keeps the first ones"); assert.deepEqual(many.held, few.held);
  few.train.forEach(({ x, y }, i) => { assert.equal(loud.train[i].x, x); assert.ok(Math.abs(loud.train[i].y - truth(x) - 2 * (y - truth(x))) < 1e-12, "more noise stretches the same errors"); });
  assert.ok(!many.train.some(({ x }) => many.held.some((dot) => dot.x === x)), "nothing it learned from is used to check it");
  assert.deepEqual(run(PAIRS[0].a, 2), run(PAIRS[0].a, 2));
});

test("each ready-made pair shows what it says, on every handful of points", () => {
  for (const seed of HANDFULS) {
    const [simple, few, noise, hold] = PAIRS.map(({ a, b }) => [run(a, seed), run(b, seed)]);
    assert.deepEqual(simple.map(({ verdict }) => verdict), ["Underfitting", "Overfitting"], `simple or complex, ${seed}`);
    assert.ok(simple[1].train < simple[0].train && simple[1].held > simple[0].held, "better on its own points, worse on new ones");
    assert.equal(few[0].verdict, "Overfitting"); assert.equal(few[1].verdict, "Good generalisation");
    assert.ok(noise[1].held > noise[0].held * 3);
    assert.equal(hold[0].verdict, "Overfitting"); assert.ok(hold[1].held < hold[0].held / 2, `regularisation helps, ${seed}`);
  }
  for (const { a, b } of PAIRS) assert.equal(Object.keys(a).filter((key) => a[key] !== b[key]).length, 1, "each changes one thing");
});

test("every setting gives finite numbers, and the training error never rises with complexity", () => {
  for (const complexity of RANGE.complexity) for (const noise of RANGE.noise) for (const size of RANGE.size) for (let hold = 0; hold < RIDGES.length; hold++) {
    const result = run({ complexity, noise, size, hold }, 2);
    assert.ok(Number.isFinite(result.train) && Number.isFinite(result.held), JSON.stringify(result.setup));
    if (!hold && size > 12) result.sweep.slice(1).forEach(({ train }, i) => assert.ok(train <= result.sweep[i].train + 1e-9));
  }
  assert.equal(judge(0.3, 0.32, 0.15), "Underfitting"); assert.equal(judge(0.02, 0.6, 0.15), "Overfitting"); assert.equal(judge(0.14, 0.17, 0.15), "Good generalisation");
});

test("the comparison says only what the numbers say", () => {
  const { a, b } = PAIRS[0], [A, B] = [run(a, 2), run(b, 2)], said = compare(A, B).join(" ");
  assert.match(said, /Only one thing differs: model complexity/); assert.match(said, /^.*A does better on points it has never seen/);
  for (const number of said.match(/\d+\.\d+/g)) assert.ok([A.train, A.held, B.train, B.held].some((value) => value.toFixed(2) === number), number);
  assert.match(compare(A, A)[0], /agree exactly/); assert.match(compare(A, run({ ...b, noise: 0.4 }, 2))[0], /2 settings differ/);
});

test("the machines say how real they are, add no 3D scene, and are fetched only when they are near", () => {
  assert.deepEqual(MACHINES.map(({ kind }) => kind), ["Re-creation", "Recorded results", "Working parts"]);
  assert.match(MACHINES[0].honest, /made-up records.*not the recorded result/); assert.match(MACHINES[1].honest, /not a benchmark/); assert.match(MACHINES[2].honest, /no agent, model or tool is started/);
  const read = (file) => readFileSync(new URL(`../src/world/nexus/${file}`, import.meta.url), "utf8");
  for (const file of ["reactor/Reactor.tsx", "reactor/Machine.tsx", "observatory/Observatory.tsx", "agents/Handover.tsx", "Floor.tsx", "Dial.tsx"]) assert.doesNotMatch(read(file), /three"|<canvas|fetch\(|localStorage/, file);
  assert.equal(read("Near.tsx").match(/dynamic\(\(\) => import/g).length, 2);
  assert.match(read("Laboratory.tsx"), /<Workshop \/>/, "the pool links straight to parts of this one, so it is there from the start");
  assert.match(lookUp("What is the experiment reactor?").facts[0].title, /Reactor \(re-creation\)/);
});
