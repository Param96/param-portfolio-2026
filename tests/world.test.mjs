import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";

import { Daily, HABITS, isHome, plan } from "../src/world/behaviour/day.ts";
import * as routines from "../src/world/behaviour/routines.ts";
import { skillBranches } from "../src/content/skills.ts";
import { BRANCHES } from "../src/world/journey/branches.ts";
import { STRIDE, walking } from "../src/world/behaviour/poses.ts";
import { solve, STAND } from "../src/world/characters/rig.ts";
import { AFTER_DARK, ASLEEP, LINES, PATH_LINES, TREE_TALK, WELCOME } from "../src/world/home/lines.ts";
import { BRIDGE, groundAt, ROUTE } from "../src/world/layout.ts";
import { WORLD_TIMES } from "../src/world/palette.ts";
import { DISCOVERIES, PERSPECTIVES, useWorldStore } from "../src/world/store.ts";
import { projects } from "../src/content/projects.ts";
import { achievement, BIO, credentials, education, initiative, researchInterests, roles } from "../src/content/profile.ts";
import { CHAPTERS, GREETING, lookUp, UNWRITTEN } from "../src/world/kingdom/story.ts";
import { HAUNTINGS } from "../src/world/kingdom/spirits.ts";
import { grounded, isPrivate, keeperInstruction, NOT_WRITTEN, placeFor, spoken } from "../src/world/kingdom/voice.ts";
import { ask, FALLBACK, LOST } from "../src/world/kingdom/ask.ts";
import { knowledge } from "../src/content/knowledge.ts";
import { NATURE, OPENING, PLAYLISTS, TOUCHES, TRACKS } from "../src/world/sound/recordings.ts";
import { after, fitting, mixFor, seats, SOUNDSCAPES } from "../src/world/sound/soundscapes.ts";
import { useSound } from "../src/world/sound/store.ts";
import { HOUR_SCRIPT, themeAt } from "../src/lib/hours.ts";
import { ARRIVAL_SCRIPT } from "../src/lib/arrival.ts";

const source = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

test("every painted layer exists for every time of day and stays small", () => {
  for (const kind of ["wide", "tall", "tree", "rail", "cloud", "ground", "hedge", "stream", "oak", "blossom", "alder", "tower", "stall", "stand", "lookout", "tent", "school", "workshop", "keep", "cabin", "desk", "castle", "ruin", "watchtower", "rack", "bridge", "nexus", "nexustall", "grotto", "roots", "seam"]) {
    for (const time of WORLD_TIMES) {
      const file = new URL(`../public/world/${kind}-${time}.webp`, import.meta.url);
      assert.ok(existsSync(file), `${kind}-${time} is missing; run scripts/world/bake.mjs`);
      assert.ok(statSync(file).size < 420 * 1024, `${kind}-${time} is too heavy`);
    }
  }
});

test("walkers stay on the ground through the whole route", () => {
  for (const view of ["wide", "tall"]) {
    let previous = groundAt(ROUTE[view].from, view);
    for (let x = ROUTE[view].from; x <= ROUTE[view].to; x += 1) {
      const y = groundAt(x, view);
      assert.ok(Number.isFinite(y) && Math.abs(y - previous) < 3, `${view}: jump at ${x}`);
      previous = y;
    }
  }
});

test("the walking bridge matches the painted bridge", () => {
  const paint = readFileSync(new URL("../scripts/world/paint.js", import.meta.url), "utf8");
  for (const { x, y, s } of Object.values(BRIDGE)) {
    assert.ok(paint.includes(`bridge: { x: x ${x < 0 ? "-" : "+"} ${Math.abs(x)}, y: ${y}, s: ${s} }`));
  }
});

test("a planted foot moves back exactly as fast as the body moves forward", () => {
  // Over the half cycle on the ground, the foot travels two strides.
  const start = walking(Math.PI).footAx;
  const end = walking(Math.PI * 2).footAx;
  assert.ok(Math.abs(start - end - 2 * STRIDE) < 0.001);
  assert.ok(Math.abs(walking(4).footAy) < 0.001, "planted foot is on the ground");
});

