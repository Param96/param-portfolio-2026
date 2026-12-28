"use client";

import dynamic from "next/dynamic";
import { useEffect, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Smoke, Stand } from "../castle/Stand";
import { Bird, Owl } from "../characters/animals";
import { v } from "../colours";
import Place from "../environment/Place";
import { Postbox, TIME_ICONS } from "../environment/props";
import Creature from "../journey/Creature";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import Haunt from "../kingdom/Haunt";
import { WORLD_TIMES } from "../palette";
import Quillion from "../quillion/Quillion";
import { useWorldStore } from "../store";
import { turnTo } from "../turn";
import Beacon from "./Beacon";
import { useOutpost, type Find } from "./finds";
import "../world.css";
import "../kingdom/kingdom.css";

const Slip = dynamic(() => import("./Slip"), { ssr: false });
const area = (x: number, y: number, w: number, h: number) => ({ "--ax": x, "--ay": y, "--aw": w, "--ah": h }) as CSSProperties;
const line = { stroke: v("line"), strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** The towers on the next hills, which answer the lamp one after another. */
const ANSWERS = [[[-452, 482], [-150, 497]], [[120, 465], [30, 486]], [[262, 482], null]] as const;

/** The Signal: where the Contact page begins. Places are in units of 1/900 of the scene height, from the middle (scripts/world/signal.js). */
export default function Outpost() {
  const [stage, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const { calm, setCalm } = useWorldStore();
  const { find, list, flared, found } = useOutpost();
  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);
  const look = (what: Find, label: string, x: number, y: number, w: number, h: number, className = "") => <button type="button" className={`w-touch ${className}`} aria-label={label} onClick={() => find(what)} style={area(x, y, w, h)} />;

  return (
    <section id="outpost" className="w-clearing o-outpost" aria-labelledby="signal-heading">
      <div className="w-hero">
        <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="o-scene" aria-hidden="true" />
          <div className="o-mist w-not-night" aria-hidden="true" />
          {/* The early post: three pigeons, the first with a letter. */}
          <div className="o-flight w-not-night" aria-hidden="true">{[0, 1, 2].map((i) => <svg key={i} viewBox="-22 -16 46 34"><path className="o-wing" d="M-2 0C-8-12-16-13-22-9C-14-7-10-2-2 3C6-2 10-7 18-9C12-13 4-12-2 0Z" fill={v("page")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" /><path d="M-13 0C-6-4 6-4 13-1L18-3L15 2C8 7-6 7-13 0Z" fill={v("page")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" />{i === 0 && <path d="M8 6H22V15H8ZM8 6L15 11L22 6" fill={v("page")} stroke={v("line")} strokeWidth="1.5" strokeLinejoin="round" />}</svg>)}</div>
          {flared > 0 && ANSWERS.map(([at, tall], i) => <Place key={`${flared} ${i}`} at={{ x: at[0], y: at[1] }} tall={tall ? { x: tall[0], y: tall[1], s: 0.7 } : undefined} box={[-60, -60, 120, 120]} className="o-answer"><g style={{ animationDelay: `${1.3 + i * 0.7}s` }}><circle r="46" fill="url(#o-far)" /><circle r="5" fill="#fff6d2" /></g></Place>)}
          <svg className="o-defs" aria-hidden="true"><defs><radialGradient id="o-far"><stop stopColor="#fff0b8" /><stop offset=".3" stopColor="#ffc45a" stopOpacity=".6" /><stop offset="1" stopColor="#ffb54a" stopOpacity="0" /></radialGradient></defs></svg>

          <Place at={{ x: 702, y: 526, s: 0.7 }} tall={{ x: 209, y: 572, s: 0.4 }} box={[-30, -130, 120, 140]}><Smoke /></Place>
          <Stand at={[470, 285, 1.04]} tall={[116, 414.5, 0.66]} className="o-top"><Beacon /></Stand>
          <Place at={{ x: 470, y: 672, s: 1.04 }} tall={{ x: 116, y: 660, s: 0.66 }} box={[-70, -80, 140, 90]} overlay={look("mark", "Look closely at the mark carved by the tower door", 22, -52, 34, 34)}>
            <g className="o-mark" data-found={found.includes("mark") || undefined}><path d="M36-46H48V-30H36ZM42-30V-22M38-22H46M42-52V-58M32-50L28-54M52-50L56-54M31-38H26M53-38H58" {...line} strokeWidth="2.2" fill="none" /></g>
          </Place>

          <Place at={{ x: -588, y: 448, s: 0.86 }} tall={{ x: -152, y: 528, s: 0.5 }} box={[-30, -50, 60, 56]} className="o-owl" overlay={look("owl", "Ask the owl about its note", -26, -48, 52, 60)}><Owl /><path d="M-9 3H9V13H-9ZM-9 3L0 9L9 3" fill={v("page")} {...line} strokeWidth="1.8" /></Place>
          <Place at={{ x: -640, y: 408, s: 0.7 }} tall={{ x: -186, y: 508, s: 0.42 }} box={[-36, -40, 72, 48]} className="w-not-night"><Bird /></Place>

          <Place at={{ x: -476, y: 742 }} tall={{ x: -142, y: 704, s: 0.6 }} box={[-60, -260, 120, 260]} className="o-booth" overlay={look("telephone", "Pick up the telephone in the booth", -50, -232, 100, 236)}>
            <rect className="o-lit" x="-34" y="-172" width="68" height="156" fill="#ffd98a" /><ellipse className="o-lit" cx="0" cy="-94" rx="112" ry="130" fill="url(#o-far)" />
            <g className="o-ring"><path d="M-22-140Q-28-132-22-124M22-140Q28-132 22-124" fill="none" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" /></g>
          </Place>
          <Place at={{ x: -300, y: 716, s: 0.84 }} tall={{ x: -52, y: 678, s: 0.46 }} box={[-120, -220, 240, 220]} overlay={<>
            <button type="button" className="w-touch" aria-label="Read the noticeboard: things hidden on the hill" onClick={list} style={area(-90, -190, 164, 130)} />
            {look("letter", "Pull out the letter behind the noticeboard", 76, -154, 44, 62, "o-tucked")}
          </>}>
            <g className="o-corner" data-out={found.includes("letter") || undefined}><path d="M88-146L112-140L106-108L88-112Z" fill={v("page")} {...line} strokeWidth="2.4" /><path d="M88-128L97-124L111-138" fill="none" {...line} strokeWidth="1.8" /><circle cx="98" cy="-122" r="4" fill={v("scarf")} {...line} strokeWidth="1.4" /></g>
          </Place>
          <Place at={{ x: -140, y: 742, s: 0.62 }} tall={{ x: -78, y: 746, s: 0.36 }} box={[-50, -180, 100, 190]} overlay={look("envelope", "Look in the postbox", -46, -178, 92, 184)}>
            <g className="o-rattle"><path className="o-odd" d="M-12-128L14-132L17-114L-9-110ZM-12-128L4-119L14-132" fill={v("page")} {...line} strokeWidth="2.2" /><Postbox /></g>
          </Place>

          <Place at={{ x: 206, y: 822, s: 0.98 }} tall={{ x: 66, y: 800, s: 0.58 }} box={[-120, -170, 240, 190]} overlay={<>
            <a className="w-touch" href="#message" aria-label="Sit down at the writing desk and write a message" style={area(-96, -140, 192, 144)} />
            {time === "night" && look("moonlit", "Read the letter in the grass by moonlight", 88, -14, 50, 40)}
          </>}>
            <path d="M40-92H54L52-108H42Z" fill={v("uniformDark")} {...line} strokeWidth="2.4" /><g className="o-quill"><path d="M47-106C52-124 62-140 78-150C80-132 68-116 50-104Z" fill={v("page")} {...line} strokeWidth="2.2" /><path d="M47-104L72-142" {...line} strokeWidth="1.6" /></g>
            <path className="w-lit o-glow" d="M112-3L134 4L130 18L106 12Z" fill="#dfeaff" />
          </Place>
          <Place at={{ x: 540, y: 768 }} tall={{ x: 176, y: 740, s: 0.56 }} box={[-90, -130, 180, 150]} className="o-crystal" overlay={look("crystal", "Touch the glowing crystal", -46, -100, 92, 110)}><ellipse className="o-lit" cx="0" cy="-42" rx="84" ry="84" fill="url(#o-cold)" /><g className="o-hum" data-found={found.includes("crystal") || undefined}>{[34, 50, 66].map((r) => <circle key={r} cy="-44" r={r} fill="none" stroke="#c9fbf8" strokeWidth="1.6" />)}</g><defs><radialGradient id="o-cold"><stop stopColor="#c9fffb" stopOpacity=".8" /><stop offset="1" stopColor="#7fe3e0" stopOpacity="0" /></radialGradient></defs></Place>

          <Stand at={[-560, 770, 0.8]} tall={[-190, 760, 0.42]} className="o-small"><Creature kind="rabbit" className="o-first" home={[-0.9, 0]} roam={[1.3, 0.2]} /></Stand>
          <Stand at={[600, 690, 1]} tall={[160, 692, 0.56]} className="o-small"><Haunt who="prism" /></Stand>
          <Stand at={[384, 700, 0.8]} tall={[62, 682, 0.46]}><Inhabitant who="signaller" /></Stand>
          <Stand at={[34, 800, 0.92]} tall={[-20, 796, 0.5]}><Inhabitant who="courier" /></Stand>
          <Stand at={[452, 872, 0.92]} tall={[126, 868, 0.46]} className="o-small"><Creature kind="fox" who="footpad" home={[0.7, -0.2]} roam={[-0.8, 0]} /></Stand>
          <Stand at={[-262, 876, 0.92]} tall={[-104, 856, 0.5]} className="c-caped"><Quillion greeting="A traveller with something to say! Shall I tell you about him before you write?" late="The post sleeps, but the desk never closes. What would you like to know?" /></Stand>

          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: time === "night" ? 24 : 14 }, (_, i) => <i key={i} style={{ left: `${4 + ((i * 41) % 92)}%`, top: `${58 + ((i * 29) % 38)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
          <div className="o-seeds w-not-night" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ top: `${48 + ((i * 17) % 40)}%`, animationDelay: `${-i * 3.4}s`, animationDuration: `${19 + (i % 3) * 5}s` }} />)}</div>
        </div>
        {onScreen && <Slip />}

        <div className="w-title">
          <p className="w-hail">Contact Param Patel</p>
          <h1 id="signal-heading">The Signal</h1>
          <p className="w-intro">Every great connection begins with a message. Whether you have an idea, an opportunity or simply want to say hello, the signal is open.</p>
          <p className="o-ways">
            <a className="w-explore" href="#message">Send a Message <span aria-hidden="true">→</span></a>
            <a className="w-explore o-second" href="#elsewhere">Find Me Elsewhere</a>
          </p>
        </div>

        <div className="w-dial">
          <div role="group" aria-label="Time of day on the hill">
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
