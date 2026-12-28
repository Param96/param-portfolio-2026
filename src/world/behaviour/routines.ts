import type { State } from "./actor";
import type { Doing } from "./day";
import { building, delivering, dozing, guarding, keeping, lookout, munch, noting, reading, slumber, standing, welcoming, type Motion } from "./poses";

/** Every routine has a "wave" state, used when a visitor says hello. */
export type Routine = Record<string, State>;

/** What everyone does the same way: get up, eat, turn in, sleep. `up` is how this person stands or sits by day. */
const everyone = (up: Motion) => ({
  rise: { motion: slumber.rise, seconds: [9, 9], next: ["rise"], rate: 4 },
  eat: { motion: munch((t) => up(t, t)), seconds: [9, 9], next: ["eat"], rate: 6 },
  yawn: { motion: slumber.yawn, seconds: [20, 20], next: ["yawn"], rate: 3 },
  rest: { motion: slumber.rest, seconds: [20, 20], next: ["rest"], rate: 3 },
  sleep: { motion: slumber.sleep, seconds: [30, 30], next: ["sleep"], rate: 2.4 },
  stir: { motion: slumber.stir, seconds: [2.8, 2.8], next: ["sleep"], rate: 5 },
}) satisfies Routine;

/** Which state each part of the day calls for. Anything missing means "the usual". */
const COMMON: Partial<Record<Doing, string>> = { waking: "rise", eating: "eat", preparing_to_sleep: "yawn", resting: "rest", sleeping: "sleep" };
export const stateFor = (doing: Doing, usual: string, own: Partial<Record<Doing, string>> = {}) => own[doing] ?? COMMON[doing] ?? usual;

