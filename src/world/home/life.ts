import { useWorldStore } from "../store";
import { bindPerson } from "../characters/Person";
import { follow, STAND, type Pose } from "../characters/rig";
import { Actor, Blink, Director } from "../behaviour/actor";
import { createDog } from "../behaviour/dog";
import { munch, slumber, standing, STRIDE, walking } from "../behaviour/poses";
import { Daily, HABITS, isHome, seeded, type Doing } from "../behaviour/day";
import { KEEPER, READER, RESEARCHER, stateFor } from "../behaviour/routines";
import { groundAt, ROUTE, type Composition } from "../layout";
import type { WorldTime } from "../palette";

const ease = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

export interface Life {
  greet(who: "reader" | "explorer" | "researcher" | "dog" | "bird" | "keeper"): void;
  /** Sir Quillion is no longer needed. If it is late, he goes back to sleep. */
  dismiss(): void;
  setTime(time: WorldTime): void;
  setRunning(running: boolean): void;
  resize(): void;
  stop(): void;
}

/** Runs everything alive in the clearing from one animation frame loop. */
export function bringToLife(stage: HTMLElement, options: { gentle: boolean; time: WorldTime; still: () => boolean }): Life {
  const find = <T extends Element>(selector: string) => stage.querySelector<T>(selector);
  const actorNode = (name: string) => find<HTMLElement>(`[data-actor="${name}"]`);
  const bind = (name: string) => bindPerson(actorNode(name)!.querySelector("svg")!);
  const parts = (name: string) => {
    const map = new Map<string, SVGElement>();
    actorNode(name)!.querySelectorAll<SVGElement>("[data-a]").forEach((node) => map.set(node.dataset.a!, node));
    return (part: string, transform: string) => map.get(part)?.setAttribute("transform", transform);
  };

  let view: Composition = "wide";
  let unit = 1;
  let clock = 0;
  const director = new Director();
  const random = seeded("clearing");
  // Everyone here keeps the same timetable as the people further along the path.
  const days = Object.fromEntries((["reader", "explorer", "researcher", "keeper", "dog", "bird", "rabbit"] as const).map((who) => [who, new Daily(HABITS[who], `clearing ${who}`, options.time, "still")])) as Record<"reader" | "explorer" | "researcher" | "keeper" | "dog" | "bird" | "rabbit", Daily>;
  const shown = new Map<string, Doing>();
  /** Writes what they are doing on their element, and says whether it has just changed. */
  const turnsTo = (who: keyof typeof days) => {
    const { doing } = days[who];
    if (shown.get(who) === doing) return false;
    shown.set(who, doing);
    actorNode(who)!.dataset.doing = doing;
    return true;
  };

  const reader = new Actor(READER, "read", director, random);
  const drawReader = bind("reader");
  const readerBlink = new Blink(random);
  const researcher = new Actor(RESEARCHER, "write", director, random);
  const drawResearcher = bind("researcher");
  const researcherBlink = new Blink(random);

  const keeper = new Actor(KEEPER, "stand", director, random);
  const drawKeeper = bind("keeper");
  const keeperBlink = new Blink(random);
  let talking = false;

  const SITTERS = { reader: { actor: reader, start: "read", as: {} }, researcher: { actor: researcher, start: "write", as: { reading: "think" } }, keeper: { actor: keeper, start: "stand", as: { reading: "read", interacting: "stand" } } } as const;
  const updateSitter = (who: keyof typeof SITTERS, dt: number, snap = false) => {
    // Somebody talking to a visitor is awake, whatever the hour.
    const doing: Doing = who === "keeper" && talking ? "interacting" : days[who].doing;
    const { actor, start, as } = SITTERS[who], state = stateFor(doing, start, as);
    if (turnsTo(who)) { if (snap) actor.settle(state); else if (actor.state !== state) actor.enter(state); }
    days[who].arrive();
    if (isHome(doing) && ![state, "wave", "stir"].includes(actor.state)) actor.enter(state);
    if (!snap) actor.update(dt, clock);
  };

  // The Explorer walks the path, stops on the bridge, and turns back at each end.
  const walkerNode = actorNode("explorer")!;
  const walkerFlip = walkerNode.querySelector<SVGElement>("svg")!;
  const drawWalker = bind("explorer");
  const walkerBlink = new Blink(random);
  const walker = { x: -150, direction: 1, phase: 0, pause: 0, age: 0, act: "idle" as keyof typeof standing, stirred: 0, leg: "middle" as "from" | "middle" | "to", pose: { ...STAND } as Pose };
  const place = (node: HTMLElement, x: number, y: number) => { node.style.transform = `translate3d(${(x * unit).toFixed(1)}px,${(y * unit).toFixed(1)}px,0)`; };
  const updateWalker = (dt: number) => {
    const route = ROUTE[view], day = days.explorer;
    turnsTo("explorer");
    if (day.doing === "returning_home" || isHome(day.doing)) {
      // Home is the end of the path by the hut.
      const left = route.to - walker.x;
      if (!dt) { walker.x = route.to; day.arrive(); Object.assign(walker.pose, slumber[day.doing === "sleeping" ? "sleep" : "rest"](1)); }
      else if (left > 0.5 && day.doing !== "waking") {
        const step = Math.min(34 * dt, left);
        walker.x += step;
        walker.direction = 1;
        walker.phase += (step * Math.PI) / (2 * STRIDE * route.scale);
        follow(walker.pose, walking(walker.phase), dt, 18);
      } else {
        day.arrive();
        walker.direction = 1;
        walker.age += dt;
        const act = walker.stirred > 0 ? slumber.stir(2.8 - walker.stirred) : slumber[({ preparing_to_sleep: "yawn", resting: "rest", waking: "rise" } as Partial<Record<Doing, "yawn" | "rest" | "rise">>)[day.doing] ?? "sleep"](walker.age);
        walker.stirred = Math.max(0, walker.stirred - dt);
        follow(walker.pose, act, dt, 3);
        walker.leg = "middle";
        walker.pause = 0;
      }
    } else if (walker.pause > 0) {
      walker.pause -= dt;
      walker.age += dt;
      follow(walker.pose, standing[walker.act](walker.age), dt, 8);
      if (walker.pause <= 0) {
        if (walker.x >= route.to - 2) walker.direction = -1;
        if (walker.x <= route.from + 2) walker.direction = 1;
        walker.leg = Math.abs(walker.x - route.middle) < 3 ? (walker.direction > 0 ? "to" : "from") : "middle";
      }
    } else {
      const goal = route[walker.leg];
      const step = Math.min(30 * dt, Math.abs(goal - walker.x));
      walker.direction = goal > walker.x ? 1 : -1;
      walker.x += step * walker.direction;
      walker.phase += (step * Math.PI) / (2 * STRIDE * route.scale);
      follow(walker.pose, walking(walker.phase), dt, 18);
      if (Math.abs(goal - walker.x) < 0.5) {
        walker.age = 0;
        const skip = walker.leg === "middle" && random() < 0.3;
        walker.act = walker.leg === "middle" ? "lookDown" : walker.leg === "from" ? "wave" : random() < 0.5 ? "point" : "hatTip";
        walker.pause = skip ? 0.01 : walker.leg === "middle" ? 4 + random() * 4 : 2.2;
        // Passing the tree, the Explorer waves and the reader waves back.
        if (walker.leg === "from" && !skip) window.setTimeout(() => running && !isHome(days.reader.doing) && reader.enter("wave"), 900);
      }
    }
    place(walkerNode, walker.x, groundAt(walker.x, view) + 3);
    walkerFlip.style.transform = walker.direction < 0 ? "scaleX(-1)" : "";
  };

  const dog = createDog(parts("dog"));

  // The bird sleeps in the nest on the signpost. By day it perches there, and flies off now and then.
  const birdNode = actorNode("bird")!;
  const birdPart = parts("bird");
  const bird = { away: 0, face: -1, age: 0, tuck: 0 };
  const updateBird = (dt: number, snap = false) => {
    const day = days.bird, home = day.doing === "returning_home" || isHome(day.doing);
    turnsTo("bird");
    bird.age += dt;
    const goal = day.doing === "flying" ? 1 : 0, before = bird.away;
    bird.away = snap ? 0 : goal > before ? Math.min(1, before + dt / 2.6) : Math.max(0, before - dt / 2.3);
    if (bird.away === 0) day.arrive();
    birdNode.style.visibility = bird.away === 1 ? "hidden" : "visible";
    const flying = bird.away > 0, k = ease(bird.away), asleep = day.doing === "sleeping";
    bird.tuck += ((asleep && !flying ? 1 : 0) - bird.tuck) * (snap ? 1 : 1 - Math.exp(-dt * 1.6));
    const beat = Math.sin(clock * 24), hop = home || flying ? 0 : Math.max(0, Math.sin(bird.age * 1.3)) ** 24 * 9;
    place(birdNode, 620 * k, -230 * k - Math.sin(k * Math.PI) * 40 + (flying ? beat * -3 : home ? 4 : -hop));
    bird.face = flying ? (goal ? 1 : -1) : day.doing === "preparing_to_sleep" ? (Math.sin(bird.age * 2.6) > 0 ? 1 : -1) : home ? 1 : Math.sin(bird.age * 0.55) > 0.2 ? 1 : -1;
    const looking = Math.round(Math.sin(bird.age * 2.1) * 2) * 7;
    birdPart("flip", `scale(${bird.face} ${(1 - bird.tuck * 0.12 + Math.sin(clock * 1.5) * 0.03 * bird.tuck).toFixed(3)}) rotate(${flying ? -12 : 0})`);
    birdPart("wing", flying ? `translate(-2 -14) scale(1 ${(beat * 1.5).toFixed(2)}) translate(2 14)` : `translate(${(bird.tuck * 4).toFixed(1)} 0) scale(${(1 + bird.tuck * 0.16).toFixed(2)})`);
    birdPart("head", `translate(${(-7 * bird.tuck).toFixed(1)} ${(8 * bird.tuck).toFixed(1)}) rotate(${flying ? 6 : (looking * (1 - bird.tuck) + 24 * bird.tuck).toFixed(1)} 2 -16)`);
  };

  const rabbitNode = actorNode("rabbit")!;
  const rabbitPart = parts("rabbit");
  const rabbit = { x: 0, direction: 1, hop: 1, wait: 4 };
  const updateRabbit = (dt: number, snap = false) => {
    const reach = view === "wide" ? 250 : 74, day = days.rabbit, home = day.doing === "returning_home" || (isHome(day.doing) && !(day.time === "day" && day.doing === "resting"));
    turnsTo("rabbit");
    if (snap && home) Object.assign(rabbit, { x: 0, hop: 1, direction: 1 });
    if (home && rabbit.hop >= 1) {
      // Back to the burrow, a hop at a time.
      if (rabbit.x > 1) { rabbit.direction = -1; rabbit.hop = 0; } else { rabbit.direction = 1; day.arrive(); }
    } else if (rabbit.hop >= 1 && day.doing !== "walking") rabbit.wait = Math.max(rabbit.wait, 0.4);
    if (rabbit.hop < 1) {
      rabbit.hop = Math.min(1, rabbit.hop + dt / 0.44);
      rabbit.x = Math.max(0, Math.min(reach, rabbit.x + rabbit.direction * dt * 62));
    } else if (!home && (rabbit.wait -= dt) <= 0) {
      if (rabbit.x >= reach - 1) rabbit.direction = -1;
      if (rabbit.x <= 1) rabbit.direction = 1;
      rabbit.hop = 0;
      rabbit.wait = random() < 0.6 ? 0.12 : 2.5 + random() * 5;
    }
    const lift = Math.sin(rabbit.hop * Math.PI);
    place(rabbitNode, rabbit.x, -lift * 15);
    rabbitPart("flip", `scale(${rabbit.direction} 1) rotate(${(Math.cos(rabbit.hop * Math.PI) * -9 * (rabbit.hop < 1 ? 1 : 0)).toFixed(1)})`);
    rabbitPart("ear", `rotate(${(-lift * 16 + Math.sin(clock * 2.2) ** 14 * 9).toFixed(1)} 13 -36)`);
  };

  const butterflies = Array.from(stage.querySelectorAll<HTMLElement>('[data-actor^="fly"]'), (node, i) => ({ node, i }));
  const updateButterflies = () => {
    for (const { node, i } of butterflies) {
      const s = clock * (0.32 + i * 0.05) + i * 2.4;
      place(node, Math.sin(s) * 82 + Math.sin(s * 2.7) * 26, Math.cos(s * 1.4) * 34 + Math.sin(clock * 3.1 + i) * 7);
    }
  };

  const draw = () => {
    const gust = 0.75 + Math.sin(clock * 0.37) * 0.45;
    drawReader(reader.pose, clock, gust);
    drawResearcher(researcher.pose, clock + 1.7, gust);
    drawKeeper(keeper.pose, clock + 3.1, gust);
    drawWalker(walker.pose, clock + 3.1, gust);
  };

  /** Everyone straight to where they should be, for when nobody saw them get there. */
  const settle = () => {
    shown.clear();
    updateSitter("reader", 0, true);
    updateSitter("researcher", 0, true);
    updateSitter("keeper", 0, true);
    updateWalker(0);
    turnsTo("dog");
    dog.update(0, clock, days.dog.doing);
    updateBird(0, true);
    updateRabbit(0, true);
    updateButterflies();
    draw();
  };

  let frame = 0;
  let last = 0;
  let running = false;
  let told = false;
  const step = 1 / (options.gentle ? 32 : 70);
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = (now - last) / 1000;
    if (dt < step) return;
    last = now;
    const safe = Math.min(dt, 0.05) * (useWorldStore.getState().gentle ? 0.5 : 1);
    clock += safe;
    for (const day of Object.values(days)) day.update(safe);
    updateSitter("reader", safe);
    updateSitter("researcher", safe);
    updateSitter("keeper", safe);
    updateWalker(safe);
    const [a, b, c, d] = [reader.pose.lid, researcher.pose.lid, walker.pose.lid, keeper.pose.lid];
    reader.pose.lid = Math.max(a, readerBlink.update(safe));
    researcher.pose.lid = Math.max(b, researcherBlink.update(safe));
    walker.pose.lid = Math.max(c, walkerBlink.update(safe));
    keeper.pose.lid = Math.max(d, keeperBlink.update(safe));
    draw();
    // Blinks sit on top of the pose; put the pose's own eyelids back.
    reader.pose.lid = a; researcher.pose.lid = b; walker.pose.lid = c; keeper.pose.lid = d;
    days.dog.arrive();
    turnsTo("dog");
    dog.update(safe, clock, days.dog.doing);
    updateBird(safe);
    updateRabbit(safe);
    updateButterflies();
  };

  const life: Life = {
    greet(who) {
      if (who === "keeper") {
        talking = true;
        actorNode("keeper")!.dataset.awake = "";
        if (running) keeper.enter("wave");
        else settle();
      }
      if (who === "reader" || who === "researcher") SITTERS[who].actor.enter(isHome(days[who].doing) ? "stir" : "wave");
      if (who === "explorer" && isHome(days.explorer.doing)) walker.stirred = 2.8;
      else if (who === "explorer") { walker.act = random() < 0.5 ? "wave" : "hatTip"; walker.age = 0; walker.pause = 2.2; }
      if (who === "dog") dog.pet();
      if (who === "bird") bird.age = 0;
    },
    dismiss() {
      if (!talking) return;
      talking = false;
      delete actorNode("keeper")!.dataset.awake;
      if (running) keeper.enter(stateFor(days.keeper.doing, "stand", SITTERS.keeper.as));
      else settle();
    },
    setTime(next) {
      // The first call only says what hour it is for this visitor; nobody has seen anything change.
      const first = !told;
      told = true;
      for (const day of Object.values(days)) if (day.time !== next || first) day.set(next, running && !first ? "watched" : options.still() ? "still" : "fresh");
      if (!running || first) settle();
    },
    setRunning(next) {
      if (next === running) return;
      running = next;
      cancelAnimationFrame(frame);
      if (running) { last = performance.now(); frame = requestAnimationFrame(tick); }
    },
    resize() {
      const { width, height } = stage.getBoundingClientRect();
      unit = height / 900;
      const next: Composition = width / height < 1 ? "tall" : "wide";
      if (next !== view) { view = next; walker.x = ROUTE[view].middle - 40; walker.leg = "middle"; }
      place(walkerNode, walker.x, groundAt(walker.x, view) + 3);
      if (!running) settle();
    },
    stop() { cancelAnimationFrame(frame); running = false; },
  };
  life.resize();
  return life;
}