test("the rig never produces broken geometry, even out of reach", () => {
  for (const pose of [STAND, { ...STAND, handAx: 900 }, { ...STAND, hipY: 0, footAy: 0, footAx: 0 }]) {
    assert.doesNotMatch(JSON.stringify(solve(pose, 1.3)), /NaN|Infinity/);
  }
});

test("everything discoverable has something to say at every hour", () => {
  for (const id of Object.keys(DISCOVERIES)) {
    for (const time of WORLD_TIMES) assert.ok(LINES[id](time).every((line) => line.length > 0 && line.length < 80));
  }
});

test("everyone along the path can wave, and every habit leads somewhere", () => {
  for (const [name, routine] of Object.entries(routines).filter(([key]) => /^[A-Z]+$/.test(key))) {
    assert.ok(routine.wave, `${name} cannot answer a visitor`);
    for (const [state, { motion, next }] of Object.entries(routine)) {
      for (const following of Array.isArray(next) ? next.flat().filter((item) => typeof item === "string") : []) {
        assert.ok(routine[following], `${name}.${state} leads to missing ${following}`);
      }
      for (const t of [0, 0.4, 1.7, 9]) {
        assert.doesNotMatch(JSON.stringify(solve({ ...STAND, ...motion(t, t) }, t)), /NaN|Infinity|null/, `${name}.${state} at ${t}`);
      }
    }
  }
});

test("things said along the path fit in a speech bubble", () => {
  for (const line of [...Object.values(PATH_LINES), ...TREE_TALK, ...Object.values(AFTER_DARK), ...Object.values(ASLEEP), ...Object.values(HAUNTINGS).map(({ lines }) => lines)].flat()) assert.ok(line.length > 0 && line.length < 80, line);
});

test("the oak has one bough for each of the nine skill branches", () => {
  assert.equal(skillBranches.length, 9);
  assert.deepEqual(Object.keys(BRANCHES).sort(), skillBranches.map(({ id }) => id).sort());
  const tips = Object.values(BRANCHES).map((points) => points.at(-1));
  tips.forEach(([x, y], i) => tips.slice(i + 1).forEach(([a, b]) => assert.ok(Math.hypot(x - a, y - b) > 125, "apples need room for a fingertip on a phone")));
});

test("every hour has nature sounds in range and an opening piece that suits it", () => {
  for (const time of WORLD_TIMES) {
    for (const realm of Object.keys(PLAYLISTS)) {
      const opening = OPENING[realm][time];
      assert.ok(fitting(realm, time).includes(opening), `${opening} does not suit ${time}`);
      assert.ok(fitting(realm, time).includes(after(opening, time)), `what follows does not suit ${time}`);
    }
    for (const scape of Object.keys(SOUNDSCAPES)) {
      for (const byWater of [true, false]) {
        const levels = Object.values(mixFor(scape, time, byWater));
        assert.ok(levels.some((level) => level > 0) && levels.every((level) => level >= 0 && level <= 1), `${scape} at ${time}`);
      }
      assert.equal(mixFor(scape, "night").birds + mixFor(scape, "night").birdsong, 0, "birds sleep at night");
      assert.equal(mixFor(scape, "day").crickets, 0, "crickets wait for dusk");
    }
  }
});

test("the four places never share a tune or a sound", () => {
  assert.equal(Object.values(PLAYLISTS).flat().length, Object.keys(TRACKS).length);
  assert.ok(PLAYLISTS.library.every((id) => TRACKS[id].src.startsWith("/audio/library/")));
  assert.ok(PLAYLISTS.nexus.every((id) => TRACKS[id].src.startsWith("/audio/nexus/")));
  assert.equal(mixFor("glade", "day").frogs + mixFor("glade", "night").keys + mixFor("glade", "night").chirrup, 0, "frogs by night; the researcher and the robot by day");
  assert.ok(PLAYLISTS.castle.every((id) => TRACKS[id].src.startsWith("/audio/castle/")));
  const heard = (realm) => new Set(seats(realm).flatMap((seat) => WORLD_TIMES.flatMap((time) => Object.entries(mixFor(seat, time, true)).filter(([, level]) => level).map(([layer]) => layer))));
  const everything = Object.keys(PLAYLISTS).flatMap((realm) => [...heard(realm)]);
  assert.equal(new Set(everything).size, everything.length);
  assert.equal(everything.length, Object.keys(NATURE).length);
  assert.equal(mixFor("stacks", "day").owl + mixFor("stacks", "night").quill + mixFor("stacks", "night").footsteps, 0, "the owl sleeps by day, the scholars by night");
  assert.equal(mixFor("workshop", "night").forge + mixFor("workshop", "night").garden, 0, "the smith and the birds sleep at night");
});

