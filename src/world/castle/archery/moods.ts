import { STAND, type Pose } from "../../characters/rig";

const make = (over: Partial<Pose>): Pose => ({ ...STAND, ...over });
/** Feet apart, side on to the target. */
const STANCE: Partial<Pose> = { footAx: -20, footBx: 22, hipY: 75, turn: 0.75, handAx: -14, handAy: -78, handBx: 60, handBy: -118 };

/** What the archer does with everything that is not holding the bow. `t` counts from the start of the mood. */
export const MOODS = {
  rest: (t: number) => make({ ...STANCE, smile: 0.7, tilt: Math.sin(t * 0.9) * 1.5, lookX: 0.6 }),
  aim: () => make({ ...STANCE, smile: 0.15, brow: -0.5, lean: -3, tilt: -3, lookX: 0.9, lid: 0.3 }),
  loose: () => make({ ...STANCE, smile: 0.2, open: 0.3, brow: 0.5, lean: 4, lookX: 1, handAx: -58, handAy: -132 }),
  watch: () => make({ ...STANCE, smile: 0.1, brow: 0.6, lean: 7, lookX: 1, handAx: -34, handAy: -92, handBx: 46, handBy: -92 }),
  cheer: (t: number) => make({ ...STANCE, smile: 1, open: 0.8, brow: 1, turn: 0.3, hipY: 77 + Math.abs(Math.sin(t * 7)) * 11, footAy: -Math.abs(Math.sin(t * 7)) * 12, footBy: -Math.abs(Math.sin(t * 7)) * 12, handAx: -64, handAy: -148 + Math.sin(t * 14) * 6, handBx: 70, handBy: -142 }),
  nod: (t: number) => make({ ...STANCE, smile: 1, open: 0.3, brow: 0.7, turn: 0.35, tilt: Math.sin(t * 8) * 5, handAx: 34, handAy: -140, handBx: 40, handBy: -84 }),
  /** A hand over the face, one eye checking whether anybody saw. */
  oops: (t: number) => make({ ...STANCE, smile: -0.5, brow: 0.9, lid: 0.7, turn: 0.2, lean: 5, tilt: 11 + Math.sin(t * 5) * 3, lookY: 1, handAx: 12, handAy: -152, handBx: 32, handBy: -70 }),
} satisfies Record<string, (t: number) => Pose>;
export type Mood = keyof typeof MOODS;
/** The way the bow points when nobody is aiming it. */
export const SLUNG: Partial<Record<Mood, number>> = { watch: -28, cheer: 6, nod: -40, oops: -62 };
