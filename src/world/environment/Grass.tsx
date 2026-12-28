"use client";

import { useEffect, useRef } from "react";
import { tone, type WorldTime } from "../palette";

const GREENS = ["#4c7a36", "#5f9440", "#76ab48", "#8fc255", "#a9d165"];
const PETALS = ["#ffffff", "#ffc6d2", "#ffd76e", "#c9a6e8"];

/** The tall grass nearest the visitor. Bends with the wind and around the pointer. */
export default function Grass({ time, running }: { time: WorldTime; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const coarse = matchMedia("(pointer: coarse)").matches;
    const ratio = Math.min(devicePixelRatio, coarse ? 1.25 : 1.5);
    const greens = GREENS.map((colour) => tone(colour, time));
    const petals = PETALS.map((colour) => tone(colour, time));
    const ink = tone("#2c3a20", time);
    const middle = tone("#f4b93f", time);
    let width = 0, height = 0, unit = 1, frame = 0, last = 0, pointer = -9999;
    let blades: { x: number; h: number; w: number; lean: number; c: number; stiff: number; petal: number }[] = [];

    const measure = () => {
      const box = canvas.getBoundingClientRect();
      width = box.width; height = box.height; unit = height / 150;
      canvas.width = width * ratio; canvas.height = height * ratio;
      let seed = 7;
      const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      blades = Array.from({ length: Math.round(width / unit / (coarse ? 6.5 : 4.6)) }, () => {
        const x = random() * width, edge = Math.abs(x / width - 0.5) * 2;
        return { x, h: (30 + random() * 46 + edge ** 2 * 46) * unit, w: (4 + random() * 5) * unit, lean: (random() - 0.5) * 26 * unit, c: Math.floor(random() * greens.length), stiff: 0.6 + random() * 0.7, petal: random() < 0.1 ? Math.floor(random() * 4) : -1 };
      }).sort((a, b) => b.h - a.h);
    };
    const draw = (clock: number) => {
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
      g.clearRect(0, 0, width, height);
      const gust = 0.6 + Math.sin(clock * 0.37) * 0.4;
      const base = height + 4;
      for (const blade of blades) {
        const at = blade.x / unit;
        const wind = (Math.sin(at * 0.008 - clock * 1.25) * 12 * gust + Math.sin(at * 0.031 - clock * 2.6) * 4 + 4) * blade.stiff * unit;
        const away = blade.x - pointer, near = Math.max(0, 1 - Math.abs(away) / (95 * unit));
        const dx = blade.lean + wind + Math.sign(away) * near * near * 42 * unit;
        const tipX = blade.x + dx, tipY = base - blade.h + Math.abs(dx) * 0.16, half = blade.w / 2;
        g.beginPath();
        g.moveTo(blade.x - half, base);
        g.quadraticCurveTo(blade.x - half + dx * 0.12, base - blade.h * 0.62, tipX, tipY);
        g.quadraticCurveTo(blade.x + half + dx * 0.26, base - blade.h * 0.5, blade.x + half, base);
        g.fillStyle = greens[blade.c]; g.fill();
        g.strokeStyle = ink; g.globalAlpha = 0.55; g.lineWidth = 1.1 * unit; g.stroke(); g.globalAlpha = 1;
        if (blade.petal >= 0) {
          const r = 4.4 * unit;
          g.fillStyle = petals[blade.petal];
          g.beginPath();
          for (let i = 0; i < 5; i++) { const a = i * 1.2566 + blade.lean, px = tipX + Math.cos(a) * r, py = tipY + Math.sin(a) * r * 0.8; g.moveTo(px + r * 0.8, py); g.arc(px, py, r * 0.8, 0, 6.3); }
          g.lineWidth = 1.6 * unit; g.stroke(); g.fill();
          g.fillStyle = middle; g.beginPath(); g.arc(tipX, tipY, r * 0.6, 0, 6.3); g.fill();
        }
      }
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 32) return;
      last = now;
      draw(now / 1000);
    };
    const onMove = (event: PointerEvent) => { pointer = event.clientX; };

    const observer = new ResizeObserver(() => { measure(); draw(performance.now() / 1000); });
    observer.observe(canvas);
    if (running) {
      frame = requestAnimationFrame(tick);
      if (!coarse) window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener("pointermove", onMove); };
  }, [time, running]);

  return <canvas ref={ref} className="w-grass" aria-hidden="true" />;
}
