import { useWorldStore } from "../store";

type Step = (dt: number, clock: number) => void;

/** One frame loop for everyone along the path. Only those on screen are moved. */
const awake = new Set<Step>();
let frame = 0;
let last = 0;
let clock = 0;

export const mayMove = () => !document.hidden && !useWorldStore.getState().calm && !matchMedia("(prefers-reduced-motion: reduce)").matches;

function tick(now: number) {
  frame = awake.size && mayMove() ? requestAnimationFrame(tick) : 0;
  const dt = (now - last) / 1000;
  if (dt < 1 / 32) return;
  last = now;
  const safe = Math.min(dt, 0.05) * (useWorldStore.getState().gentle ? 0.5 : 1);
  clock += safe;
  for (const step of awake) step(safe, clock);
}

function wake() {
  if (frame || !awake.size || !mayMove()) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  document.addEventListener("visibilitychange", wake);
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", wake);
  useWorldStore.subscribe(wake);
}

/** Calls `step` every frame while `node` is on screen. Returns a function that stops it. */
export function whileVisible(node: Element, step: Step): () => void {
  listen();
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { awake.add(step); wake(); } else awake.delete(step);
  }, { rootMargin: "80px" });
  observer.observe(node);
  return () => { observer.disconnect(); awake.delete(step); };
}
