import { useEffect, useRef, type PointerEvent } from "react";
import { whileVisible } from "../behaviour/ticker";
import { useLab } from "./lab";
import { WATER } from "./network";

/** Where the water was touched, in the pool's own drawing, and when. */
export interface Drop { x: number; y: number; at: number }
const TOUCHES = 5, SQUASH = WATER[1] / WATER[0];
const inside = (x: number, y: number) => (x / WATER[0]) ** 2 + (y / WATER[1]) ** 2 <= 1;

/** Rings spread from wherever the water is touched, and one fish comes to see who it was. */
export function useWater() {
  const pool = useRef<HTMLDivElement>(null);
  const drops = useRef<Drop[]>([]);
  const next = useRef(0);
  const touches = useRef<number[]>([]);
  const lure = useRef({ x: 0, y: 0, at: -Infinity });

  const drop = (x: number, y: number) => {
    const at = performance.now();
    drops.current = [...drops.current.slice(-5), { x, y, at }];
    lure.current = { x, y, at };
    // The drawn rings, for when the 3D water is not there.
    const rings = pool.current?.querySelectorAll<SVGEllipseElement>("[data-ring]");
    if (!rings?.length || pool.current?.hasAttribute("data-deep")) return;
    const ring = rings[next.current++ % rings.length];
    ring.setAttribute("cx", x.toFixed(0));
    ring.setAttribute("cy", y.toFixed(0));
    ring.animate([{ opacity: 0.9, transform: "scale(.1)" }, { opacity: 0, transform: "scale(1.15)" }], { duration: 1500, easing: "ease-out" });
  };
  /** A touch on purpose. Enough of them, close together, and the pool answers. */
  const press = (x: number, y: number) => {
    drop(x, y);
    const now = performance.now();
    touches.current = [...touches.current.filter((at) => now - at < 7000), now];
    if (touches.current.length < TOUCHES) return;
    touches.current = [];
    [[0, 0], [-120, 20], [120, 20], [0, -45]].forEach(([a, b], i) => window.setTimeout(() => drop(a, b), 160 * i));
    useLab.getState().find("pool");
  };
  const touch = (event: PointerEvent) => {
    const pressed = event.type === "pointerdown";
    if ((event.target as Element).closest("a, button:not(.x-water), .x-slip, .q-bubble")) return;
    if (!pressed && performance.now() - lure.current.at < 240) return;
    const matrix = pool.current?.querySelector("svg")?.getScreenCTM();
    if (!matrix) return;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    if (inside(x, y)) (pressed ? press : drop)(x, y);
  };

  useEffect(() => {
    const koi = pool.current?.querySelector<SVGGElement>("[data-koi]");
    if (!koi) return;
    const at = { x: 120, z: 0, turn: 0 };
    let near = 0;
    return whileVisible(koi, (dt, clock) => {
      const called = performance.now() - lure.current.at < 6000;
      const goal = called ? { x: lure.current.x * 0.94, z: (lure.current.y / SQUASH) * 0.9 } : { x: Math.cos(clock * 0.16) * 148, z: Math.sin(clock * 0.16) * 132 };
      const dx = goal.x - at.x, dz = goal.z - at.z, left = Math.hypot(dx, dz), stride = Math.min(left, (called ? 118 : 40) * dt);
      if (left > 14) {
        at.x += (dx / left) * stride;
        at.z += (dz / left) * stride;
        const wanted = (Math.atan2(dz, dx) * 180) / Math.PI + 90, off = ((((wanted - at.turn) % 360) + 540) % 360) - 180;
        at.turn += off * (1 - Math.exp(-dt * 4));
      }
      near = called && left <= 20 ? near + dt : 0;
      if (near > 1.1 && !useLab.getState().found.includes("fish")) useLab.getState().find("fish");
      koi.setAttribute("transform", `translate(${at.x.toFixed(1)} ${(at.z * SQUASH).toFixed(1)}) scale(1 .27) rotate(${at.turn.toFixed(0)}) scale(1.35)`);
    });
  }, []);

  return { pool, drops, touch, press };
}
