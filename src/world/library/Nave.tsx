"use client";

import { useEffect } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { lamp, Stand } from "../castle/Stand";
import { Owl } from "../characters/animals";
import Place from "../environment/Place";
import { TIME_ICONS } from "../environment/props";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import Quillion from "../quillion/Quillion";
import { useWorldStore } from "../store";
import { turnTo } from "../turn";
import { Leaf, Orrery } from "./props";
import "../world.css";
import "../kingdom/kingdom.css";

/** The nave of the library: where the Research page begins. Places are in units of 1/900 of the scene height, from the middle (scripts/world/library.js). */
export default function Nave() {
  const [stage, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const { calm, setCalm } = useWorldStore();
  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);

  return (
    <section id="hall" className="w-clearing l-nave" aria-labelledby="library-heading">
      <div className="w-hero">
        <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="l-scene" aria-hidden="true" />
          <div className="l-dust" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${28 + ((i * 17) % 46)}%`, top: `${34 + ((i * 23) % 56)}%`, animationDelay: `${-((i * 1.9) % 9)}s`, animationDuration: `${7 + (i % 5)}s` }} />)}</div>

          <Place at={{ x: 246, y: 482, s: 0.66 }} tall={{ x: 104, y: 509, s: 0.46 }} box={[-30, -50, 60, 56]}><Owl /></Place>
          <Place at={{ x: -330, y: 420, s: 0.74 }} tall={{ x: -166, y: 520, s: 0.42 }} box={[-40, -48, 80, 96]}><Leaf kind={0} /></Place>
          <Place at={{ x: 330, y: 396, s: 0.7 }} tall={{ x: 168, y: 560, s: 0.4 }} box={[-40, -48, 80, 96]}><Leaf kind={1} /></Place>
          <Place at={{ x: -156, y: 600, s: 0.6 }} box={[-40, -48, 80, 96]}><Leaf kind={2} /></Place>
          <Place at={{ x: 172, y: 640, s: 0.66 }} box={[-40, -48, 80, 96]}><Leaf kind={3} /></Place>

          {lamp("candle", [-118, 700, 0.5], [-58, 706, 0.3], 0.3)}
          {lamp("candle", [118, 700, 0.5], [34, 690, 0.26], 0.7)}
          {lamp("candle", [-468, 744, 0.62], [-104, 706, 0.3], 1.2)}

          <Stand at={[-338, 776, 0.74]} tall={[84, 712, 0.38]}><Inhabitant who="librarian" /></Stand>
          <Place at={{ x: 0, y: 806 }} tall={{ x: -18, y: 760, s: 0.52 }} box={[-110, -226, 220, 250]} className="l-orrery"><Orrery /></Place>
          <Stand at={[-206, 872, 0.9]} tall={[-112, 806, 0.52]}><Inhabitant who="seeker" /></Stand>
          <Stand at={[242, 862, 0.95]} tall={[64, 808, 0.55]} className="c-caped"><Quillion flip greeting="Greetings, seeker of knowledge! Have a question hidden within these chronicles?" /></Stand>
        </div>

        <div className="w-title">
          <p className="w-hail">Research by Param Patel</p>
          <h1 id="library-heading">The Ancient Library</h1>
          <p className="w-intro">Every discovery begins with a question. Every meaningful answer begins with the courage to investigate.</p>
          <a className="w-explore" href="#index">Explore the Research <span aria-hidden="true">→</span></a>
        </div>

        <div className="w-dial">
          <div role="group" aria-label="Time of day in the library">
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
