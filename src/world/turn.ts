import { flushSync } from "react-dom";
import { useLivingSystemStore, type TimeOfDayTheme } from "@/lib/store";
import { useWorldStore } from "./store";

/**
 * Moves the world to another part of the day. The old light fades into the new one, because the
 * painted scenery is a different picture at each hour. For anyone who prefers less movement, it simply changes.
 */
export function turnTo(time: TimeOfDayTheme): void {
  const root = document.documentElement;
  const change = () => {
    root.setAttribute("data-theme", time);
    flushSync(() => useLivingSystemStore.getState().setTimeOfDayTheme(time));
  };
  const plain = time === root.dataset.theme || !document.startViewTransition || !document.querySelector(".world") || useWorldStore.getState().calm || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (plain) return change();
  root.setAttribute("data-turning", "");
  const turning = document.startViewTransition(change);
  // The fading picture is of one place on the page, so it must go the moment the page is scrolled.
  const skip = () => turning.skipTransition();
  window.addEventListener("scroll", skip, { once: true, passive: true });
  turning.ready.catch(() => {});
  turning.finished.catch(() => {}).finally(() => {
    window.removeEventListener("scroll", skip);
    root.removeAttribute("data-turning");
  });
}