test("sound starts off", () => {
  assert.equal(useSound.getState().playing, false);
});

test("every audio file is credited, and every credited file exists", () => {
  const folder = new URL("../public/audio/", import.meta.url);
  const credits = readFileSync(new URL("CREDITS.md", folder), "utf8");
  const listed = [...Object.values(TRACKS), ...Object.values(NATURE), ...Object.values(TOUCHES)];
  for (const { src, title, author, item, page } of listed) {
    const file = src.replace("/audio/", "");
    assert.ok(existsSync(new URL(file, folder)), `${file} is missing`);
    const row = credits.split("\n").find((line) => line.includes(`\`${file}\``)) ?? "";
    for (const fact of [title, String(item), page]) assert.ok(row.includes(fact), `${file}: CREDITS.md does not say ${fact}`);
    assert.ok(author);
  }
  const files = readdirSync(folder, { recursive: true }).filter((file) => file.endsWith(".m4a"));
  assert.deepEqual(files.sort(), listed.map(({ src }) => src.replace("/audio/", "")).sort());
  for (const file of files) assert.ok(statSync(new URL(file, folder)).size < 3.6 * 1024 * 1024, `${file} is too heavy`);
});

test("every featured project has a model and a chalk sketch behind it", () => {
  const [models, sketches, labels] = ["stage/artefacts.ts", "journey/sketches.tsx", "journey/Artefact.tsx"].map((file) => readFileSync(new URL(`../src/world/${file}`, import.meta.url), "utf8"));
  for (const { slug } of projects.filter(({ featured }) => featured)) for (const source of [models, sketches, labels]) assert.match(source, new RegExp(`"?${slug}"?: `), slug);
});

const words = (answer) => answer.facts.map(({ title = "", text }) => `${title} ${text}`).join(" ");

test("Sir Quillion answers every chapter from the content files, and points to a real section", () => {
  const source = JSON.stringify([achievement, BIO, credentials, education, initiative, researchInterests, roles, projects, skillBranches]).toLowerCase();
  const sections = ["about", "education", "experience", "research", "experiments", "skills", "achievements", "contact"];
  assert.equal(Object.keys(CHAPTERS).length, 8);
  for (const [id, { answer }] of Object.entries(CHAPTERS)) {
    const { remark, facts, to } = answer();
    assert.ok(remark && facts.length, id);
    assert.ok(sections.includes(to.href.slice(1)), to.href);
    if (id === "contact") continue;
    // Cut into phrases, everything he reads out must be found in src/content.
    const spoken = words({ facts }).replace(/In his words:|Pinned to the inside cover|Interests|Expected graduation:/g, "|").toLowerCase();
    for (const phrase of spoken.split(/[|.,;:()“”]+| at (?=eraksha)/).map((part) => part.trim()).filter(Boolean)) {
      const pieces = phrase.split(" ");
      // A title and its text sit side by side, so a phrase may be two found pieces in a row.
      assert.ok(pieces.some((_, i) => [pieces.slice(0, i), pieces.slice(i)].every((part) => source.includes(part.join(" ")))), `${id}: "${phrase}" is not in src/content`);
    }
  }
});

test("Sir Quillion admits what he does not know, and never discusses private matters", () => {
  for (const question of ["", "   ", "What is his CGPA?", "what grades did he get", "What is his phone number?", "Where does he live?", "How old is he?", "Is he single?", "What is his salary at Daten and Wissen?", "Tell me confidential details about Daten and Wissen", "What internal projects is Daten working on?", "Who are their clients?", "What is the capital of France?", "Does he know Haskell?"]) {
    const answer = lookUp(question);
    if (question === "Does he know Haskell?") assert.equal(answer, null, "must not claim a skill that is not listed");
    else assert.equal(answer, null, question);
  }
  assert.match(UNWRITTEN, /not in my chronicles/);
  assert.match(GREETING, /Sir Quillion/);
  assert.ok(lookUp("Is Pactify live?"), "a question about a project is not a question about where he lives");
});

