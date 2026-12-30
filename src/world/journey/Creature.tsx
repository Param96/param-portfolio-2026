"use client";

import { useEffect, useRef } from "react";
import { HABITS, isHome, seeded, type Who } from "../behaviour/day";
import { live } from "../behaviour/live";
import { Rabbit } from "../characters/animals";
import { WILD, type Wild } from "../characters/wildlife";
import { v } from "../colours";
import { whenNear } from "./near";

/** How each one gets about: speed in its own widths a second, height of the hop, hops a second. */
const GAIT = {
  deer: { speed: 0.32, lift: 0.012, beat: 1.5 }, fox: { speed: 0.4, lift: 0.02, beat: 2 }, squirrel: { speed: 1.1, lift: 0.16, beat: 2.6 },
  hedgehog: { speed: 0.16, lift: 0.02, beat: 3 }, duck: { speed: 0.26, lift: 0.01, beat: 0.6 }, tortoise: { speed: 0.07, lift: 0.012, beat: 1.1 }, robot: { speed: 0.3, lift: 0.014, beat: 2.4 }, frog: { speed: 0.9, lift: 0.3, beat: 1.4 }, rabbit: { speed: 0.72, lift: 0.24, beat: 2.1 },
} as const;
const DRAWN = { ...WILD, rabbit: { box: "-40 -75 80 80", Drawing: Rabbit } } as const;
export type Kind = Wild | "rabbit";
type Offset = readonly [x: number, y: number];

interface Props {
  kind: Kind;
  className?: string;
  /** Whose day it lives, if not the usual one for its kind. */
  who?: Who;
  /** Where it sleeps and how far it strays, in its own widths from where it stands. */
  home?: Offset;
  roam?: Offset;
}

/** An animal that wanders, feeds, goes home at dusk and sleeps there. */
function CreatureDrawn({ kind, who = kind, className = "", home = [0, 0], roam = [0, 0] }: Props) {
  const drawing = useRef<SVGSVGElement>(null);
  const [homeX, homeY] = home, [roamX, roamY] = roam;
  useEffect(() => {
    const node = drawing.current;
    if (!node) return;
    const seed = `${kind} ${className}`, random = seeded(seed), gait = GAIT[kind];
    const [, , wide, high] = DRAWN[kind].box.split(" ").map(Number), tall = (wide / high) * 100;
    const at = { x: 0, y: 0, face: 1, hop: 0 };
    let target: Offset = [0, 0], doing = "";
    const { stop } = live(node, HABITS[who], seed, (dt, clock, daily, snap) => {
      const homeward = daily.doing === "returning_home" || (isHome(daily.doing) && daily.doing !== "waking" && !(daily.doing === "resting" && daily.time === "day"));
      if (doing !== daily.doing) {
        doing = daily.doing;
        const far = random();
        if (homeward) target = [homeX, homeY];
        else if (doing === "climbing") target = [roamX, roamY];
        else if (doing === "walking") target = [roamX * far, roamY * far];
        else if (at.y && roamY) target = [0, 0];
      }
      if (snap) { [at.x, at.y] = homeward || doing === "waking" ? [homeX, homeY] : [0, 0]; at.face = 1; }
      // Whoever is awake wakes where they slept, then strolls out.
      else if (doing !== "waking") {
        const dx = target[0] - at.x, dy = target[1] - at.y, left = Math.hypot(dx, dy);
        if (left > 0.01) {
          const step = Math.min(left, gait.speed * dt);
          at.x += (dx / left) * step;
          at.y += (dy / left) * step;
          at.hop += dt * gait.beat;
          if (Math.abs(dx) > 0.03) at.face = dx > 0 ? 1 : -1;
        } else {
          at.hop = 0;
          if (doing === "walking") target = [roamX * random(), roamY * random()];
          daily.arrive();
        }
        node.toggleAttribute("data-moving", left > 0.01);
      }
      const lift = Math.abs(Math.sin(at.hop * Math.PI)) * gait.lift;
      node.style.transform = `translate(${(at.x * 100).toFixed(1)}%, ${((at.y - lift) * tall).toFixed(1)}%) scaleX(${at.face})`;
    });
    return stop;
  }, [kind, who, className, homeX, homeY, roamX, roamY]);
  const { box, Drawing } = DRAWN[kind];
  return <svg ref={drawing} className={`${kind === "rabbit" ? "j-rabbit" : `k-${kind}`} k-wild ${className}`} viewBox={box} aria-hidden="true"><Drawing /></svg>;
}

const Creature = whenNear(CreatureDrawn);
export default Creature;

/** Where a rabbit lives. */
export function Burrow({ className = "" }: { className?: string }) {
  return (
    <svg className={`n-burrow ${className}`} viewBox="-60 -52 120 60" aria-hidden="true">
      <path d="M-56 4C-52-28-26-48 4-46C34-44 54-22 56 4C24 8-24 8-56 4Z" fill={v("trackDark")} stroke={v("line")} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-56 2C-54-30-26-52 6-48C34-46 52-26 56 0C46-12 40-20 28-24L22-16L12-28L2-18L-8-28L-18-14L-30-20C-42-14-50-6-56 2Z" fill={v("blade")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M-24 5C-26-16-10-28 4-27C18-26 28-14 27 5Z" fill="#1c1418" stroke={v("line")} strokeWidth="2.4" />
    </svg>
  );
}
