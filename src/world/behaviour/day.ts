import type { WorldTime } from "../palette";

/**
 * The shared timetable. Everyone in the world, from Sir Quillion to the smallest wisp, has an
 * entry in HABITS and a `Daily` that says what they are doing now. Drawing and movement live
 * elsewhere; nothing here touches the page, so the whole day can be tested without a browser.
 */
export type Doing =
  | "idle" | "walking" | "reading" | "working" | "eating" | "interacting"
  | "waking" | "returning_home" | "preparing_to_sleep" | "resting" | "sleeping"
  | "flying" | "feeding" | "playing" | "climbing" | "perching"
  | "absent" | "emerging" | "glowing" | "floating" | "circling" | "observing" | "disappearing";

/** Shortest and longest stay, in seconds. */
const LASTS: Record<Doing, [number, number]> = {
  idle: [5, 9], walking: [9, 18], reading: [14, 26], working: [14, 26], eating: [7, 10], interacting: [5, 8],
  waking: [3, 4.4], returning_home: [45, 45], preparing_to_sleep: [5, 8], resting: [14, 24], sleeping: [16, 30],
  flying: [3, 5], feeding: [6, 11], playing: [7, 12], climbing: [6, 9], perching: [6, 11],
  absent: [30, 40], emerging: [3.5, 5], glowing: [6, 9], floating: [9, 15], circling: [10, 16], observing: [6, 10], disappearing: [2.5, 3.5],
};

export interface Habits {
  kind: "person" | "animal" | "spirit";
  /** Where they sleep, or which building they belong to. */
  home: string;
  /** What they get up to while they are about. Spirits have only `night`; a person who has one keeps the night watch and never goes to bed. */
  dawn?: Doing[];
  day?: Doing[];
  /** Work that is only done in the evening. Without it they go home at dusk; with it, when night falls. */
  dusk?: Doing[];
  night?: Doing[];
}

const person = (home: string, dawn: Doing[], day: Doing[]): Habits => ({ kind: "person", home, dawn, day });
const animal = (home: string, dawn: Doing[], day: Doing[]): Habits => ({ kind: "animal", home, dawn, day });
const spirit = (home: string, night: Doing[]): Habits => ({ kind: "spirit", home, night });

/** The same day, with something still to do in the evening. */
const late = (dusk: Doing[], habits: Habits): Habits => ({ ...habits, dusk });