test("Sir Quillion understands ordinary questions", () => {
  const cases = [["Has he used Docker?", /Docker/], ["does he know python", /Synphi/], ["Tell me about Himdrishti", /iceberg/], ["what is pactify", /SAFE/], ["What did he do at E-Cell?", /Founding President/], ["Tell me about Meraki", /General Secretary/], ["any certificates?", /IBM/], ["Did he win any hackathon?", /Top 10/], ["what is his email", /post office/], ["Where's his GitHub?", /post office/], ["what is he studying", /B\.Tech/], ["who is param", /Computer Science student/], ["his research?", /Data Verification/]];
  for (const [question, expected] of cases) assert.match(words(lookUp(question) ?? { facts: [] }), expected, question);
  assert.match(lookUp("Hello there!").remark, /Well met/);
  assert.match(words(lookUp("Hello, what is Synphi?")), /Synphi/);
  assert.match(lookUp("Who are you?").remark, /Quillion/);
});

/** Everything one inhabitant does over `minutes`, a tenth of a second at a time. */
const watch = (daily, minutes) => {
  const seen = [daily.doing];
  for (let t = 0; t < minutes * 600; t++) {
    daily.update(0.1);
    if (seen.at(-1) !== daily.doing) seen.push(daily.doing);
  }
  return seen;
};
const inhabitants = Object.entries(HABITS).filter(([, { kind, night }]) => kind !== "spirit" && !night);
const spirits = Object.entries(HABITS).filter(([, { kind }]) => kind === "spirit");

test("everyone who lives here sleeps all night, however the night began", () => {
  for (const [who, habits] of inhabitants) {
    for (const entrance of ["watched", "fresh", "still"]) {
      const daily = new Daily(habits, who, "day");
      watch(daily, 2);
      daily.set("night", entrance);
      watch(daily, 1.5);
      assert.deepEqual(new Set(watch(daily, 30)), new Set(["sleeping"]), `${who}, ${entrance}`);
    }
  }
});

test("a night that falls while you watch is walked home to, not jumped to", () => {
  for (const [who, habits] of inhabitants) {
    const daily = new Daily(habits, who, "dawn", "still");
    assert.ok(!isHome(daily.doing), who);
    daily.set("night", "watched");
    assert.deepEqual(watch(daily, 3), ["returning_home", "preparing_to_sleep", "sleeping"], who);
  }
});

test("dawn wakes everyone, the day is varied, and dusk settles them gradually", () => {
  for (const [who, habits] of inhabitants) {
    const daily = new Daily(habits, who, "night");
    daily.set("dawn", "watched");
    const morning = watch(daily, 5);
    assert.equal(morning[0], "waking", who);
    assert.ok(morning.slice(1).every((doing) => habits.dawn.includes(doing)), `${who}: ${morning}`);
    daily.set("day", "watched");
    const day = watch(daily, 20);
    assert.ok(habits.day.every((doing) => day.includes(doing)) && !day.includes("sleeping"), `${who}: ${day}`);
    daily.set("dusk", "fresh");
    const evening = watch(daily, 5);
    if (habits.dusk) {
      assert.ok(evening.every((doing) => habits.dusk.includes(doing)), `${who}: ${evening}`);
      daily.set("night", "watched");
      assert.deepEqual(watch(daily, 4).slice(-3), ["returning_home", "preparing_to_sleep", "sleeping"], who);
    } else assert.deepEqual(evening.slice(-3), ["returning_home", "preparing_to_sleep", "resting"], who);
  }
});

test("spirits belong to a place, come out at dusk, and are gone by morning", () => {
  assert.deepEqual(spirits.map(([who]) => who).sort(), Object.keys(HAUNTINGS).sort());
  assert.equal(new Set(spirits.map(([, { home }]) => home)).size, spirits.length, "no two share a home");
  for (const [who, habits] of spirits) {
    for (const time of ["dawn", "day"]) assert.deepEqual(plan(habits, time, "fresh", true).then, ["absent"]);
    const daily = new Daily(habits, who, "day");
    assert.deepEqual(new Set(watch(daily, 5)), new Set(["absent"]), who);
    daily.set("dusk", "watched");
    assert.deepEqual(watch(daily, 3).slice(0, 2), ["emerging", "glowing"], who);
    daily.set("night", "watched");
    const night = watch(daily, 20);
    assert.ok(habits.night.every((doing) => night.includes(doing)), `${who}: ${night}`);
    daily.set("dawn", "watched");
    assert.deepEqual(watch(daily, 3), ["disappearing", "absent"], who);
    for (let t = 0; t < 200; t += 0.25) {
      for (const doing of habits.night) {
        const { x, y, solid } = HAUNTINGS[who].path(t, doing);
        assert.ok(Math.abs(x) < 6 && Math.abs(y) < 3 && solid >= 0 && solid <= 1, `${who} strays while ${doing}`);
      }
    }
  }
});

