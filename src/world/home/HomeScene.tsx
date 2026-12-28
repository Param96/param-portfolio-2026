"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Bird, Butterfly, Dog, Owl, Rabbit } from "../characters/animals";
import { explorer, param, researcher } from "../characters/cast";
import { keeper } from "../characters/knights";
import { Person } from "../characters/Person";
import { keeping, noting, reading, walking } from "../behaviour/poses";
import { Blanket, Zzz } from "../characters/slumber";
import { Fish, Knapsack, Lantern, NestBack, NestFront, Petal, Sails, Sign, WelcomeSign } from "../environment/props";
import { Burrow } from "../journey/Creature";
import "../night.css";
import Grass from "../environment/Grass";
import Place from "../environment/Place";
import { WORLD_TIMES } from "../palette";
import Encounter from "../quillion/Encounter";
import { useWorldStore, type Resident } from "../store";
import { bringToLife, type Life } from "./life";
import { Flock } from "../castle/props";
import { LINES, WELCOME } from "./lines";

const PETALS = Array.from({ length: 12 }, (_, i) => ({ left: (i * 37) % 62, delay: -((i * 2.9) % 17), time: 13 + ((i * 5) % 8), dark: i % 3 === 0 }));
/** Golden dust around the welcome lantern, in world units from the sign. */
const MOTES = Array.from({ length: 8 }, (_, i) => ({ x: ((i * 47) % 150) - 60, y: -60 - ((i * 61) % 170), delay: -((i * 1.9) % 8), time: 6.5 + (i % 4) }));
const FIREFLIES = Array.from({ length: 14 }, (_, i) => ({ left: 4 + ((i * 29) % 92), top: 58 + ((i * 13) % 32), delay: -((i * 1.7) % 9), time: 6 + (i % 5) }));
const RIPPLES = { wide: [[50, 640, 34], [-40, 712, 60], [-150, 738, 70], [-100, 770, 80], [-230, 800, 90], [-160, 836, 110], [-290, 862, 90]], tall: [[60, 676, 40], [46, 712, 54], [98, 748, 66], [80, 790, 70], [140, 826, 80], [110, 862, 90]] };

