import { STAND, type Pose } from "../characters/rig";

/** A state is a moving pose: given seconds in the state, where is the body? */
export type Motion = (t: number, clock: number) => Pose;

const make = (base: Pose, change: Partial<Pose>): Pose => ({ ...base, ...change });
const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
/** Rises, holds and falls between 0 and `length`. */
const hold = (t: number, length: number, ramp = 0.45) => ease(t / ramp) * ease((length - t) / ramp);

export const STRIDE = 21;

export const walking = (phase: number): Pose => {
  const step = (p: number): [number, number, number] => {
    const lift = Math.max(0, Math.sin(p));
    return [-Math.cos(p) * STRIDE, -lift * 12, Math.sin(p) > 0 ? Math.cos(p) * -24 : 0];
  };
  const [ax, ay, ar] = step(phase);
  const [bx, by, br] = step(phase + Math.PI);
  const swing = Math.cos(phase);
  return make(STAND, {
    hipY: 74 + Math.abs(Math.sin(phase)) * 3.6, lean: 5, tilt: -2 + Math.sin(phase * 2) * 1.4, turn: 0.75, lookX: 0.4,
    footAx: ax, footAy: ay, footAr: ar, footBx: bx, footBy: by, footBr: br,
    handAx: swing * 21, handAy: -80 - Math.abs(swing) * 5, handBx: 8 - swing * 21, handBy: -81 - Math.abs(swing) * 5,
  });
};

export const standing = {
  idle: (t: number): Pose => make(STAND, { turn: 0.35 + Math.sin(t * 0.6) * 0.3, lookX: Math.sin(t * 0.9) * 0.7, hipX: Math.sin(t * 0.8) * 1.6, tilt: Math.sin(t * 0.5) * 2 }),
  /** Leans on the rail and watches the water. */
  lookDown: (t: number): Pose => make(STAND, { lean: 13, hipX: -7, tilt: 9, turn: 0.55 + Math.sin(t * 0.7) * 0.2, lookY: 1, lookX: Math.sin(t * 1.1) * 0.7, handAx: 25, handAy: -92, handBx: 34, handBy: -91, smile: 0.9 }),
  point: (t: number): Pose => make(STAND, { turn: 0.95, lookX: 0.9, brow: 0.8, open: 0.4, handBx: 62 + Math.sin(t * 5) * 2, handBy: -140 + Math.sin(t * 5) * 2, handAx: -20, handAy: -78, lean: 4 }),
  wave: (t: number): Pose => make(STAND, { turn: -0.05, tilt: 5, brow: 0.7, smile: 1, open: 0.55, handAx: -63 + Math.sin(t * 10) * 7, handAy: -150 + Math.cos(t * 10) * 2, handBx: 22, handBy: -76 }),
  hatTip: (t: number): Pose => make(STAND, { turn: 0.1, tilt: 8 * hold(t, 1.8), lean: 5 * hold(t, 1.8), smile: 1, handBx: 34, handBy: -76 - 108 * hold(t, 1.8, 0.35), brow: 0.4 }),
};

const SEAT = make(STAND, {
  hipY: 13, hipX: 0, lean: -9, tilt: 7, turn: 0.55, lookY: 0.9, lookX: 0.1, smile: 0.5,
  footAx: 54, footAy: 0, footBx: 68, footBy: -3, handAx: 13, handAy: -45, handBx: 57, handBy: -46, propX: 35, propY: -47, propR: -4,
});

