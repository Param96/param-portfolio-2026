import { useLivingSystemStore } from "@/lib/store";
import { Daily, type Habits } from "./day";
import { mayMove, whileVisible } from "./ticker";

/** Moves the drawing one step. `snap` means jump straight to where they should be: nobody is watching. */
export type Step = (dt: number, clock: number, daily: Daily, snap: boolean) => void;

/**
 * Gives an element a daily routine. What they are doing is written on it as `data-doing`, for the
 * stylesheets. The routine advances only while they are on screen; anyone missed simply arrives settled.
 */
export function live(node: HTMLElement | SVGElement, habits: Habits, seed: string, step: Step = () => {}): { daily: Daily; stop: () => void } {
  const now = () => useLivingSystemStore.getState().timeOfDayTheme;
  const unseen = () => (mayMove() ? "fresh" : "still") as "fresh" | "still";
  const daily = new Daily(habits, seed, now(), unseen());
  let last = -Infinity;
  const show = () => { if (node.dataset.doing !== daily.doing) node.dataset.doing = daily.doing; };
  show();
  step(0, 0, daily, true);
  const leave = whileVisible(node, (dt, clock) => {
    last = performance.now();
    daily.update(dt);
    show();
    step(dt, clock, daily, false);
  });
  const unsubscribe = useLivingSystemStore.subscribe((state, before) => {
    if (state.timeOfDayTheme === before.timeOfDayTheme) return;
    const watched = mayMove() && performance.now() - last < 500;
    daily.set(state.timeOfDayTheme, watched ? "watched" : unseen());
    show();
    if (!watched) step(0, 0, daily, true);
  });
  return { daily, stop: () => { leave(); unsubscribe(); } };
}
