"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CONCEPTS } from "@/content/workshop";
import { useLivingSystemStore } from "@/lib/store";
import { lamp, Stand } from "../castle/Stand";
import { Bird, Owl } from "../characters/animals";
import Place from "../environment/Place";
import { TIME_ICONS } from "../environment/props";
import Creature from "../journey/Creature";
import Inhabitant from "../journey/Inhabitant";
import Haunt from "../kingdom/Haunt";
import { useOnScreen, useStill } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import Quillion from "../quillion/Quillion";
import { useWorldStore } from "../store";
import { turnTo } from "../turn";
import { useLab } from "./lab";
import { FRAME, HUBS, ORDER } from "./network";
import { Desk, Dock, Mind, Pool } from "./props";
import { useWater } from "./useWater";
import "../world.css";
import "../kingdom/kingdom.css";

const Slip = dynamic(() => import("./Slip"), { ssr: false });
const Depths = dynamic(() => import("./Depths"), { ssr: false });
const GLOW = { dawn: 0.55, day: 0.45, dusk: 0.8, night: 1 } as const;
const NIGHTLY = "Hm? I was not asleep. Shall we explore something intelligent?";
const touchArea = (x: number, y: number, w: number, h: number) => ({ "--ax": x, "--ay": y, "--aw": w, "--ah": h }) as CSSProperties;

/** Whether to fetch the 3D scene: movement is wanted, the browser can draw it, and the page has had a moment to settle. */
function useDepths(still: boolean) {
  const [able, setAble] = useState(false);
  const [tall, setTall] = useState(false);
  useEffect(() => {
    const shape = matchMedia("(max-aspect-ratio: 1/1)"), look = () => setTall(shape.matches);
    look();
    shape.addEventListener("change", look);
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const timer = window.setTimeout(() => {
      const trial = saving ? null : document.createElement("canvas").getContext("webgl2");
      setAble(Boolean(trial));
      trial?.getExtension("WEBGL_lose_context")?.loseContext();
    }, 900);
    return () => { shape.removeEventListener("change", look); window.clearTimeout(timer); };
  }, []);
  return { deep: able && !still, tall };
}

