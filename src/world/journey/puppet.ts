import { useEffect, useRef } from "react";
import { Actor, Blink, Director } from "../behaviour/actor";
import { HABITS, isHome, seeded, type Doing, type Who } from "../behaviour/day";
import { live } from "../behaviour/live";
import { STRIDE, walking } from "../behaviour/poses";
import { mayMove } from "../behaviour/ticker";
import { stateFor, type Routine } from "../behaviour/routines";
import { bindPerson } from "../characters/Person";
import { follow } from "../characters/rig";

const director = new Director();
const SPEED = 34;

export interface Part {
  who: Who;
  routine: Routine;
  /** The state for anything the routine has no special state for. */
  start: string;
  /** States for particular parts of the day. */
  as?: Partial<Record<Doing, string>>;
  /** The `data-door` marks they go in by, and sleep behind. */
  door?: { at: string; bunk: string };
}
export interface Puppet {
  actor: Actor;
  /** Is there anyone to talk to, or only a sleeper? */
  asleep: () => boolean;
  /** Asleep, or on the way there or back. */
  drowsy: () => boolean;
  /** Keeps them up, whatever the hour, until called again with false. */
  attend: (attending: boolean) => void;
}

/** Who greets whom when they pass. */
const GREETS: Partial<Record<Who, Who>> = { patrol: "gate", gate: "patrol", guide: "researcher" };
/** People within calling distance, so that one can greet another. */
const nearby = new Map<string, Puppet>();