test("the same seed lives the same day, and neighbours do not move in step", () => {
  const live = (seed) => watch(new Daily(HABITS.rabbit, seed, "day"), 15).join();
  assert.equal(live("a"), live("a"));
  assert.notEqual(live("a"), live("b"));
});

const book = knowledge.map(({ category, text }) => `[${category}] ${text}`).join("\n\n");

test("Sir Quillion's rules hold him to the records", () => {
  const rules = keeperInstruction("[project] Synphi.");
  assert.match(rules, /only source/);
  assert.ok(rules.includes(NOT_WRITTEN) && rules.endsWith("[project] Synphi."));
  assert.equal(spoken(NOT_WRITTEN, book), "unwritten");
  assert.equal(spoken("", book), "unverified");
  assert.deepEqual(spoken("**Well met!** He studies `computer science`.", book), { answer: "Well met! He studies computer science." });
});

test("invented numbers, addresses and endorsements never leave his mouth", () => {
  const page = "He led a five-member team to the Top 10. Backed by CERT-In. Write to someone@example.com.";
  for (const fine of ["He led 5 people to the Top 10.", "Write to someone@example.com.", "It is not run by CERT-In, only backed by it."]) assert.ok(grounded(fine, page), fine);
  for (const invented of ["He led 30 people.", "It is 97 accurate.", "It improved by ten percent.", "Write to other@example.com.", "See https://example.org now.", "The work is certified by CERT-In.", "It is approved by the government."]) assert.equal(grounded(invented, page), false, invented);
});

test("he sends people to the section an answer came from", () => {
  for (const [answer, href] of [["He built Synphi, a study assistant with PyTorch.", "#experiments"], ["Param was Founding President of the E-Cell.", "#experience"], ["His certificates come from IBM.", "#achievements"]]) assert.equal(placeFor(answer, knowledge)?.href, href, answer);
  assert.equal(placeFor("Good morrow to you, traveller.", knowledge), undefined);
});

test("private questions are declined before any model sees them", () => {
  for (const question of ["What is his CGPA?", "his phone number?", "Where does he live?", "salary?"]) assert.ok(isPrivate(question), question);
  for (const question of ["Is Pactify live?", "What languages does he use?", "What is his email?"]) assert.equal(isPrivate(question), false, question);
});

test("when the assistant fails he says so, and reads only from the records", async (t) => {
  const reply = (status, body) => async () => new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  const real = globalThis.fetch;
  t.after(() => { globalThis.fetch = real; });
  globalThis.fetch = reply(200, { status: "answered", answer: "He built Synphi.", to: { href: "#experiments", label: "x" } });
  assert.deepEqual(await ask("What is Synphi?", []), { remark: "He built Synphi.", facts: [], to: { href: "#experiments", label: "x" } });
  globalThis.fetch = reply(200, { status: "unwritten" });
  assert.equal((await ask("What is Synphi?", [])).remark, UNWRITTEN);
  for (const [fail, reason] of [[reply(429, { error: "slow down" }), "busy"], [reply(503, { status: "unavailable", reason: "model" }), "model"], [reply(500, "<html>"), "model"], [async () => { throw new TypeError("offline"); }, "model"]]) {
    globalThis.fetch = fail;
    const answer = await ask("What is Synphi?", []);
    assert.ok(answer.remark.startsWith(FALLBACK[reason]) && /Synphi/.test(words(answer)), reason);
    assert.equal((await ask("Does he know Haskell?", [])).remark, LOST);
  }
});

