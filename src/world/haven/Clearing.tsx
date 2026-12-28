"use client";

import dynamic from "next/dynamic";
import { useEffect, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Smoke, Stand } from "../castle/Stand";
import { Bird, Owl } from "../characters/animals";
import { v } from "../colours";
import Place from "../environment/Place";
import { TIME_ICONS } from "../environment/props";
import Creature from "../journey/Creature";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import Haunt from "../kingdom/Haunt";
import { WORLD_TIMES } from "../palette";
import Quillion from "../quillion/Quillion";
import { useWorldStore } from "../store";
import { turnTo } from "../turn";
import Campfire from "./Campfire";
import { useHaven } from "./findings";
import "../world.css";
import "../kingdom/kingdom.css";

const Slip = dynamic(() => import("./Slip"), { ssr: false });
const area = (x: number, y: number, w: number, h: number) => ({ "--ax": x, "--ay": y, "--aw": w, "--ah": h }) as CSSProperties;
/** The five fireflies that hold still, and the lines between them. */
const STARS = [[-92, 26], [-46, -18], [0, 12], [46, -18], [92, 26]] as const;

/** The Storyteller's Haven: where the Blog begins. Places are in units of 1/900 of the scene height, from the middle (scripts/world/woods.js). */
export default function Clearing() {
  const [stage, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const time = useLivingSystemStore((state) => state.timeOfDayTheme), late = time === "dusk" || time === "night";
  const { calm, setCalm } = useWorldStore();
  const { find, knock, light, list, lit, found, knocks } = useHaven();
  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);

  return (
    <section id="haven" className="w-clearing h-haven" aria-labelledby="haven-heading">
      <div className="w-hero">
        <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="h-scene" aria-hidden="true" />
          <div className="h-mist w-not-night" aria-hidden="true" />
          <div className="h-flight w-not-night" aria-hidden="true">{[0, 1, 2].map((i) => <svg key={i} viewBox="-20 -14 40 24"><path className="h-wing" d="M0 0C-5-9-13-10-19-5C-12-6-6-3 0 4C6-3 12-6 19-5C13-10 5-9 0 0Z" fill={v("line")} /></svg>)}</div>

          <Place at={{ x: 667, y: 486, s: 0.8 }} tall={{ x: 178, y: 540, s: 0.5 }} box={[-30, -130, 120, 140]}><Smoke /></Place>
          <Place at={{ x: 412, y: 438, s: 0.86 }} tall={{ x: 161, y: 511, s: 0.54 }} box={[-30, -50, 60, 56]} className="h-owl" overlay={<button type="button" className="w-touch" aria-label="Knock on the owl’s hollow" onClick={knock} style={area(-38, -66, 76, 80)} />}>
            <g className="h-perch" data-knocked={knocks || undefined}><Owl /></g>
          </Place>
          <Place at={{ x: -372, y: 520, s: 0.74 }} tall={{ x: -132, y: 570, s: 0.44 }} box={[-36, -40, 72, 48]} className="w-not-night"><Bird /></Place>

          <Place at={{ x: -372, y: 712, s: 0.92 }} tall={{ x: -132, y: 676, s: 0.5 }} box={[-90, -190, 180, 190]} overlay={<button type="button" className="w-touch" aria-label="Read the noticeboard: things hidden in the clearing" onClick={list} style={area(-86, -178, 172, 110)} />}>{null}</Place>
          <Place at={{ x: 214, y: 742, s: 0.92 }} tall={{ x: 44, y: 716, s: 0.52 }} box={[-70, -200, 140, 200]} overlay={<button type="button" className="w-touch h-loose" aria-label="Pull out the crooked book" onClick={() => find("book")} style={area(-40, -104, 44, 48)} />}>
            <g className="h-crooked" data-out={found.includes("book") || undefined}><path d="M-26-98L-13-101L-4-66L-17-62Z" fill={v("scarf")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" /><path d="M-22-90L-11-93M-15-70L-6-73" stroke={v("gold")} strokeWidth="2" /></g>
          </Place>
          <Place at={{ x: 592, y: 742, s: 1.16 }} tall={{ x: 134, y: 700, s: 0.72 }} box={[-20, -60, 40, 60]} overlay={<button type="button" className="w-touch" aria-label="Read the note on the cottage door" onClick={() => find("note")} style={area(-20, -56, 40, 56)} />}>
            <g transform="rotate(-5 -3 -34)"><path d="M-10-44H4V-27H-10Z" fill={v("page")} stroke={v("line")} strokeWidth="1.5" /><path d="M-7-39H1M-7-35H0M-7-31H-1" stroke={v("line")} strokeWidth=".9" /></g>
          </Place>
          <Place at={{ x: 806, y: 742, s: 0.92 }} tall={{ x: 188, y: 762, s: 0.42 }} box={[-60, -90, 120, 90]} overlay={<button type="button" className="w-touch" aria-label="Try the round door behind the cottage" onClick={() => find("passage")} style={area(-44, -80, 88, 84)} />}>{null}</Place>
          <Place at={{ x: -590, y: 796, s: 0.84 }} tall={{ x: -178, y: 690, s: 0.42 }} box={[-30, -34, 60, 48]} overlay={<button type="button" className="w-touch" aria-label="Fish out the bottle in the stream" onClick={() => find("bottle")} style={area(-34, -36, 68, 52)} />}>
            <path className="w-ripple" d="M-26 8Q0 13 26 8" />
            <g className="h-bob"><g transform="rotate(-24)"><path d="M-17-9H8C12-9 13-5 18-5H23V4H18C13 4 12 8 8 8H-17C-22 8-22-9-17-9Z" fill="#bfe6d8" fillOpacity=".86" stroke={v("line")} strokeWidth="2.6" strokeLinejoin="round" /><path d="M23-4H28V3H23Z" fill={v("wood")} stroke={v("line")} strokeWidth="2" /><path d="M-13-4C-8-7 0-6 5-4V4C0 2-8 2-13 4Z" fill={v("page")} stroke={v("line")} strokeWidth="1.6" /></g></g>
          </Place>

          <Stand at={[-86, 700, 0.8]} tall={[-46, 690, 0.5]} className="h-small"><Creature kind="rabbit" className="h-first" home={[-0.9, 0]} roam={[1.5, 0.2]} /></Stand>
          <Stand at={[470, 772, 0.86]} tall={[66, 738, 0.46]} className="h-small"><Creature kind="rabbit" className="h-second" home={[0.9, -0.1]} roam={[-0.9, 0.3]} /></Stand>
          <Stand at={[310, 706, 1]} tall={[104, 676, 0.62]} className="h-small"><Haunt who="sprig" /></Stand>

          <Stand at={late || time === "dawn" ? [292, 834, 0.92] : [384, 806, 0.86]} tall={late || time === "dawn" ? [82, 828, 0.54] : [88, 806, 0.5]}><Inhabitant who="storyteller" flip /></Stand>
          <Stand at={[20, 806, 1]} tall={[4, 806, 0.72]} className="h-hearth"><Campfire /></Stand>
          {/* Drawn to the fire in the evening, and asleep beside it by night. */}
          {late && <Stand at={[-96, 858, 0.62]} tall={[-46, 846, 0.34]} className="h-small"><Creature kind="hedgehog" className="fireside" home={[0.5, 0]} roam={[-0.9, 0]} /></Stand>}
          <Stand at={[486, 872, 1]} tall={[-122, 756, 0.42]} className="h-small h-kit">
            <Creature kind="fox" who="visitor" home={[0.5, 0]} roam={[-0.5, 0]} />
            <button type="button" className="w-touch" aria-label="Ask the fox about its scroll" onClick={() => find("scroll")} style={area(-90, -96, 190, 104)} />
          </Stand>
          <Stand at={[-276, 876, 0.92]} tall={[-84, 838, 0.5]} className="c-caped"><Quillion greeting="Ah, another listener! Pull up a log. Shall I tell you what he writes about?" late="Shh. The fire is telling it. Shall I whisper what he writes about?" /></Stand>

          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: time === "night" ? 26 : 14 }, (_, i) => <i key={i} style={{ left: `${4 + ((i * 41) % 92)}%`, top: `${50 + ((i * 29) % 44)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
          {late && (
            <Place at={{ x: 116, y: 500 }} tall={{ x: -6, y: 560, s: 0.98 }} box={[-120, -50, 240, 100]} className="h-stars" overlay={STARS.map(([x, y], i) => <button key={x} type="button" className="w-touch" data-lit={lit.includes(i) || undefined} aria-label={`Firefly ${i + 1} of ${STARS.length}, holding still`} onClick={() => light(i)} style={area(x - 22, y - 22, 44, 44)} />)}>
              {lit.length === STARS.length && <path className="h-lines" d={`M${STARS.map((star) => star.join(" ")).join("L")}`} />}
              {STARS.map(([x, y], i) => <circle key={x} className="h-star" data-lit={lit.includes(i) || undefined} cx={x} cy={y} r="4.5" style={{ animationDelay: `${i * -0.7}s` }} />)}
            </Place>
          )}
        </div>
        {onScreen && <Slip />}

        <div className="w-title">
          <p className="w-hail">Param Patel’s Blog</p>
          <h1 id="haven-heading">The Storyteller’s Haven</h1>
          <p className="w-intro">Some thoughts are too interesting to keep to yourself. Here, I leave a few of mine.</p>
          <a className="w-explore" href="#stories">Explore the Stories <span aria-hidden="true">→</span></a>
        </div>

        <div className="w-dial">
          <div role="group" aria-label="Time of day in the forest">
            {WORLD_TIMES.map((name) => (
              <button key={name} type="button" aria-pressed={time === name} aria-label={name[0].toUpperCase() + name.slice(1)} title={name[0].toUpperCase() + name.slice(1)} onClick={() => turnTo(name)}>
                <svg viewBox="-16 -16 32 32" fill="none" stroke="#2a1d18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TIME_ICONS[name]}</svg>
              </button>
            ))}
          </div>
          <button type="button" className="w-word" onClick={() => setCalm(!calm)}>{calm ? "Play" : "Pause"}<span className="sr-only"> ambient movement</span></button>
        </div>
      </div>
    </section>
  );
}
