"use client";

import { useEffect, useRef } from "react";
import { HABITS, isHome, seeded } from "../behaviour/day";
import { live } from "../behaviour/live";
import { Bird, Butterfly } from "../characters/animals";
import { Zzz } from "../characters/slumber";
import { LampPost, NestBack, NestFront } from "../environment/props";
import { whenNear } from "./near";

const ease = (x: number) => x * x * (3 - 2 * x);
/** The rim of the nest, in the lamp's own drawing units. */
const NEST = { x: 2, y: -219 };
type Spot = readonly [x: number, y: number];

/**
 * A lamppost, its nest, and the bird that lives there. By day it flies between `perches`; at dusk
 * it comes home and sleeps beside the lamp. `ground` is where it looks for food.
 */
function NestLampDrawn({ seed, perches, ground, className = "" }: { seed: string; perches: readonly Spot[]; ground: Spot; className?: string }) {
  const root = useRef<SVGSVGElement>(null);
  const places = useRef({ perches, ground });
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const find = (name: string) => node.querySelector<SVGGElement>(`[data-a="${name}"]`);
    const bird = find("bird"), flip = find("flip"), head = find("head"), wing = find("wing"), friend = find("friend");
    if (!bird || !flip || !head || !wing || !friend) return;
    const random = seeded(`${seed} bird`);
    const nest: Spot = [NEST.x, NEST.y];
    const fly = { from: nest, to: nest, at: nest as Spot, k: 1, time: 1, face: 1 };
    let doing = "", spot = 0, sunk = 1, tuck = 1, turning = 0;
    const go = (to: Spot) => {
      if (to[0] === fly.at[0] && to[1] === fly.at[1]) return;
      Object.assign(fly, { from: fly.at, to, k: 0, time: Math.max(0.9, Math.hypot(to[0] - fly.at[0], to[1] - fly.at[1]) / 150), face: to[0] > fly.at[0] ? 1 : -1 });
    };
    const { stop } = live(node, HABITS.nestling, seed, (dt, clock, daily, snap) => {
      const home = daily.doing === "returning_home" || isHome(daily.doing);
      const { perches: branches, ground: floor } = places.current;
      if (doing !== daily.doing) {
        doing = daily.doing;
        if (home) go(nest);
        else if (doing === "feeding") go(floor);
        else { spot = (spot + 1 + Math.floor(random() * (branches.length - 1))) % branches.length; go(branches[spot]); }
      }
      if (snap) Object.assign(fly, { at: fly.to, k: 1 });
      else if (fly.k < 1) {
        fly.k = Math.min(1, fly.k + dt / fly.time);
        const e = ease(fly.k), arc = Math.sin(fly.k * Math.PI) * Math.min(46, fly.time * 22);
        fly.at = fly.k === 1 ? fly.to : [fly.from[0] + (fly.to[0] - fly.from[0]) * e, fly.from[1] + (fly.to[1] - fly.from[1]) * e - arc];
        if (fly.k === 1) daily.arrive();
      } else {
        daily.arrive();
        if (doing === "flying") { spot = (spot + 1) % branches.length; go(branches[spot]); }
      }
      const flying = fly.k < 1, asleep = doing === "sleeping", settled = home && !flying;
      const towards = (from: number, to: number, rate: number) => (snap ? to : from + (to - from) * (1 - Math.exp(-dt * rate)));
      sunk = towards(sunk, settled && doing !== "waking" ? 1 : settled ? 0.35 : 0, 3);
      tuck = towards(tuck, asleep ? 1 : doing === "resting" ? 0.25 : 0, 1.6);
      // Before sleep it turns round twice, and shuffles; asleep, it shifts now and then.
      turning = doing === "preparing_to_sleep" ? turning + dt : 0;
      const shuffle = doing === "preparing_to_sleep" ? Math.sin(clock * 9) * 2.4 : asleep ? Math.max(0, Math.sin(clock * 0.42)) ** 40 * Math.sin(clock * 11) * 2 : 0;
      const beat = Math.sin(clock * 24), hop = doing === "perching" && !flying ? Math.max(0, Math.sin(clock * 1.3)) ** 24 * 8 : 0;
      const looking = settled && doing === "waking" ? Math.sin(clock * 2.4) : Math.round(Math.sin(clock * 2.1) * 2) / 2;
      const face = flying ? fly.face : turning ? (Math.sin(turning * 2.6) > 0 ? 1 : -1) : settled ? (doing === "waking" && looking < 0 ? -1 : 1) : Math.sin(clock * 0.55) > 0.2 ? 1 : -1;
      const breath = Math.sin(clock * (asleep ? 1.5 : 2.6)) * 0.03;
      const pecking = doing === "feeding" && !flying ? Math.max(0, Math.sin(clock * 5)) * Math.max(0, Math.sin(clock * 0.9)) : 0;
      bird.setAttribute("transform", `translate(${(fly.at[0] + shuffle).toFixed(1)} ${(fly.at[1] + sunk * 5 + (flying ? beat * -3 : -hop)).toFixed(1)}) scale(.9)`);
      flip.setAttribute("transform", `scale(${(face * (1 + tuck * 0.06)).toFixed(3)} ${(1 - tuck * 0.12 + breath).toFixed(3)}) rotate(${(flying ? -12 : pecking * 26).toFixed(1)})`);
      wing.setAttribute("transform", flying ? `translate(-2 -14) scale(1 ${(beat * 1.5).toFixed(2)}) translate(2 14)` : `rotate(${(tuck * -8).toFixed(1)}) translate(${(tuck * 4).toFixed(1)} ${(tuck * 1).toFixed(1)}) scale(${(1 + tuck * 0.16).toFixed(2)})`);
      // Asleep, the head turns back and rests on the wing.
      head.setAttribute("transform", tuck > 0.02 ? `translate(${(-7 * tuck).toFixed(1)} ${(8 * tuck).toFixed(1)}) rotate(${(tuck * 24 + (1 - tuck) * looking * 12).toFixed(1)} 2 -16)` : `rotate(${flying ? 6 : (looking * 14).toFixed(1)} 2 -16)`);
      const [fx, fy] = [fly.at[0] + Math.cos(clock * 1.9) * 34, fly.at[1] - 30 + Math.sin(clock * 2.7) * 16];
      friend.setAttribute("transform", `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) scale(.55)`);
    });
    return stop;
  }, [seed]);
  return (
    <svg ref={root} className={`j-lamp ${className}`} viewBox="-60 -250 90 260" aria-hidden="true">
      <LampPost />
      <g transform={`translate(${NEST.x} ${NEST.y + 8})`}><NestBack /></g>
      <g data-a="bird" transform={`translate(${NEST.x} ${NEST.y})`}><Bird /></g>
      <g transform={`translate(${NEST.x} ${NEST.y + 8})`}><NestFront /></g>
      <Zzz x={24} y={-262} scale={0.72} />
      <g data-a="friend" className="n-friend"><Butterfly colour="wingC" /></g>
    </svg>
  );
}

const NestLamp = whenNear(NestLampDrawn);
export default NestLamp;