export const reading = {
  read: (t: number): Pose => make(SEAT, { lookX: Math.sin(t * 1.5) * 0.9, tilt: 7 + Math.sin(t * 0.4) * 1.6 }),
  turnPage: (t: number): Pose => { const k = ease((t - 0.35) / 0.8), reach = hold(t, 1.7, 0.4); return make(SEAT, { page: k, lookX: 0.9 - k * 1.8, handBx: 57 - 22 * reach, handBy: -46 - 21 * reach, brow: 0.3 }); },
  lookUp: (t: number): Pose => make(SEAT, { tilt: -11, turn: 0.55 + Math.sin(t * 0.6) * 0.25, lookY: -1, lookX: 0.5, smile: 0.8, brow: 0.6, propY: -36, handAy: -34, handBy: -35 }),
  stretch: (t: number): Pose => { const k = hold(t, 3, 0.7); return make(SEAT, { lean: -9 - 7 * k, tilt: 7 - 21 * k, lid: k, open: 0.75 * k, smile: 0.3, propY: -47 + 25 * k, propX: 35 - 6 * k, propR: -4 - 14 * k, handAx: 13 - 88 * k, handAy: -45 - 47 * k, handBx: 57 - 11 * k, handBy: -46 - 56 * k, lookY: 0 }); },
  wave: (t: number): Pose => make(SEAT, { turn: 0.15, tilt: 3, lookY: 0, smile: 1, open: 0.5, brow: 0.8, handAx: -70 + Math.sin(t * 10) * 7, handAy: -84, propY: -34, propX: 37, handBx: 52, handBy: -34 }),
};

const KNEEL = make(STAND, {
  hipY: 28, hipX: -4, lean: 15, tilt: 9, turn: 0.6, lookY: 0.9,
  footAx: -25, footAy: 0, footAr: 28, footBx: 23, footBy: 0, propX: 33, propY: -54, propR: 7, handBx: 40, handBy: -48, handAx: 20, handAy: -56,
});

export const noting = {
  write: (t: number): Pose => make(KNEEL, { handAx: 25 + ((t * 9) % 11), handAy: -61 + Math.sin(t * 13) * 2 + Math.floor(t * 0.8 % 3) * 4, lookX: 0.2, lean: 11 }),
  inspect: (t: number): Pose => make(KNEEL, { lean: 31, tilt: 13, lookX: 0.8, brow: 0.7, handAx: 46, handAy: -27 + Math.sin(t * 2) * 2, propX: 4, propY: -52, handBx: 10, handBy: -48, open: t > 1 && t < 1.7 ? 0.3 : 0 }),
  think: (t: number): Pose => make(KNEEL, { lean: 4, tilt: -8, lookY: -0.9, lookX: Math.sin(t) * 0.8, handAx: 24, handAy: -84, smile: 0.2, brow: 0.5 }),
  wave: (t: number): Pose => make(KNEEL, { lean: 3, turn: 0.1, tilt: 4, lookY: 0, smile: 1, open: 0.45, brow: 0.7, handAx: -55 + Math.sin(t * 10) * 7, handAy: -108 }),
};

const BENCH = make(STAND, { lean: 9, hipX: -8, tilt: 8, turn: 0.7, lookY: 0.7, propX: 54, propY: 0, handBx: 40, handBy: -66, handAx: 30, handAy: -84, toolR: -20, footAx: -20, footBx: 8 });

/** At the anvil block, with a hammer. */
export const building = {
  hammer: (t: number): Pose => {
    const beat = (t % 0.95) / 0.95;
    const up = beat < 0.55 ? ease(beat / 0.55) : 1 - ease((beat - 0.55) / 0.16);
    return make(BENCH, { handAx: 26 - 52 * up, handAy: -72 - 58 * up, toolR: 84 - 128 * up, lean: 11 - 5 * up, brow: -0.3 * up, lid: beat > 0.68 && beat < 0.82 ? 0.7 : 0 });
  },
  inspect: (t: number): Pose => make(BENCH, { lean: 19, tilt: 13, lookX: Math.sin(t * 1.3) * 0.8, brow: 0.8, handAx: -4, handAy: -72, toolR: 130, smile: 0.9 }),
  wipe: (t: number): Pose => { const k = hold(t, 2.2, 0.5); return make(BENCH, { lean: 9 - 9 * k, tilt: 8 - 14 * k, lid: 0.8 * k, handBx: 40 - 22 * k + Math.sin(t * 7) * 6 * k, handBy: -66 - 108 * k, handAx: -12, handAy: -70, toolR: 150, smile: 0.7 }); },
  wave: (t: number): Pose => make(BENCH, { lean: 0, turn: 0, tilt: 4, lookY: 0, smile: 1, open: 0.55, brow: 0.7, handAx: -58 + Math.sin(t * 9) * 6, handAy: -146, toolR: -30 + Math.sin(t * 9) * 12 }),
};

