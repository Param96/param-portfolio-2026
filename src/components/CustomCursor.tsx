"use client";

import { useEffect, useRef } from "react";
import "./cursor.css";

const TARGETS = 'a, button, [role="button"], input, select, textarea, [data-cursor]';

/** What the pointer is over: the nearest ancestor wins. */
function kindOf(target: Element | null): { kind: string; label?: string } {
  const near = target?.closest(TARGETS);
  if (near?.hasAttribute("data-cursor")) {
    const kind = near.getAttribute("data-cursor");
    if (kind === "text" || kind === "system") return { kind, label: near.getAttribute("data-cursor-label") || (kind === "text" ? "View" : "") };
    return { kind: "default" };
  }
  return { kind: near || (target && getComputedStyle(target).cursor === "pointer") ? "interactive" : "default" };
}

/** A light, a dot and a ring that trail the pointer. They are moved directly, not through React, and rest when it does. */
export default function CustomCursor() {
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = root.current;
    // Touch screens have no pointer to follow.
    if (!node || matchMedia("(pointer: coarse)").matches) return;
    const dot = node.querySelector<HTMLElement>(".cc-dot")!, trail = [...node.querySelectorAll<HTMLElement>(".cc:not(.cc-dot)")];
    const aim = { x: 0, y: 0 }, tail = { x: 0, y: 0, vx: 0, vy: 0 }, tip = { x: 0, y: 0 };
    let frame = 0, last = 0, over: EventTarget | null = null, begun = false;

    const step = (now: number) => {
      let left = Math.min((now - last) / 1000, 0.05);
      last = now;
      // The same spring as before: stiffness 150, damping 15, mass 0.5. Small steps keep it steady.
      for (; left > 0; left -= 0.004) {
        const dt = Math.min(left, 0.004);
        tail.vx += (300 * (aim.x - tail.x) - 30 * tail.vx) * dt; tail.vy += (300 * (aim.y - tail.y) - 30 * tail.vy) * dt;
        tail.x += tail.vx * dt; tail.y += tail.vy * dt;
        const near = 1 - Math.exp(-dt / 0.035);
        tip.x += (aim.x - tip.x) * near; tip.y += (aim.y - tip.y) * near;
      }
      dot.style.transform = `translate3d(${tip.x}px, ${tip.y}px, 0)`;
      for (const part of trail) part.style.transform = `translate3d(${tail.x}px, ${tail.y}px, 0)`;
      const moving = Math.abs(aim.x - tail.x) + Math.abs(aim.y - tail.y) + Math.abs(tail.vx) + Math.abs(tail.vy) > 0.4;
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const move = (event: MouseEvent) => {
      aim.x = event.clientX; aim.y = event.clientY;
      if (!begun) { begun = true; tail.x = tip.x = aim.x; tail.y = tip.y = aim.y; }
      if (event.target !== over) {
        over = event.target;
        const { kind, label } = kindOf(over instanceof Element ? over : null);
        node.dataset.cursorKind = kind;
        if (label && word.current) word.current.textContent = label;
      }
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    };
    window.addEventListener("mousemove", move, { passive: true });
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(frame); };
  }, []);

  return (
    <div ref={root} aria-hidden="true">
      <div className="cc cc-glow"><i /></div>
      <div className="cc cc-dot"><i /></div>
      <div className="cc cc-ring"><i /></div>
      <div className="cc cc-word"><span ref={word}>View</span></div>
      <div className="cc cc-cross">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M12 2v6 M12 16v6 M2 12h6 M16 12h6" /></svg>
      </div>
    </div>
  );
}