export const HABITS = {
  // The clearing
  reader: person("against the great tree, under the lantern", ["reading", "eating"], ["reading"]),
  explorer: person("beside the path, near the hut", ["walking"], ["walking"]),
  researcher: person("next to the flower, so as not to miss it", ["reading", "working"], ["working", "reading", "eating"]),
  dog: animal("a warm patch near a friend", ["playing", "idle"], ["playing", "resting", "idle"]),
  bird: animal("a nest on the signpost", ["flying", "perching"], ["perching", "flying"]),
  // Along the path
  host: person("on the grass below the photograph", ["idle", "eating"], ["idle", "interacting"]),
  guide: person("where the walk ends", ["walking", "idle"], ["walking", "interacting", "eating"]),
  scholar: person("where the last chapter finished", ["reading"], ["reading", "reading", "eating"]),
  builder: person("beside the bench", ["eating", "working"], ["working", "working", "eating"]),
  cheer: person("under the bunting", ["idle"], ["interacting", "idle", "eating"]),
  // The last post goes out at dusk.
  messenger: late(["walking", "reading"], person("against the postbox, bag shut", ["walking", "reading"], ["walking", "reading", "idle"])),
  // The kingdom
  keeper: person("the good chair by the torch", ["reading"], ["idle", "reading", "interacting"]),
  gate: person("the guard room in the west gatehouse", ["idle"], ["idle", "interacting"]),
  patrol: person("the guard room in the east gatehouse", ["walking"], ["walking", "interacting", "walking"]),
  sleeper: person("his tree", ["eating", "idle"], ["idle"]),
  // The inventor's castle
  // Checks the day's drawings, and puts the tools away.
  inventor: late(["reading", "working"], person("the chair by the drawing table", ["reading", "eating"], ["working", "working", "eating"])),
  // The forge is at its best once the light goes.
  smith: late(["working", "eating"], person("the warm side of the forge", ["eating", "working"], ["working", "working", "eating"])),
  binder: person("under the desk, on the soft shavings", ["eating", "working"], ["working", "working", "eating"]),
  sentry: { ...person("the workshop door, day and night", ["idle"], ["idle", "interacting"]), night: ["idle", "interacting"] } as Habits,
  archer: person("the hay behind the target", ["eating", "idle"], ["idle", "interacting"]),
  porter: person("a bench inside the arch", ["idle"], ["idle", "interacting"]),
  herald: person("the bench by the castle path", ["reading"], ["reading", "idle", "interacting"]),
  // The Ancient Library
  // Candles to light, and books to put back.
  librarian: late(["working", "interacting"], person("the bottom step of the winding stair", ["working", "reading"], ["working", "reading", "interacting"])),
  seeker: person("the marble floor, which is warmer than it looks", ["reading", "eating"], ["reading", "reading", "eating"]),
  tortoise: animal("the warm end of the hearth rug", ["walking", "feeding"], ["walking", "walking", "resting"]),
  // The Nexus
  experimenter: person("the desk, on a folded coat", ["working", "eating"], ["working", "working", "reading", "eating"]),
  notetaker: person("a cushion under the logbook", ["working", "reading"], ["working", "walking", "working", "eating"]),
  tester: person("a stool between the testing stations", ["working", "eating"], ["working", "working", "reading", "eating"]),
  // Waits up for the first stars.
  stargazer: late(["reading", "eating"], person("the warm step of the laboratory door", ["reading", "eating"], ["reading", "reading", "eating"])),
  // One last round of the laboratory before it charges.
  robot: late(["walking", "observing"], animal("its charging plate, by the desk", ["idle", "walking"], ["walking", "observing", "interacting"])),
  frog: { ...animal("a warm stone at the edge of the pool", ["resting"], ["resting"]), night: ["idle", "interacting", "walking"] } as Habits,
  // The Storyteller's Haven. The Storyteller keeps the fire in, so they are up all night.
  storyteller: { ...person("the log by the campfire", ["reading"], ["reading", "reading", "interacting"]), night: ["reading", "interacting"] } as Habits,
  parting: { ...person("the last bench before the trees", ["reading"], ["reading", "interacting"]), night: ["reading", "interacting"] } as Habits,
  visitor: { ...animal("the warm side of the campfire", ["walking", "idle"], ["walking", "idle", "resting"]), night: ["idle", "walking"] } as Habits,
  // At the outpost, on the Contact page
  signaller: { ...person("the foot of the signal tower", ["idle"], ["idle", "interacting"]), night: ["idle", "interacting"] } as Habits,
  footpad: animal("the heather behind the postbox", ["walking", "idle"], ["walking", "idle", "resting"]),
  // Animals
  nestling: animal("the nest on the lamppost", ["flying", "perching"], ["perching", "flying", "feeding", "interacting"]),
  rabbit: animal("a burrow", ["walking", "feeding"], ["walking", "feeding", "resting"]),
  deer: animal("the bushes by the castle wall", ["walking", "feeding"], ["feeding", "feeding", "walking"]),
  squirrel: animal("a drey in the tree", ["feeding", "climbing"], ["climbing", "feeding", "idle"]),
  hedgehog: late(["walking", "feeding"], animal("a heap of leaves", ["walking", "feeding"], ["feeding", "walking", "resting"])),
  fox: late(["walking", "idle"], animal("under the hedge", ["idle"], ["idle", "resting"])),
  duck: animal("the reeds", ["walking"], ["feeding", "walking"]),
  cat: animal("the sunny side of the workshop", ["idle"], ["resting"]),
  // The night shift. Each haunts one building, for a reason (see kingdom/spirits.ts).
  warden: spirit("the castle", ["circling", "observing", "floating"]),
  archivist: spirit("the ruined library", ["observing", "floating"]),
  hoot: spirit("the watchtower", ["observing", "circling", "observing"]),
  wisp: spirit("the stone bridge", ["floating", "circling"]),
  lodger: spirit("the old keep", ["observing", "floating"]),
  undine: spirit("the glowing pool", ["circling", "floating", "observing"]),
  droplet: spirit("the smaller waterfall", ["floating", "circling"]),
  sprig: spirit("the great tree in the forest", ["observing", "floating", "circling"]),
  prism: spirit("the crystal on the heather hill", ["glowing", "floating", "circling"]),
} satisfies Record<string, Habits>;
export type Who = keyof typeof HABITS;