/** With a letter in the near hand. */
export const delivering = {
  carry: (t: number): Pose => make(STAND, { handAx: 16, handAy: -88, toolR: -6, turn: 0.5 + Math.sin(t * 0.6) * 0.3, lookX: Math.sin(t * 0.8) * 0.8, tilt: Math.sin(t * 0.5) * 2, smile: 0.8 }),
  check: (t: number): Pose => make(STAND, { handAx: 34, handAy: -104, toolR: 4, handBx: 38, handBy: -92, turn: 0.75, tilt: 10, lookY: 0.9, lookX: Math.sin(t * 2) * 0.5, brow: 0.5 }),
  wave: (t: number): Pose => make(STAND, { turn: 0, tilt: 5, brow: 0.8, smile: 1, open: 0.6, handAx: -58 + Math.sin(t * 9) * 7, handAy: -150, toolR: Math.sin(t * 9) * 16 }),
};

/** Sir Quillion, with the record book. His near hand is free; the visitor is on his left. */
const RECORD = make(STAND, { propX: 28, propY: -64, propR: -8, handBx: 34, handBy: -60, handAx: -17, handAy: -74 });
export const keeping = {
  stand: (t: number): Pose => make(RECORD, { turn: -0.15 + Math.sin(t * 0.5) * 0.3, lookX: Math.sin(t * 0.7) * 0.7, tilt: Math.sin(t * 0.45) * 2.4, smile: 0.8 }),
  read: (t: number): Pose => make(RECORD, { propX: 24, propY: -80, propR: 0, handAx: 2, handAy: -76, handBx: 46, handBy: -76, turn: 0.5, tilt: 9, lookY: 0.9, lookX: Math.sin(t * 1.6) * 0.8, page: ease(((t % 3.4) - 2.4) / 0.8) }),
  /** Reads aloud to the visitor. */
  recite: (t: number): Pose => make(RECORD, { propX: 22, propY: -78, propR: -3, handAx: 0, handAy: -74, handBx: 44, handBy: -74, turn: 0.1 + Math.sin(t * 1.3) * 0.35, tilt: 3 + Math.sin(t * 2) * 3, lookY: Math.sin(t * 1.3) > 0 ? 0.8 : 0, open: 0.18 + Math.abs(Math.sin(t * 7)) * 0.34, brow: 0.5 }),
  salute: (t: number): Pose => { const k = hold(t, 2.4, 0.4); return make(RECORD, { handAx: -17 + 21 * k, handAy: -74 - 38 * k, lean: 13 * k, tilt: 9 * k, lid: 0.8 * k, turn: 0.1, smile: 0.9 }); },
  point: (t: number): Pose => make(RECORD, { handAx: -64 + Math.sin(t * 4) * 2, handAy: -118, turn: -0.65, tilt: -4, lookX: -0.8, brow: 0.7, smile: 1, open: 0.3 }),
  wave: (t: number): Pose => make(RECORD, { turn: -0.1, tilt: 5, brow: 0.7, smile: 1, open: 0.55, handAx: -62 + Math.sin(t * 10) * 7, handAy: -148 }),
};

/** At the gate, spear in the near hand. */
const POST = make(STAND, { handAx: -42, handAy: -84, handBx: 24, handBy: -74, turn: 0.4 });
export const guarding = {
  stand: (t: number): Pose => make(POST, { lookX: Math.sin(t * 0.6) * 0.8, tilt: Math.sin(t * 0.4) * 1.6, smile: 0.4 }),
  glance: (t: number): Pose => make(POST, { turn: Math.sin(t * 1.1) * 0.8, lookX: Math.sin(t * 1.1), brow: 0.4 }),
  wave: (t: number): Pose => make(POST, { turn: 0.1, tilt: 4, smile: 1, open: 0.45, brow: 0.7, handBx: 54 + Math.sin(t * 10) * 7, handBy: -146 }),
};
/** Hand up against the sun. */
export const lookout = (t: number): Pose => make(STAND, { handBx: 30, handBy: -168, turn: 0.7 + Math.sin(t * 0.9) * 0.25, lean: 5, lookX: Math.sin(t * 0.9) });