/** Brings the drawn person inside `root` to life while on screen, walking `stroll` units back and forth. */
export function usePuppet({ who, routine, start, as, door }: Part, seed: string, stroll = 0) {
  const root = useRef<HTMLDivElement>(null);
  const puppet = useRef<Puppet | null>(null);
  useEffect(() => {
    const node = root.current;
    const drawing = node?.querySelector<SVGSVGElement>(".j-body > svg");
    const mover = drawing?.parentElement;
    if (!node || !drawing || !mover) return;
    const draw = bindPerson(drawing);
    const random = seeded(`${who} ${seed}`);
    const blink = new Blink(random);
    const person = new Actor(routine, start, director, random);
    const offset = random() * 6;
    const walk = { x: 0, direction: 1, phase: 0, rest: 1 + random() * 2, indoors: 0 };
    let doing: Doing | null = null;
    let attending = false;
    // Measured on the page, because the castle scales with the window and the people do not.
    const mark = (name: string) => {
      const from = node.getBoundingClientRect(), to = document.querySelector(`[data-door="${name}"]`)?.getBoundingClientRect();
      const unit = from.width / 210 || 1;
      return to ? { x: (to.x + to.width / 2 - from.x - from.width / 2) / unit, y: (to.y + to.height / 2 - from.y - from.height * 0.93) / unit } : { x: 0, y: 0 };
    };
    let way = { x: 0, y: 0 };
    const paint = () => {
      if (!stroll && !door) return;
      const k = walk.indoors;
      if (door && k === 1) {
        const bunk = mark(door.bunk);
        mover.style.setProperty("--walked", bunk.x.toFixed(1));
        mover.style.setProperty("--risen", bunk.y.toFixed(1));
      } else {
        mover.style.setProperty("--walked", (walk.x + (way.x - walk.x) * k).toFixed(1));
        if (door) mover.style.setProperty("--risen", (way.y * k).toFixed(1));
      }
      const small = 1 - 0.58 * k;
      drawing.style.transform = `scale(${(small * walk.direction).toFixed(3)}, ${small.toFixed(3)})`;
      if (door) drawing.style.opacity = Math.min(1, (1 - k) * 12).toFixed(2);
    };
    const stepWith = (distance: number, towards: number, dt: number) => {
      walk.direction = towards;
      walk.phase += (distance * Math.PI) / (2 * STRIDE);
      follow(person.pose, walking(walk.phase), dt, 14);
    };
    const hail = () => {
      const other = nearby.get(GREETS[who] ?? "");
      if (!other || other.drowsy()) return false;
      other.actor.enter("wave");
      return true;
    };
    const { daily, stop } = live(node, HABITS[who], `${who} ${seed}`, (dt, clock, day, snap) => {
      const now = attending ? "interacting" : day.doing;
      if (now !== doing) {
        doing = now;
        // Placed where they stand, nobody is on the way there yet; it is measured when they set off.
        if (door && !snap) way = mark(door.at);
        const state = stateFor(now, start, as);
        if (snap) person.settle(state); else if (person.state !== state) person.enter(state);
        if (now === "interacting" && !attending && !snap) hail();
      }
      const home = isHome(now) && now !== "waking";
      if (snap) {
        walk.indoors = door && isHome(now) ? 1 : 0;
        if (home) { walk.x = 0; walk.direction = 1; }
        paint();
        draw(person.pose, clock + offset, 0.8);
        return;
      }
      const speed = SPEED * dt * (now === "returning_home" ? 1.25 : 1);
      const far = Math.hypot(way.x - walk.x, way.y) || 1;
      if (now === "returning_home" && door) {
        walk.indoors = Math.min(1, walk.indoors + speed / far);
        stepWith(speed, way.x > walk.x ? 1 : -1, dt);
        if (walk.indoors === 1) { walk.x = 0; day.arrive(); }
      } else if (door && walk.indoors > 0 && !isHome(now)) {
        // Out through the door and back to their post.
        walk.indoors = Math.max(0, walk.indoors - speed / far);
        stepWith(speed, way.x > walk.x ? -1 : 1, dt);
        if (walk.indoors === 0) walk.direction = 1;
      } else if (now === "returning_home") {
        const step = Math.min(speed, walk.x);
        walk.x -= step;
        if (step > 0) stepWith(step, -1, dt);
        if (walk.x <= 0) { walk.direction = 1; day.arrive(); }
      } else if (now === "walking" && stroll && person.state !== "wave" && (walk.rest -= dt) <= 0) {
        const step = Math.min(speed, walk.direction > 0 ? stroll - walk.x : walk.x);
        walk.x += step * walk.direction;
        stepWith(step, walk.direction, dt);
        if (walk.x <= 0 || walk.x >= stroll) {
          walk.rest = 4 + random() * 5;
          // The one on patrol salutes whoever is at the gate, who salutes back.
          if (walk.x <= 0 && hail()) person.enter("wave");
          walk.direction *= -1;
        }
      } else {
        // After answering somebody, back to bed or back to lunch.
        const usual = stateFor(now, start, as);
        if ((isHome(now) || now === "eating") && ![usual, "wave", "stir", "peek"].includes(person.state)) person.enter(usual);
        person.update(dt, clock);
      }
      paint();
      const lid = person.pose.lid;
      person.pose.lid = Math.max(lid, blink.update(dt));
      draw(person.pose, clock + offset, 0.8);
      person.pose.lid = lid;
    });
    const self: Puppet = {
      actor: person,
      asleep: () => !attending && daily.doing === "sleeping",
      drowsy: () => !attending && isHome(daily.doing),
      attend: (next) => {
        if (attending === next) return;
        attending = next;
        doing = next ? "interacting" : null;
        if (next) person.enter(stateFor("interacting", start, as));
        if (next) node.dataset.awake = ""; else delete node.dataset.awake;
        if (mayMove()) return;
        person.settle(stateFor(next ? "interacting" : daily.doing, start, as));
        draw(person.pose, 0, 0.8);
      },
    };
    puppet.current = self;
    nearby.set(who, self);
    return () => {
      stop();
      director.release(person);
      puppet.current = null;
      if (nearby.get(who) === self) nearby.delete(who);
      for (const name of ["--walked", "--risen"]) mover.style.removeProperty(name);
      drawing.style.transform = drawing.style.opacity = "";
    };
  }, [who, routine, start, as, door, seed, stroll]);
  return { root, puppet };
}