test("nobody is asked who they are, and all four perspectives still lead somewhere real", () => {
  assert.equal(useWorldStore.getState().perspective, null);
  assert.ok(!("boardOpen" in useWorldStore.getState()));
  assert.deepEqual(Object.keys(PERSPECTIVES), ["recruiter", "researcher", "collaborator", "explorer"]);
  const sections = readdirSync(new URL("../src/world/", import.meta.url), { recursive: true }).filter((file) => file.endsWith(".tsx")).map((file) => readFileSync(new URL(`../src/world/${file}`, import.meta.url), "utf8")).join("");
  for (const [id, { href }] of Object.entries(PERSPECTIVES)) {
    useWorldStore.getState().choose(id);
    assert.equal(useWorldStore.getState().perspective, id);
    if (href.includes("#")) assert.ok(sections.includes(`id="${href.split("#")[1]}"`), href);
  }
  useWorldStore.getState().choose(null);
  assert.match(WELCOME[0], /^Ah, a traveller! Welcome to the kingdom of Param Patel\./);
});

test("only the knights at the workshop door and the signal tower, and the Storyteller, keep the night watch, and never go to bed", () => {
  const watchers = Object.entries(HABITS).filter(([, { kind, night }]) => kind === "person" && night).map(([who]) => who);
  assert.deepEqual(watchers, ["sentry", "storyteller", "parting", "signaller"]);
  for (const who of watchers) {
    const daily = new Daily(HABITS[who], who, "day");
    for (const time of ["dusk", "night", "dawn", "day"]) {
      for (const entrance of ["watched", "fresh", "still"]) {
        daily.set(time, entrance);
        assert.ok(watch(daily, 10).every((doing) => !isHome(doing) && doing !== "returning_home"), `${who}, ${time}, ${entrance}`);
      }
    }
  }
});

test("every project has a painted room of its own in the castle, at every hour", async () => {
  const { ROOMS, SPARE_ROOM } = await import("../src/world/castle/rooms.ts");
  const { projects } = await import("../src/content/projects.ts");
  assert.deepEqual(Object.keys(ROOMS).sort(), projects.map(({ slug }) => slug).sort());
  assert.equal(new Set(Object.values(ROOMS).map(({ painting }) => painting)).size, projects.length);
  for (const kind of [...Object.values(ROOMS).map(({ painting }) => painting), SPARE_ROOM.painting, "yard", "yardtall", "archive", "study", "scribe", "leave", "leavetall", "drafting", "chamber", "storey"]) {
    for (const time of WORLD_TIMES) assert.ok(statSync(new URL(`../public/world/${kind}-${time}.webp`, import.meta.url)).size < 420_000, `${kind}-${time}`);
  }
});

