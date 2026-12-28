import type { Scores, Trial } from "./recreate";

/** How the reactor goes through a trial. The trial itself is worked out in one go (recreate.ts) and shown level by level. */
export type Phase = "standby" | "initialising" | "running" | "stable" | "unstable" | "complete" | "error";
export interface Reactor {
  phase: Phase;
  /** Switched on. The machine warms up before it can be used. */
  powered: boolean;
  paused: boolean;
  /** Steps since the phase that began this. Whole numbers, so nothing drifts. */
  ticks: number;
  trial: Trial | null;
}
export const TICK = 0.1, WARM_UP = 34, PARTS = 5, /** Steps for each level of the tree. */ LEVEL = 9;
/** The two scores are far enough apart for a warning. */
export const APART = 0.08;
const COLD: Reactor = { phase: "standby", powered: false, paused: false, ticks: 0, trial: null };
export const cold = (): Reactor => COLD;
export const cycling = ({ phase }: Reactor) => phase === "running" || phase === "stable" || phase === "unstable";
/** Whether time passes for it at all. */
export const busy = (reactor: Reactor) => !reactor.paused && (reactor.phase === "initialising" || cycling(reactor));
/** How many of its parts have come on. */
export const lit = ({ phase, powered, ticks }: Reactor) => (phase === "initialising" ? Math.min(PARTS, Math.floor((ticks / WARM_UP) * PARTS)) : powered ? PARTS : 0);

export const activate = (): Reactor => ({ ...COLD, powered: true, phase: "initialising" });
export const ready = ({ powered, phase }: Reactor) => powered && phase !== "initialising";
export const begin = (reactor: Reactor, trial: Trial): Reactor => (ready(reactor) && !cycling(reactor) ? { ...COLD, powered: true, phase: "running", trial } : reactor);
export const pause = (reactor: Reactor): Reactor => (reactor.paused || busy(reactor) ? { ...reactor, paused: !reactor.paused } : reactor);
export const stop = (reactor: Reactor): Reactor => (cycling(reactor) ? { ...COLD, powered: true } : reactor);

const levels = ({ trial }: Reactor) => trial?.levels ?? [];
/** How many levels the tree has grown so far. */
export const grown = (reactor: Reactor) => Math.min(levels(reactor).length, Math.floor(reactor.ticks / LEVEL));
/** The scores at the level that has been reached, or nothing before the first. */
export const scores = (reactor: Reactor): Scores | null => (reactor.phase === "initialising" ? null : (levels(reactor)[grown(reactor) - 1] ?? null));
export const progress = (reactor: Reactor) => { const total = levels(reactor).length * LEVEL; return total && reactor.phase !== "initialising" ? Math.min(1, reactor.ticks / total) : 0; };
export const apart = (scores: Scores | null) => (scores ? scores.rules - scores.labels : 0);

/** A tenth of a second. */
export function step(reactor: Reactor): Reactor {
  if (!busy(reactor)) return reactor;
  const ticks = reactor.ticks + 1, next = { ...reactor, ticks };
  if (reactor.phase === "initialising") return ticks >= WARM_UP ? { ...COLD, powered: true } : next;
  // It cannot learn a label it has never seen, so it stops and says so.
  if (reactor.trial?.missing) return ticks >= LEVEL ? { ...next, phase: "error" } : next;
  if (progress(next) >= 1) return { ...next, phase: "complete" };
  return { ...next, phase: !grown(next) ? "running" : Math.abs(apart(scores(next))) > APART ? "unstable" : "stable" };
}