export const READER: Routine = {
  ...everyone(reading.read),
  read: { motion: reading.read, seconds: [6, 11], next: ["turnPage", "turnPage", "lookUp", "stretch"] },
  turnPage: { motion: reading.turnPage, seconds: [1.7, 1.7], next: ["read"] },
  lookUp: { motion: reading.lookUp, seconds: [3, 5], next: ["read"] },
  stretch: { motion: reading.stretch, seconds: [3, 3], next: ["read"], large: true },
  wave: { motion: reading.wave, seconds: [2.4, 2.4], next: ["lookUp"] },
};
/** Reads aloud: looks up from the page to tell the next bit. */
export const TELLER: Routine = {
  ...everyone(reading.read),
  read: { motion: reading.read, seconds: [6, 10], next: ["turnPage", "tell", "lookUp"] },
  turnPage: { motion: reading.turnPage, seconds: [1.7, 1.7], next: ["read", "tell"] },
  tell: { motion: reading.lookUp, seconds: [4, 6], next: ["read"] },
  lookUp: { motion: reading.lookUp, seconds: [3, 5], next: ["read"] },
  wave: { motion: reading.wave, seconds: [2.4, 2.4], next: ["lookUp"] },
};
export const RESEARCHER: Routine = {
  ...everyone(noting.think),
  write: { motion: noting.write, seconds: [4, 7], next: ["inspect", "think"] },
  inspect: { motion: noting.inspect, seconds: [3, 5], next: ["write", "write", "think"], large: true },
  think: { motion: noting.think, seconds: [2.5, 4], next: ["write", "inspect"] },
  wave: { motion: noting.wave, seconds: [2.4, 2.4], next: ["write"] },
};
export const BUILDER: Routine = {
  ...everyone(building.inspect),
  hammer: { motion: building.hammer, seconds: [3.8, 5.7], next: ["inspect", "wipe"], large: true },
  inspect: { motion: building.inspect, seconds: [3, 5], next: ["hammer"] },
  wipe: { motion: building.wipe, seconds: [2.2, 2.2], next: ["inspect", "hammer"] },
  wave: { motion: building.wave, seconds: [2.4, 2.4], next: ["inspect"] },
};
/** The Builder away from the bench: he looks his work over and wipes his brow, with nothing to hit. */
export const BINDER: Routine = {
  ...everyone(building.inspect),
  inspect: { motion: building.inspect, seconds: [4, 7], next: ["wipe", "inspect"] },
  wipe: { motion: building.wipe, seconds: [2.2, 2.2], next: ["inspect"] },
  wave: { motion: building.wave, seconds: [2.4, 2.4], next: ["inspect"] },
};
export const MESSENGER: Routine = {
  ...everyone(delivering.carry),
  carry: { motion: delivering.carry, seconds: [4, 7], next: ["check"] },
  check: { motion: delivering.check, seconds: [2.5, 4], next: ["carry"] },
  wave: { motion: delivering.wave, seconds: [2.4, 2.4], next: ["carry"] },
};
export const HOST: Routine = {
  ...everyone(welcoming.stand),
  stand: { motion: welcoming.stand, seconds: [5, 8], next: ["present"] },
  present: { motion: welcoming.present, seconds: [2.6, 3.4], next: ["stand"], large: true },
  wave: { motion: welcoming.wave, seconds: [2.4, 2.4], next: ["stand"] },
};
export const GUIDE: Routine = {
  ...everyone(standing.idle),
  idle: { motion: standing.idle, seconds: [3, 6], next: ["point", "idle"] },
  point: { motion: standing.point, seconds: [2.4, 3], next: ["idle"], large: true },
  hatTip: { motion: standing.hatTip, seconds: [1.8, 1.8], next: ["idle"] },
  wave: { motion: standing.wave, seconds: [2.4, 2.4], next: ["idle"] },
};
export const KEEPER: Routine = {
  ...everyone(keeping.stand),
  stand: { motion: keeping.stand, seconds: [5, 9], next: ["read", "stand"] },
  read: { motion: keeping.read, seconds: [6.8, 10.2], next: ["stand"] },
  recite: { motion: keeping.recite, seconds: [3.4, 4.2], next: ["point"] },
  point: { motion: keeping.point, seconds: [2.4, 2.8], next: ["stand"], large: true },
  salute: { motion: keeping.salute, seconds: [2.4, 2.4], next: ["stand"] },
  wave: { motion: keeping.wave, seconds: [2.4, 2.4], next: ["stand"] },
};
export const GUARD: Routine = {
  ...everyone(guarding.stand),
  stand: { motion: guarding.stand, seconds: [7, 13], next: ["glance", "stand"] },
  glance: { motion: guarding.glance, seconds: [3, 5], next: ["stand"] },
  wave: { motion: guarding.wave, seconds: [2.4, 2.4], next: ["stand"] },
};
/** Looks things up, reads a line of them, and points at where they belong. */
export const LIBRARIAN: Routine = {
  ...everyone(welcoming.stand),
  stand: { motion: welcoming.stand, seconds: [4, 7], next: ["search", "point"] },
  search: { motion: keeping.read, seconds: [6.8, 10.2], next: ["stand", "point"] },
  point: { motion: welcoming.present, seconds: [2.4, 3.2], next: ["stand"], large: true },
  wave: { motion: welcoming.wave, seconds: [2.4, 2.4], next: ["stand"] },
};
/** At the logbook: writes, pins it up, stands back to look, and notices whoever is watching. */
export const NOTETAKER: Routine = {
  ...everyone(noting.think),
  write: { motion: noting.write, seconds: [5, 8], next: ["pin", "examine"] },
  pin: { motion: standing.point, seconds: [2.4, 3.2], next: ["examine"], large: true },
  examine: { motion: noting.inspect, seconds: [3, 5], next: ["glance", "write"] },
  glance: { motion: standing.idle, seconds: [2.4, 3.6], next: ["write"] },
  wave: { motion: noting.wave, seconds: [2.4, 2.4], next: ["write"] },
};
/** At the testing chamber: works the controls, reads the screens, writes down what happened. */
export const OPERATOR: Routine = {
  ...everyone(noting.think),
  operate: { motion: standing.point, seconds: [2.6, 4], next: ["check"], large: true },
  check: { motion: noting.inspect, seconds: [3, 5], next: ["note", "operate"] },
  note: { motion: noting.write, seconds: [4, 6], next: ["operate", "glance"] },
  glance: { motion: standing.idle, seconds: [2.4, 3.6], next: ["operate"] },
  wave: { motion: noting.wave, seconds: [2.4, 2.4], next: ["check"] },
};
/** Seeing people off: mostly waving. */
export const FAREWELL: Routine = {
  ...everyone(guarding.stand),
  stand: { motion: guarding.stand, seconds: [2, 4], next: ["wave"] },
  wave: { motion: guarding.wave, seconds: [2.4, 2.4], next: ["stand"] },
};
export const PATROL: Routine = {
  ...everyone(standing.idle),
  idle: { motion: standing.idle, seconds: [3, 5], next: ["lookout", "idle"] },
  lookout: { motion: lookout, seconds: [2.6, 4], next: ["idle"], large: true },
  wave: { motion: standing.wave, seconds: [2.4, 2.4], next: ["idle"] },
};
export const RESTER: Routine = {
  ...everyone(dozing.peek),
  nap: { motion: dozing.sleep, seconds: [12, 20], next: ["peek", "nap"] },
  peek: { motion: dozing.peek, seconds: [2.4, 3.4], next: ["nap"] },
  wave: { motion: dozing.wave, seconds: [2.4, 2.4], next: ["nap"] },
};