/** If the 3D scene fails for any reason, the drawing under it simply stays. */
class Fallible extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** The Nexus: where the AI Lab page begins. Places are in units of 1/900 of the scene height, from the middle (scripts/world/nexus.js). */
export default function Grove() {
  const [stage, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const { pool, drops, touch, press } = useWater();
  const { deep, tall } = useDepths(still);
  const [arrived, setArrived] = useState(false);
  const buttons = useRef<(HTMLElement | null)[]>([]);
  const { concept, touch: choose, find, diagnose, notebook } = useLab();
  const [woken, setWoken] = useState(false);
  const shown = deep && arrived;
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const { calm, setCalm } = useWorldStore();
  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);

  return (
    <section id="nexus" className="w-clearing x-grove" aria-labelledby="nexus-heading" onPointerMove={still ? undefined : touch} onPointerDown={touch}>
      <div className="w-hero">
        <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="x-scene" aria-hidden="true" />
          <Place at={{ x: 648, y: 536, s: 0.62 }} tall={{ x: 150, y: 578, s: 0.36 }} box={[-30, -50, 60, 56]}><Owl /></Place>
          <div ref={pool} data-deep={shown || undefined}><Place at={{ x: 0, y: 742 }} tall={{ x: 0, y: 742, s: 0.535 }} box={[-330, -92, 660, 184]} overlay={<button type="button" className="w-touch x-water" aria-label="Touch the water" onClick={(event) => { if (!event.detail) press(0, 0); }} style={touchArea(-250, -62, 500, 124)} />}><Pool /></Place></div>
          {deep && (
            <Place key={String(tall)} at={{ x: 0, y: 742 }} tall={{ x: 0, y: 742, s: 0.535 }} box={[...FRAME[tall ? "tall" : "wide"]]} overlay={
              <div className="x-depths"><Fallible onFail={() => setArrived(false)}><Depths tall={tall} glow={GLOW[time]} chosen={concept ? ORDER.indexOf(concept) : -1} drops={drops} buttons={buttons} onReady={() => setArrived(true)} /></Fallible></div>
            }>{null}</Place>
          )}
          <Place at={{ x: 0, y: 690, s: 1.14 }} tall={{ x: 0, y: 566, s: 0.7 }} box={[-240, -220, 480, 240]} className={shown ? "x-mind x-deep" : "x-mind"} overlay={CONCEPTS.map(({ id, name }, i) => (
            <button key={id} ref={(node) => { buttons.current[i] = node; }} type="button" className="x-hub" data-lit={concept === id || undefined} aria-label={`${name}: what is this?`} onClick={() => choose(id)} style={{ "--hx": HUBS[id][0], "--hy": HUBS[id][1] } as CSSProperties}><span aria-hidden="true">{name}</span></button>
          ))}><Mind /></Place>
          <Place at={{ x: 377, y: 372 }} tall={{ x: 152, y: 446, s: 0.6 }} box={[-30, -30, 60, 60]} className="x-beacon" overlay={time === "night" && <button type="button" className="w-touch" aria-label="The blinking observatory" onClick={() => find("signal")} style={touchArea(-46, -46, 92, 92)} />}><circle className="x-blink" r="22" fill="#ffe9a8" opacity=".5" /><circle className="x-blink" r="9" fill="#fffbe6" /></Place>
          <Place at={{ x: -238, y: 634, s: 0.72 }} box={[-36, -40, 72, 48]} className="w-not-night x-bird"><Bird /></Place>
          <Stand at={[60, 742, 1]} tall={[34, 742, 0.56]} className="x-spirit"><Haunt who="undine" /></Stand>
          <Stand at={[-300, 640, 0.8]} tall={[-110, 640, 0.6]} className="x-spirit"><Haunt who="droplet" /></Stand>
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 20 }, (_, i) => <i key={i} style={{ left: `${4 + ((i * 41) % 92)}%`, top: `${54 + ((i * 29) % 40)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>

          {lamp("candle", [-352, 716, 0.46], [-86, 690, 0.26], 0.4)}
          {lamp("candle", [388, 716, 0.46], [78, 690, 0.26], 0.9)}

          <Stand at={[-452, 806, 0.84]} tall={[-120, 812, 0.5]}><Inhabitant who="experimenter" /></Stand>
          <Place at={{ x: -448, y: 824, s: 0.84 }} tall={{ x: -118, y: 822, s: 0.46 }} box={[-180, -226, 360, 240]} className="x-desk" overlay={<button type="button" className="w-touch" aria-label="Read the Researcher’s notebook" onClick={notebook} style={touchArea(12, -122, 86, 44)} />}><Desk /></Place>
          <Place at={{ x: -314, y: 872, s: 0.8 }} tall={{ x: -55, y: 839, s: 0.48 }} box={[-70, -150, 140, 170]} className="x-dock"><Dock /></Place>
          <Stand at={[-262, 870, 0.8]} tall={[-24, 838, 0.48]} className={woken ? "x-front x-woken" : "x-front"}><Creature kind="robot" home={[-0.5, 0]} roam={[0.6, 0]} /><button type="button" className="w-touch" aria-label="Tap the small robot" onClick={() => { diagnose(time === "night" || time === "dusk"); setWoken(true); window.setTimeout(() => setWoken(false), 4000); }} style={touchArea(-105, -128, 150, 130)} /></Stand>
          <Stand at={[196, 832, 0.72]} tall={[18, 800, 0.44]}><Creature kind="frog" roam={[0.9, 0.1]} /></Stand>
          <Stand at={[338, 866, 0.92]} tall={[78, 838, 0.54]} className="c-caped"><Quillion flip greeting="Ah, welcome to the Nexus! Shall we explore something intelligent?" late={NIGHTLY} /></Stand>
        </div>
        {onScreen && <Slip />}

        <div className="w-title">
          <p className="w-hail">Param Patel’s AI Lab</p>
          <h1 id="nexus-heading">The Nexus</h1>
          <p className="w-intro">Where curiosity meets computation, experiments become possibilities.</p>
          <p className="x-plain">My own workshop: what I tried, what happened, and what I have not tested yet.</p>
          <a className="w-explore" href="#laboratory">Explore the Laboratory <span aria-hidden="true">→</span></a>
        </div>

        <div className="w-dial">
          <div role="group" aria-label="Time of day in the Nexus">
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
