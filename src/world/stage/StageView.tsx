"use client";

import { useEffect, useRef, type RefObject } from "react";
import type * as THREE from "three";
import { whileVisible } from "../behaviour/ticker";
import type { WorldTime } from "../palette";

/** The pointer, from -1 to 1 across the canvas, or null when it is elsewhere. */
export type Pointer = { x: number; y: number } | null;
export interface Scenery { time: WorldTime; pointer: Pointer }
export interface Model<Input extends Scenery> {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Moves everything on by `dt` seconds. A very large step lands everything where it belongs. */
  step: (dt: number, clock: number, input: Input) => void;
  /** Told the canvas width in CSS pixels whenever it changes. */
  fit?: (width: number) => void;
  /** Places that real buttons should follow. */
  spots?: Record<string, THREE.Vector3>;
}

interface Props<Input extends Scenery> {
  load: () => Promise<() => Model<Input>>;
  /** Read on every frame. */
  input: RefObject<Input>;
  /** Changes whenever `input` does, so a still scene knows to draw again. */
  revision: string;
  still: boolean;
  /** Holds elements marked data-spot, which are moved to where the model says they are. */
  markers?: RefObject<HTMLElement | null>;
  onLive: (live: boolean) => void;
  className?: string;
}

/**
 * A window onto a small 3D scene. The code and the model are fetched only when it comes near
 * the screen, and it is drawn by the shared ticker, so it rests off screen, in a hidden tab
 * and when the visitor asks for stillness. If it cannot draw, what is behind it stays.
 */
export default function StageView<Input extends Scenery>({ load, input, revision, still, markers, onLive, className = "" }: Props<Input>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<((dt: number, clock: number) => void) | null>(null);
  const stillness = useRef(still);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let cancelled = false;
    const undo: (() => void)[] = [];
    const wake = async () => {
      const [{ canDraw, paint, whenLost }, create] = await Promise.all([import("./renderer"), load()]);
      if (cancelled || !canDraw()) return;
      const model = create(), box = { width: node.clientWidth, height: node.clientHeight };
      const point = Object.values(model.spots ?? {})[0]?.clone();
      let shown = false;
      const frame = (dt: number, clock: number) => {
        if (!box.width || !box.height) return;
        model.step(dt, clock, input.current);
        model.camera.updateMatrixWorld();
        if (point && model.spots && markers?.current) {
          for (const [name, spot] of Object.entries(model.spots)) {
            const marker = markers.current.querySelector<HTMLElement>(`[data-spot="${name}"]`);
            point.copy(spot).project(model.camera);
            if (marker) marker.style.transform = `translate(${((point.x + 1) / 2 * box.width + node.offsetLeft).toFixed(1)}px, ${((1 - point.y) / 2 * box.height + node.offsetTop).toFixed(1)}px)`;
          }
          // In the same breath as the positions, so a button is never offset twice.
          markers.current.dataset.placed = "";
        }
        paint(node, model.scene, model.camera, box.width, box.height);
        if (!shown) { shown = true; onLive(true); }
      };
      draw.current = frame;
      const measure = new ResizeObserver(() => {
        Object.assign(box, { width: node.clientWidth, height: node.clientHeight });
        if (!box.height) return;
        model.camera.aspect = box.width / box.height;
        model.camera.updateProjectionMatrix();
        model.fit?.(box.width);
        frame(stillness.current ? 60 : 0, 0);
      });
      measure.observe(node);
      const stop = () => { draw.current = null; if (markers?.current) delete markers.current.dataset.placed; onLive(false); };
      undo.push(() => measure.disconnect(), whileVisible(node, frame), whenLost(() => { undo.splice(0).forEach((end) => end()); stop(); }), stop);
    };
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      wake().catch(() => {});
    }, { rootMargin: "500px 0px" });
    near.observe(node);
    return () => { cancelled = true; near.disconnect(); undo.splice(0).forEach((end) => end()); };
  }, [load, input, markers, onLive]);

  // When everything is still, one finished frame per change is enough.
  useEffect(() => {
    stillness.current = still;
    if (!still) return;
    const frame = requestAnimationFrame(() => draw.current?.(60, 0));
    return () => cancelAnimationFrame(frame);
  }, [still, revision]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}

/** Where a mouse is over an element. Touch has no hovering, so it reports nothing. */
export function pointerOver(event: React.PointerEvent<HTMLElement>, over: HTMLElement | null = event.currentTarget): Pointer {
  if (event.pointerType !== "mouse" || !over) return null;
  const box = over.getBoundingClientRect();
  return { x: ((event.clientX - box.left) / box.width) * 2 - 1, y: 1 - ((event.clientY - box.top) / box.height) * 2 };
}