export default function HomeScene() {
  const stage = useRef<HTMLDivElement>(null);
  const life = useRef<Life | null>(null);
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const calm = useWorldStore((state) => state.calm);
  const discover = useWorldStore((state) => state.discover);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [seen, setSeen] = useState<string[]>([]);
  const [saying, setSaying] = useState<{ who: string; text: string } | null>(null);
  const spoken = useRef<Record<string, number>>({});
  const still = calm || reduced;
  const running = visible && !still;

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    const created = bringToLife(node, { gentle: matchMedia("(pointer: coarse)").matches, time: useLivingSystemStore.getState().timeOfDayTheme, still: () => motion.matches || useWorldStore.getState().calm });
    life.current = created;
    let onScreen = true;
    const show = () => setVisible(onScreen && !document.hidden);
    const watcher = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; show(); });
    watcher.observe(node);
    const sizer = new ResizeObserver(() => created.resize());
    sizer.observe(node);
    document.addEventListener("visibilitychange", show);
    return () => {
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", show);
      watcher.disconnect();
      sizer.disconnect();
      created.stop();
    };
  }, []);

  useEffect(() => {
    // Until the visitor's hour is known the store holds a default; do not load art for it.
    if (document.documentElement.dataset.theme !== time) return;
    life.current?.setTime(time);
    // Keep a painted sky loaded once shown, so the next change can cross-fade.
    const timer = window.setTimeout(() => setSeen((list) => (list.includes(time) ? list : [...list, time])), 0);
    return () => window.clearTimeout(timer);
  }, [time]);
  useEffect(() => { life.current?.setRunning(running); }, [running]);
  useEffect(() => {
    if (!saying) return;
    const timer = window.setTimeout(() => setSaying(null), 5200);
    return () => window.clearTimeout(timer);
  }, [saying]);

  const talk = (who: Resident) => {
    const lines = LINES[who](useLivingSystemStore.getState().timeOfDayTheme);
    const turn = spoken.current[who] ?? 0;
    spoken.current[who] = turn + 1;
    setSaying({ who, text: lines[turn % lines.length] });
    discover(who);
    if (who === "bough") life.current?.greet("bird");
    else if (who !== "hut") life.current?.greet(who);
  };

  const speaker = (who: Resident, label: string, area: [number, number, number, number], lift = area[1]) => (
    <>
      <button type="button" className="w-touch" aria-label={label} onClick={() => talk(who)} style={{ "--ax": area[0], "--ay": area[1], "--aw": area[2], "--ah": area[3] } as CSSProperties} />
      {saying?.who === who && <span className={`w-speech w-speech-${who}`} style={{ "--lift": lift } as CSSProperties}>{saying.text}</span>}
    </>
  );

  return (
    <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!visible || undefined}>
      <p className="sr-only" aria-live="polite">{saying?.text}</p>
      {WORLD_TIMES.map((name) => (
        <div key={name} className="w-sky" data-sky={name} data-keep={seen.includes(name) || undefined} aria-hidden="true" />
      ))}
      <div className="w-clouds" aria-hidden="true"><i /><i /><i /></div>
      <div className="w-star" aria-hidden="true" />
      <Flock />

      <Place at={{ x: -232, y: 360 }} tall={{ x: -150, y: 402, s: 0.62 }} box={[-56, -56, 112, 112]}><Sails /></Place>
      <Place at={{ x: 236, y: 384 }} tall={{ x: 148, y: 404, s: 0.75 }} box={[-10, -10, 20, 20]}>
        {[0, 1, 2, 3].map((i) => <circle key={i} className="w-smoke" style={{ animationDelay: `${i * -1.75}s` }} r="8" />)}
      </Place>
      <Place at={{ x: 176, y: 604 }} tall={{ x: 104, y: 566, s: 0.74 }} box={[-1, -1, 2, 2]} overlay={speaker("hut", "Knock on the door of the hut", [-80, -165, 185, 168], -170)}><g /></Place>

      {(["wide", "tall"] as const).map((view) => (
        <svg key={view} className={`w-water w-water-${view}`} viewBox="-400 600 800 300" aria-hidden="true">
          {RIPPLES[view].map(([x, y, w], i) => <path key={i} className="w-ripple" style={{ animationDelay: `${i * -1.3}s`, animationDuration: `${5 + (i % 3) * 1.4}s` }} d={`M${x - w / 2} ${y}Q${x - w / 4} ${y - 4} ${x} ${y}T${x + w / 2} ${y}`} />)}
        </svg>
      ))}
      <Place at={{ x: -140, y: 778 }} tall={{ x: 92, y: 742, s: 0.8 }} box={[-30, -80, 60, 90]} className="w-fish"><g className="w-leap"><Fish /></g></Place>

      <Place actor="explorer" at={{ x: 0, y: 0, s: 0.45 }} tall={{ x: 0, y: 0, s: 0.4 }} box={[-90, -260, 180, 280]} overlay={speaker("explorer", "Talk to the Explorer", [-55, -235, 110, 240], -245)}>
        <Person look={explorer} pose={walking(0.8)} />
        <Blanket colour="scarf" trim="roll" />
      </Place>
      <Place at={{ x: -60, y: 676, s: 0.939 }} tall={{ x: 24, y: 652, s: 0.755 }} box={[-170, -95, 340, 110]} className="w-rail"><g /></Place>

      <Place at={{ x: 312, y: 716, s: 0.62 }} tall={{ x: -212, y: 716, s: 0.44 }} box={[-60, -52, 120, 60]}><Burrow /></Place>
      <Place actor="rabbit" at={{ x: 330, y: 716, s: 0.62 }} tall={{ x: -196, y: 716, s: 0.44 }} box={[-40, -75, 80, 80]} ><Rabbit /></Place>
      <Place actor="researcher" at={{ x: 232, y: 842, s: 0.9 }} tall={{ x: 164, y: 738, s: 0.5 }} box={[-90, -240, 200, 260]} flip className="w-researcher" overlay={speaker("researcher", "Talk to the Researcher", [-50, -185, 100, 190], -200)}>
        <Person look={researcher} pose={noting.write(1)} />
        <Blanket colour="cape" trim="cardigan" />
      </Place>

      <Place at={{ x: 352, y: 852, s: 0.98 }} tall={{ x: 24, y: 766, s: 0.52 }} box={[-80, -200, 200, 215]} className="w-welcome">
        <WelcomeSign />
      </Place>
      <Place actor="keeper" at={{ x: 478, y: 850, s: 0.96 }} tall={{ x: -40, y: 770, s: 0.5 }} box={[-105, -262, 210, 282]} className="w-keeper" overlay={
        <Encounter className="w-touch" lines={WELCOME} style={{ "--ax": -52, "--ay": -215, "--aw": 104, "--ah": 220 } as CSSProperties} onGreet={() => life.current?.greet("keeper")} onRest={() => life.current?.dismiss()} />
      }>
        <ellipse cx="4" cy="2" rx="52" ry="8" fill="#120d18" opacity=".26" />
        <Person look={keeper} pose={keeping.stand(1)} />
        <Blanket colour="cape" trim="gold" />
        <Zzz x={52} y={-150} />
      </Place>

      <div className="w-tree" aria-hidden="true">
        {WORLD_TIMES.map((name) => <div key={name} className="w-bough" data-sky={name} data-keep={seen.includes(name) || undefined} />)}
      </div>
      <Place at={{ x: 372, y: 126, edge: "left" }} tall={{ x: 262, y: 100, s: 0.72, edge: "left" }} box={[-30, 0, 60, 110]} className="w-swing"><Lantern /></Place>
      <Place at={{ x: 96, y: 372, s: 1.02, edge: "left" }} box={[-70, -34, 140, 66]}><Sign /></Place>
      <Place at={{ x: 122, y: 364, edge: "left" }} tall={{ x: 214, y: 132, s: 0.8, edge: "left" }} box={[-40, -30, 80, 50]}><NestBack /></Place>
      <Place actor="bird" at={{ x: 122, y: 360, edge: "left" }} tall={{ x: 214, y: 128, s: 0.8, edge: "left" }} box={[-36, -40, 72, 48]} className="w-bird" overlay={speaker("bough", "Listen to the bird", [-24, -36, 52, 44], -44)}><Bird /></Place>
      <Place at={{ x: 122, y: 364, edge: "left" }} tall={{ x: 214, y: 132, s: 0.8, edge: "left" }} box={[-40, -30, 80, 50]}><NestFront /></Place>
      <Place at={{ x: 330, y: 152, edge: "left" }} tall={{ x: 336, y: 120, s: 0.8, edge: "left" }} box={[-30, -50, 60, 56]} className="w-night-only" overlay={speaker("bough", "Look at the owl", [-26, -50, 52, 56], -52)}><Owl /></Place>

      <Place at={{ x: 158, y: 852, s: 1.02, edge: "left" }} box={[-40, -80, 80, 90]}><Knapsack /></Place>
      <Place actor="reader" at={{ x: 246, y: 852, s: 1.12, edge: "left" }} tall={{ x: 66, y: 842, s: 0.84, edge: "left" }} box={[-90, -200, 200, 215]} className="w-reader" overlay={speaker("reader", "Talk to the reader under the tree", [-50, -175, 130, 180], -188)}>
        <ellipse cx="22" cy="2" rx="68" ry="9" fill="#120d18" opacity=".3" />
        <Person look={param} pose={reading.read(1)} />
        <Blanket colour="dress" trim="gold" />
      </Place>
      <Place actor="dog" at={{ x: 424, y: 862, s: 0.98, edge: "left" }} tall={{ x: 196, y: 856, s: 0.66, edge: "left" }} box={[-90, -110, 190, 120]} className="w-dog" overlay={speaker("dog", "Pet the dog", [-75, -80, 165, 85], -100)}>
        <ellipse cx="4" cy="2" rx="76" ry="8" fill="#120d18" opacity=".28" />
        <Dog />
        <Zzz x={70} y={-52} />
      </Place>

      {(["wingA", "wingB", "wingC"] as const).map((colour, i) => (
        <Place key={colour} actor={`fly-${i}`} at={[{ x: 60, y: 760 }, { x: -330, y: 610, s: 0.8 }, { x: 380, y: 690, s: 0.8 }][i]} tall={[{ x: -40, y: 610, s: 0.7 }, { x: 120, y: 780, s: 0.6 }, { x: -130, y: 470, s: 0.55 }][i]} box={[-24, -20, 48, 40]} className="w-day-only"><Butterfly colour={colour} /></Place>
      ))}
      <Grass time={time} running={running} />
      <div className="w-petals" aria-hidden="true">
        {PETALS.map((petal, i) => <svg key={i} viewBox="-10 -10 20 20" style={{ left: `${petal.left}%`, animationDelay: `${petal.delay}s`, animationDuration: `${petal.time}s` }}><Petal dark={petal.dark} /></svg>)}
      </div>
      <div className="w-motes" aria-hidden="true">
        {MOTES.map((mote, i) => <i key={i} style={{ "--mx": mote.x, "--my": mote.y, animationDelay: `${mote.delay}s`, animationDuration: `${mote.time}s` } as CSSProperties} />)}
      </div>
      <div className="w-fireflies" aria-hidden="true">
        {FIREFLIES.map((fly, i) => <i key={i} style={{ left: `${fly.left}%`, top: `${fly.top}%`, animationDelay: `${fly.delay}s`, animationDuration: `${fly.time}s` }} />)}
      </div>
    </div>
  );
}
