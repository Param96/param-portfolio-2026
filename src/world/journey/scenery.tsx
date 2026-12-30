"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { HABITS } from "../behaviour/day";
import { createDog } from "../behaviour/dog";
import { live } from "../behaviour/live";
import { Butterfly, Dog } from "../characters/animals";
import { Zzz } from "../characters/slumber";
import { Cat } from "../characters/wildlife";
import { Light } from "../environment/lights";
import { Petal } from "../environment/props";
import { WORLD_TIMES } from "../palette";
import Haunt from "../kingdom/Haunt";
import { useWorldStore } from "../store";
import Creature from "./Creature";
import { Near, useNear, whenNear } from "./near";
import "../night.css";

/** Size of each painting in scripts/world/places.js. */
const PAINTINGS = {
  oak: [900, 860], blossom: [280, 330], alder: [260, 330], tower: [340, 460], stall: [340, 390], stand: [360, 420],
  desk: [640, 500], lookout: [340, 380], tent: [370, 350], school: [440, 380], workshop: [680, 380], keep: [240, 370], cabin: [380, 380],
  castle: [1400, 640], ruin: [340, 290], watchtower: [200, 440], rack: [230, 210], bridge: [170, 250],
  examination: [600, 520], chartroom: [600, 520], records: [600, 520], tinkering: [600, 520], easel: [460, 480], shopfront: [400, 440], scribe: [540, 300],
} as const;
export type Painting = keyof typeof PAINTINGS;

/** A painted place in the current light. Hidden lazy images are never fetched, so only one is downloaded. */
export function Painted({ name, className = "" }: { name: Painting; className?: string }) {
  const [width, height] = PAINTINGS[name];
  return (
    <div className={`j-art j-${name} ${className}`} style={{ aspectRatio: `${width} / ${height}` }} aria-hidden="true">
      {WORLD_TIMES.map((time) => <Image key={time} src={`/world/${name}-${time}.webp`} width={width} height={height} alt="" unoptimized loading="lazy" data-time={time} />)}
    </div>
  );
}

const reducedMotion = "(prefers-reduced-motion: reduce)";
const watchMotion = (notify: () => void) => {
  const query = matchMedia(reducedMotion);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
/** True when the visitor, or their system, has asked for stillness. */
export function useStill(): boolean {
  const reduced = useSyncExternalStore(watchMotion, () => matchMedia(reducedMotion).matches, () => false);
  return useWorldStore((state) => state.calm) || reduced;
}

export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, onScreen] as const;
}

let stirred = 0;
/** Butterflies dart off and long grass bends when a mouse passes close by. */
function stir(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || event.timeStamp - stirred < 80) return;
  stirred = event.timeStamp;
  for (const thing of event.currentTarget.querySelectorAll<HTMLElement | SVGElement>(".j-fly, .j-clump-at, .k-wild")) {
    const box = thing.getBoundingClientRect(), dx = box.x + box.width / 2 - event.clientX, dy = box.y + box.height / 2 - event.clientY, near = Math.hypot(dx, dy);
    if (near > 95 || thing.dataset.stirred !== undefined) continue;
    thing.style.setProperty("--dx", `${((dx / (near + 1)) * 130).toFixed(0)}px`);
    thing.style.setProperty("--dy", `${((dy / (near + 1)) * 80 - 50).toFixed(0)}px`);
    thing.dataset.stirred = "";
    window.setTimeout(() => { delete thing.dataset.stirred; }, 1300);
  }
}

/** One stretch of the path. Its ambient movement stops while it is off screen. */
export function Stretch({ id, labelledBy, className = "", children }: { id?: string; labelledBy: string; className?: string; children: ReactNode }) {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const near = useNear(ref);
  const still = useStill();
  const gentle = useWorldStore((state) => state.gentle);
  return (
    <section ref={ref} id={id} aria-labelledby={labelledBy} className={`j-stretch ${className}`} data-paused={!onScreen || undefined} data-still={still || undefined} data-gentle={gentle || undefined} onPointerMove={still ? undefined : stir}>
      <Near value={near}>{children}</Near>
    </section>
  );
}