/** Small, fast and repeatable: the same name always lives the same day. */
export function seeded(name: string): () => number {
  let a = 2166136261;
  for (const letter of name) a = Math.imul(a ^ letter.charCodeAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AT_HOME = new Set<Doing>(["sleeping", "resting", "preparing_to_sleep", "waking", "absent"]);
export const isHome = (doing: Doing) => AT_HOME.has(doing);

/**
 * How to begin a new part of the day.
 * `watched`: someone is looking, so walk home before sleeping. `fresh`: nobody saw, so arrive
 * already settled, except at dawn and dusk, whose waking and homecoming are worth seeing.
 * `still`: movement is switched off, so go straight to how it ends.
 */
export type Entrance = "watched" | "fresh" | "still";

/** What happens once on entering a part of the day, and what goes round after that. */
export function plan(habits: Habits, time: WorldTime, entrance: Entrance, home: boolean): { first: Doing[]; then: Doing[] } {
  const { kind, dawn = [], day = [], night = [] } = habits;
  if (kind === "spirit") {
    const about = time === "night" || time === "dusk";
    const then: Doing[] = time === "night" ? night : about ? ["glowing"] : ["absent"];
    if (entrance === "still" || (entrance === "fresh" && time !== "dusk")) return { first: [], then };
    return { first: about ? (home ? ["emerging"] : []) : home ? [] : ["disappearing"], then };
  }
  if (night.length) return { first: [], then: { dawn, day, dusk: night, night }[time] };
  const then: Doing[] = { dawn, day, dusk: ["resting" as const], night: ["sleeping" as const] }[time];
  if (entrance === "still") return { first: [], then };
  if (time === "dawn") return { first: entrance === "fresh" ? ["sleeping", "waking"] : home ? ["waking"] : [], then };
  if (time === "dusk" && habits.dusk) return { first: home && entrance === "watched" ? ["waking"] : [], then: habits.dusk };
  if (time === "day") return { first: entrance === "watched" && home ? ["waking"] : [], then };
  const settle: Doing[] = home ? ["preparing_to_sleep"] : ["returning_home", "preparing_to_sleep"];
  if (time === "night") return { first: entrance === "fresh" ? [] : settle, then };
  return { first: entrance === "fresh" ? [day[0], "returning_home", "preparing_to_sleep"] : home ? [] : settle, then };
}

/** One inhabitant's day. Call `update` with the seconds that have passed. */
export class Daily {
  doing: Doing = "sleeping";
  age = 0;
  private first: Doing[] = [];
  private then: Doing[] = [];
  private stay = 0;
  private readonly random: () => number;

  constructor(readonly habits: Habits, seed: string, public time: WorldTime, entrance: Entrance = "fresh") {
    this.random = seeded(seed);
    this.set(time, entrance);
  }

  set(time: WorldTime, entrance: Entrance): void {
    this.time = time;
    const home = entrance === "watched" ? isHome(this.doing) : time === "dawn" || time === "night";
    const { first, then } = plan(this.habits, time, entrance, this.habits.kind === "spirit" && entrance === "fresh" ? true : home);
    this.first = [...first];
    this.then = then;
    this.begin(this.first.shift() ?? then[0]);
    // Nobody wakes, or turns in, at the same moment as their neighbour.
    if (this.first.length && !isHome(this.doing) && this.doing !== "returning_home") this.stay = 2 + this.random() * 9;
    if (time === "dawn" && this.doing === "sleeping") this.stay = 1.5 + this.random() * 6;
  }

  /** They have reached home, so the walk is over. */
  arrive(): void {
    if (this.doing === "returning_home") this.advance();
  }

  update(dt: number): void {
    this.age += dt;
    if (this.age >= this.stay) this.advance();
  }

  private advance(): void {
    const others = this.then.filter((doing) => doing !== this.doing);
    const choices = others.length ? others : this.then;
    this.begin(this.first.shift() ?? choices[Math.floor(this.random() * choices.length)]);
  }

  private begin(doing: Doing): void {
    const [low, high] = LASTS[doing];
    this.doing = doing;
    this.age = 0;
    this.stay = low + this.random() * (high - low);
  }
}