/** Sat against a tree, armour and all. */
const LAP = make(SEAT, { handAx: 24, handAy: -28, handBx: 38, handBy: -26, lookY: 0 });
export const dozing = {
  sleep: (t: number): Pose => { const breath = Math.sin(t * 1.1); return make(LAP, { lid: 1, tilt: 13 + breath * 2.4, lean: -9 + breath, smile: 0.3, open: Math.max(0, breath) * 0.22 }); },
  peek: (t: number): Pose => make(LAP, { lid: 0.45, tilt: 4, turn: 0.4 + Math.sin(t * 1.2) * 0.4, brow: 0.7 }),
  wave: (t: number): Pose => make(LAP, { turn: 0.1, tilt: 4, smile: 1, open: 0.4, brow: 0.8, handAx: -66 + Math.sin(t * 9) * 7, handAy: -86 }),
};

/** Turning in for the night, sat on the ground. Everyone can do these. */
export const slumber = {
  rest: (t: number): Pose => make(LAP, { lid: 0.3 + Math.max(0, Math.sin(t * 0.5)) * 0.35, tilt: 5 + Math.sin(t * 0.4) * 2, turn: 0.4 + Math.sin(t * 0.35) * 0.25, smile: 0.7, propY: -30 }),
  yawn: (t: number): Pose => { const k = hold(t % 4.6, 3, 0.8); return make(LAP, { lid: 0.35 + 0.65 * k, tilt: 5 - 17 * k, lean: -9 - 5 * k, open: 0.85 * k, handAx: 24 - 80 * k, handAy: -28 - 66 * k, handBx: 38 + 6 * k, handBy: -26 - 62 * k, propY: -26 }); },
  sleep: (t: number): Pose => make(dozing.sleep(t), { propY: -22, propX: 30, propR: 6 }),
  /** Somebody spoke. One eye. */
  stir: (t: number): Pose => { const k = hold(t, 2.8, 0.6); return make(LAP, { lid: 1 - 0.55 * k, tilt: 13 - 11 * k, turn: 0.35 - 0.3 * k, brow: 0.5 * k, smile: 0.6, propY: -22, propX: 30, propR: 6 }); },
  rise: (t: number): Pose => { const k = hold(t, 3.2, 0.8); return make(STAND, { lid: 0.9 * k, tilt: 3 - 13 * k, lean: -6 * k, open: 0.6 * k, handAx: -14 - 44 * k, handAy: -72 - 84 * k, handBx: 21 + 40 * k, handBy: -73 - 82 * k, propX: 40, propY: -14 }); },
};
/** Lunch, from the far hand. */
export const munch = (base: (t: number) => Pose) => (t: number): Pose => {
  const bite = ease((Math.sin(t * 1.7) + 0.55) / 0.6), from = base(t);
  return make(from, { handBx: from.handBx + (30 - from.handBx) * bite, handBy: from.handBy + (-(from.hipY + 72) - from.handBy) * bite, open: bite * 0.25 + (bite > 0.95 ? Math.abs(Math.sin(t * 9)) * 0.2 : 0), smile: 0.9, tilt: 4, lookY: 0.2 });
};

/** Standing with a book under one arm. */
export const welcoming = {
  stand: (t: number): Pose => make(STAND, { propX: 26, propY: -60, propR: -10, handBx: 32, handBy: -58, turn: 0.4 + Math.sin(t * 0.5) * 0.3, lookX: Math.sin(t * 0.7) * 0.7, tilt: Math.sin(t * 0.45) * 2.4, smile: 0.8 }),
  present: (t: number): Pose => make(STAND, { propX: 26, propY: -60, propR: -10, handBx: 32, handBy: -58, turn: -0.35, tilt: -4, lookX: -0.7, brow: 0.6, smile: 1, open: 0.25, handAx: -60 + Math.sin(t * 2) * 2, handAy: -104 }),
  wave: (t: number): Pose => make(STAND, { propX: 26, propY: -60, propR: -10, handBx: 32, handBy: -58, turn: 0.05, tilt: 5, brow: 0.7, smile: 1, open: 0.55, handAx: -60 + Math.sin(t * 10) * 7, handAy: -148 }),
};
