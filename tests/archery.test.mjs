import assert from "node:assert/strict";
import test from "node:test";
import { aimFrom, ANGLES, ARROWS, FIRST_AIM, GROUND, hayBehind, hint, hold, keep, remark, RINGS, score, shoot, targetFor } from "../src/world/castle/archery/range.ts";

const target = targetFor(0);
/** Every aim the visitor could take, on a fine grid. */
const everyAim = Array.from({ length: 78 }, (_, a) => Array.from({ length: 51 }, (_, p) => ({ angle: ANGLES[0] + a, power: p / 50 }))).flat();

test("arrows curve: they rise, slow, and come down nose first", () => {
  const { at } = shoot({ angle: 40, power: 0.6 }, target);
  assert.ok(at(0.2).y < at(0).y && at(3).y > at(0.6).y);
  assert.ok(at(0).turn < at(0.5).turn && at(0.5).turn < at(1.5).turn);
  assert.ok(Math.abs(at(0).turn + 40) < 1e-6, "it leaves the way the bow points");
  const reach = (power) => { const { at: way, seconds } = shoot({ angle: 60, power }, target); return way(seconds).x; };
  assert.ok(reach(0.2) < reach(0.5), "a longer pull goes further");
});

test("rings score 100, 50 and 25 from the middle outwards, and 0 outside", () => {
  assert.deepEqual(RINGS.map(({ points }) => points), [100, 50, 25]);
  for (const side of [1, -1]) assert.deepEqual([0, 14.9, 15.1, 41.9, 42.1, 73.9, 74.1].map((off) => score(off * side).points), [100, 100, 50, 50, 25, 25, 0]);
});

test("every arrow ends where it is said to, and the score is where it stuck", () => {
  const seen = new Set();
  for (const aim of everyAim) {
    const { at, seconds, end, zone, points } = shoot(aim, target), tip = at(seconds);
    seen.add(end).add(zone);
    assert.ok(Number.isFinite(seconds) && seconds > 0 && seconds < 6, JSON.stringify(aim));
    assert.ok(tip.y <= GROUND + 9 || end === "away");
    assert.equal(points > 0, end === "target");
    if (end === "target") assert.ok(tip.x > target.x && tip.x <= target.x + 14.1 && Math.abs(tip.y - target.y) < 90, JSON.stringify(aim));
    if (end === "hay") assert.ok(tip.x > hayBehind(target).left && tip.y > hayBehind(target).top - 4);
  }
  assert.deepEqual([...seen].sort(), ["away", "bullseye", "ground", "hay", "inner", "miss", "outer", "target"]);
});

test("the target can be hit in the middle in every round, by more than luck, but not by the first aim", () => {
  for (const round of [0, 1, 2, 3]) {
    const results = everyAim.map((aim) => shoot(aim, targetFor(round)).zone);
    const share = results.filter((zone) => zone === "bullseye").length / results.length;
    assert.ok(share > 0.02 && share < 0.12, `round ${round}: ${share}`);
    assert.notEqual(shoot(FIRST_AIM, targetFor(round)).zone, "bullseye");
  }
  assert.deepEqual(targetFor(0), targetFor(3));
  assert.equal(ARROWS, 3);
});

test("pulling back aims forwards, and nothing leaves the range of the bow", () => {
  const from = { x: 400, y: 300 };
  const level = aimFrom(from, { x: 285, y: 300 });
  assert.ok(level.angle === 0 && Math.abs(level.power - 0.5) < 1e-9);
  assert.ok(Math.abs(aimFrom(from, { x: 300, y: 400 }).angle - 45) < 1e-9);
  assert.equal(aimFrom(from, { x: 500, y: 200 }).power, 0, "pushing is not pulling");
  assert.equal(aimFrom(from, { x: -4000, y: 9000 }).power, 1);
  assert.deepEqual(keep({ angle: 400, power: -3 }), { angle: ANGLES[1], power: 0 });
  const { grip, nock } = hold({ angle: 0, power: 1 });
  assert.ok(grip.y === nock.y && grip.x - nock.x === 62);
  assert.equal(hint(FIRST_AIM, target).length, 7);
});

test("the archer says what was promised", () => {
  assert.equal(remark({ zone: "bullseye", end: "target" }, 0), "By the kingdom! A perfect shot!");
  assert.equal(remark({ zone: "inner", end: "target" }, 0), "Well aimed, traveller!");
  assert.equal(remark({ zone: "miss", end: "ground" }, 0), "Even the finest archers miss sometimes!");
});