/** The footpath. `d` is drawn in a 100 by 100 box stretched over its parent. */
export function Track({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg className={`j-track ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="j-track-verge" d={d} /><path className="j-track-edge" d={d} /><path className="j-track-earth" d={d} /><path className="j-track-worn" d={d} /><path className="j-track-stones" d={d} />
    </svg>
  );
}

/** What you cross on the way to the next stretch. The path runs through the middle. */
export function Crossing({ over, bridge = false, fox = false }: { over: "stream" | "hedge"; bridge?: boolean; fox?: boolean }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const near = useNear(ref);
  const still = useStill();
  return (
    <div ref={ref} className={`j-crossing j-crossing-${over}`} data-paused={!onScreen || undefined} data-still={still || undefined}>
      <Near value={near}>
      <Track d="M50 0V100" />
      {over === "stream" && <b />}
      {over === "stream" && <><Creature kind="duck" className="k-duck-a" home={[-1.4, 0.22]} roam={[2, 0.05]} /><Creature kind="duck" className="k-duck-b" home={[-2.6, 0.2]} roam={[2.2, -0.04]} /></>}
      {bridge && <><Painted name="bridge" /><Haunt who="wisp" /></>}
      {over === "stream" ? !bridge && <Light kind="post" x="calc(50% - 62px)" y="26px" after={0.4} flip /> : <Light kind="post" x="calc(50% + 62px)" y="100%" after={0.8} />}
      {fox && <Creature kind="fox" />}
      {over === "hedge" && <><i /><i /><Painted name="blossom" /><Painted name="alder" /></>}
      </Near>
    </div>
  );
}

/** A painted wooden board with a heading on it. */
export function Signboard({ id, kicker, children, className = "" }: { id: string; kicker?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`j-sign ${className}`}>
      <svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="j-sign-wood" d="M6 12L60 7L212 10L338 5L395 11L391 42L397 64L390 90L394 113L270 110L150 115L9 111L12 82L4 58L10 34Z" />
        <path className="j-sign-grain" d="M20 34C120 26 240 40 382 30M16 62C100 70 260 54 386 66M22 92C140 84 260 98 384 88" />
      </svg>
      <div>
        {kicker && <p className="j-kicker">{kicker}</p>}
        <h2 id={id}>{children}</h2>
      </div>
    </div>
  );
}

const wander = (seed: number) => ({ "--wander": `${26 + (seed % 5) * 4}s`, "--begin": `${-seed * 7}s` }) as CSSProperties;
/** Clumps of long grass that move with the wind. */
function Clump({ i }: { i: number }) {
  const lean = (i % 3) - 1;
  return (
    <svg className="j-clump" viewBox="-40 -62 80 66" aria-hidden="true">
      {[-26, -17, -9, -1, 7, 15, 25].map((x, k) => (
        <path key={x} d={`M${x - 3.4} 2C${x - 3 + x * 0.1} ${-16 - (k % 3) * 6} ${x + x * 0.35} -34 ${(x * 1.5 + lean * 6).toFixed(1)} ${-34 - ((k * 7 + i * 5) % 22)}C${(x * 1.2 + 5).toFixed(1)} -30 ${x + 5} -14 ${x + 3.4} 2Z`} fill={`var(--w-${k % 2 ? "blade" : "bladeLight"})`} stroke="var(--w-line)" strokeWidth="1.6" strokeOpacity=".6" />
      ))}
      {i % 2 === 0 && <g transform={`translate(${lean * 6 - 2} -48)`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} r="4.6" cx={(6 * Math.cos((a * Math.PI) / 180)).toFixed(1)} cy={(6 * Math.sin((a * Math.PI) / 180)).toFixed(1)} fill={`var(--w-${["petal", "page", "wingC"][i % 3]})`} stroke="var(--w-line)" strokeWidth="1.3" />)}<circle r="3.4" fill="var(--w-gold)" /></g>}
    </svg>
  );
}

/** A few butterflies by day, fireflies after dark, and petals on the wind. */
function SmallLifeDrawn({ seed = 0, petals = 4 }: { seed?: number; petals?: number }) {
  return (
    <div className="j-life" aria-hidden="true">
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="j-clump-at" style={{ left: `${i % 2 ? 72 + ((seed * 7 + i * 5) % 24) : (seed * 5 + i * 4) % 22}%`, top: `${10 + ((seed * 13 + i * 31) % 84)}%`, "--begin": `${-i * 0.9}s` } as CSSProperties}><Clump i={i + seed} /></div>)}
      {[0, 1].map((i) => <svg key={i} className="n-moth" viewBox="-24 -20 48 40" style={{ left: `${(seed * 29 + 20 + i * 53) % 90}%`, top: `${(seed * 13 + 26 + i * 41) % 84}%`, animationDelay: `${-i * 2.1}s` }}><Butterfly colour="page" /></svg>)}
      {(["wingA", "wingB"] as const).map((colour, i) => (
        <svg key={colour} className="j-fly" viewBox="-24 -20 48 40" style={{ ...wander(seed + i * 3), left: `${(seed * 23 + 12 + i * 47) % 88}%`, top: `${(seed * 17 + 20 + i * 38) % 80}%` }}><Butterfly colour={colour} /></svg>
      ))}
      {Array.from({ length: 7 }, (_, i) => <i key={i} style={{ left: `${(seed * 31 + i * 37) % 96}%`, top: `${(seed * 11 + 8 + i * 29) % 90}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${6 + (i % 4)}s` }} />)}
      {Array.from({ length: petals }, (_, i) => <svg key={i} className="j-petal" viewBox="-10 -10 20 20" style={{ left: `${(seed * 19 + i * 27) % 92}%`, animationDelay: `${-i * 4.7 - seed}s`, animationDuration: `${17 + (i % 3) * 4}s` }}><Petal dark={i % 2 === 0} /></svg>)}
    </div>
  );
}
export const SmallLife = whenNear(SmallLifeDrawn);

/** The hero's dog, further down the path. */
function PathDogDrawn({ className = "" }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const dog = useRef<ReturnType<typeof createDog> | null>(null);
  const [answer, setAnswer] = useState(0);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const parts = new Map(Array.from(node.querySelectorAll<SVGElement>("[data-a]"), (part) => [part.dataset.a, part]));
    const created = createDog((name, transform) => parts.get(name)?.setAttribute("transform", transform));
    dog.current = created;
    return live(node, HABITS.dog, `dog ${className}`, (dt, clock, daily) => { created.update(dt, clock, daily.doing); daily.arrive(); }).stop;
  }, [className]);
  useEffect(() => {
    if (!answer) return;
    const timer = window.setTimeout(() => setAnswer(0), 4200);
    return () => window.clearTimeout(timer);
  }, [answer]);
  return (
    <div ref={root} className={`j-dog ${className}`}>
      <svg viewBox="-90 -110 190 120" aria-hidden="true"><ellipse cx="4" cy="2" rx="76" ry="8" fill="#120d18" opacity=".26" /><Dog /><Zzz x={82} y={-46} /></svg>
      <button type="button" className="j-hello" aria-label="Pet the dog" onClick={() => { dog.current?.pet(); setAnswer((n) => n + 1); }} />
      {answer > 0 && <span className="j-speech" role="status">(thump, thump, thump)</span>}
    </div>
  );
}
export const PathDog = whenNear(PathDogDrawn);

/** The workshop cat. Up at dawn, asleep in the sun by day and in the warm by night. */
function WorkshopCatDrawn() {
  const root = useRef<HTMLDivElement>(null);
  const [purrs, setPurrs] = useState(0);
  useEffect(() => (root.current ? live(root.current, HABITS.cat, "cat", (_dt, _clock, daily) => daily.arrive()).stop : undefined), []);
  useEffect(() => {
    if (!purrs) return;
    const timer = window.setTimeout(() => setPurrs(0), 4200);
    return () => window.clearTimeout(timer);
  }, [purrs]);
  return (
    <div ref={root} className="j-cat" data-awake={purrs > 0 || undefined}>
      <svg viewBox="-66 -56 130 62" aria-hidden="true"><ellipse cy="2" rx="50" ry="5" fill="#120d18" opacity=".26" /><Cat /><Zzz x={52} y={-42} /></svg>
      <button type="button" className="j-hello" aria-label="Pet the workshop cat" onClick={() => setPurrs((n) => n + 1)} />
      {purrs > 0 && <span className="j-speech" role="status">{purrs % 3 === 0 ? "(this is supervision)" : "(one eye opens, then a purr)"}</span>}
    </div>
  );
}
export const WorkshopCat = whenNear(WorkshopCatDrawn);