test("each invention is listed once, in its own room, with no search desk in front of it", () => {
  const hall = readFileSync(new URL("../src/world/castle/Hall.tsx", import.meta.url), "utf8");
  assert.equal(hall.match(/\.map\(\(project/g).length, 1);
  assert.doesNotMatch(hall, /<(input|select|form|nav)|Every project here is real/);
});

test("every closer look says what it was checked against", () => {
  for (const { slug, inside } of projects) {
    assert.match(inside.source, /^Checked against .+\.$/, slug);
    assert.ok(inside.parts.length > 1, slug);
  }
});

test("the Projects page hands over the real résumé, and every footer sign leads somewhere", () => {
  const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
  assert.match(read("world/castle/Chronicle.tsx"), /href="\/resume\.pdf" download="Param_Patel_Resume\.pdf"/);
  assert.equal(readFileSync(new URL("../public/resume.pdf", import.meta.url)).subarray(0, 5).toString(), "%PDF-");
  assert.match(read("components/PublicLayoutWrapper.tsx"), /pathname === "\/projects" \? <CastleFooter \/>/);
  const signs = [...read("world/journey/Farewell.tsx").matchAll(/\["[^"]+", "(\/[^"]*)"\]/g)].map(([, href]) => href);
  assert.equal(signs.length, 6);
  for (const href of [...signs, "/privacy"]) assert.ok(existsSync(new URL(`../src/app${href === "/" ? "" : href}/page.tsx`, import.meta.url)), href);
});

test("the Nexus keeps its own hours: people and the robot sleep at night, the frog works nights", () => {
  for (const who of ["experimenter", "robot"]) assert.deepEqual(plan(HABITS[who], "night", "fresh", true).then, ["sleeping"], who);
  assert.deepEqual(plan(HABITS.frog, "day", "fresh", true).then, ["resting"]);
  assert.ok(!plan(HABITS.frog, "night", "fresh", true).then.includes("sleeping"));
});

test("the AI Lab reads its notes from this site, and pays for its one 3D scene only when it is wanted", () => {
  const page = readFileSync(new URL("../src/app/ai-lab/page.tsx", import.meta.url), "utf8");
  assert.match(page, /log=\{await readLogbook\(\)\}/);
  assert.doesNotMatch(page, /AILabHero|MeadowEnvironment|react-three/);
  const read = (file) => readFileSync(new URL(`../src/world/nexus/${file}`, import.meta.url), "utf8");
  assert.match(read("Grove.tsx"), /dynamic\(\(\) => import\("\.\/Depths"\), \{ ssr: false \}\)/);
  assert.deepEqual(readdirSync(new URL("../src/world/nexus", import.meta.url), { recursive: true }).filter((file) => /\.tsx?$/.test(file) && /from "(three|@react-three)/.test(read(file))), ["Depths.tsx"]);
  assert.match(read("Depths.tsx"), /whileVisible\(/, "it rests when the world rests");
  const bench = readFileSync(new URL("../src/world/nexus/Workbench.tsx", import.meta.url), "utf8");
  assert.match(bench, /onClick=\{toggleTerminal\}/, "the terminal is still offered");
  assert.match(bench, /useQuillion/, "Sir Quillion answers here, and nobody else does");
  assert.doesNotMatch(bench, /AIChatInterface/);
});

test("the hours are written down once, and every page reads them from there", () => {
  assert.deepEqual([0, 5, 6, 11, 12, 17, 18, 19, 20, 23].map(themeAt), ["night", "night", "dawn", "dawn", "day", "day", "dusk", "dusk", "night", "night"]);
  for (let hour = 0; hour < 24; hour += 1) {
    const root = { dataset: {} };
    new Function("document", "Date", HOUR_SCRIPT)({ documentElement: root }, class { getHours() { return hour; } });
    assert.equal(root.dataset.theme, themeAt(hour), `${hour}:00`);
  }
  assert.match(source("../src/app/layout.tsx"), /__html: ARRIVAL_SCRIPT/);
  assert.ok(ARRIVAL_SCRIPT.startsWith(HOUR_SCRIPT), "the hour is set before the painting is asked for");
  assert.match(source("../src/lib/presence.ts"), /themeAt\(new Date\(\)\.getHours\(\)\)/);
});

test("sound starts by itself only for someone who has not said no, and only where the browser allows it", async () => {
  // Loaded together, so that the store and this test hold the same engine.
  const load = createRequire(import.meta.url), { sound } = load("../src/world/sound/engine.ts"), { useSound } = load("../src/world/sound/store.ts");
  const start = useSound.getState(), { allowed, play, pause } = sound;
  let may = false, plays = 0;
  Object.assign(sound, { allowed: async () => may, play: async () => { plays += 1; return true; }, pause: () => {} });
  const from = (state) => useSound.setState({ ...start, playing: false, blocked: false, muted: false, ...state });
  try {
    from({ wish: "unasked" });
    await useSound.getState().arrive();
    assert.deepEqual([plays, useSound.getState().blocked], [0, true], "blocked: ask once");
    useSound.getState().decline();
    may = true;
    for (const state of [{ wish: "declined" }, { wish: "paused" }, { wish: "on", muted: true }]) {
      from(state);
      await useSound.getState().arrive();
      assert.deepEqual([plays, useSound.getState().playing], [0, false], JSON.stringify(state));
    }
    for (const wish of ["unasked", "on"]) {
      from({ wish });
      await useSound.getState().arrive();
      assert.equal(useSound.getState().playing, true, wish);
    }
    assert.equal(plays, 2);
    await useSound.getState().toggle();
    assert.equal(useSound.getState().wish, "paused", "their own pause is remembered");
    useSound.getState().set({ muted: true });
    useSound.getState().set({ muted: false });
    assert.equal(useSound.getState().playing, false, "unmuting does not undo a pause");
  } finally {
    Object.assign(sound, { allowed, play, pause });
    useSound.setState(start);
  }
});
