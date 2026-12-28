"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Bird, Owl } from "../characters/animals";
import Grass from "../environment/Grass";
import Place from "../environment/Place";
import { TIME_ICONS } from "../environment/props";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill, WorkshopCat } from "../journey/scenery";
import { WORLD_TIMES } from "../palette";
import { useWorldStore } from "../store";
import Quillion from "../quillion/Quillion";
import { turnTo } from "../turn";
import { Target } from "./archery/pieces";
import TrialSign from "./archery/TrialSign";
import { Drift, Fire, Flock, Hands, Helper, Pennant, Works } from "./props";
import { lamp, Smoke, Stand } from "./Stand";
import "../world.css";
import "../kingdom/kingdom.css";

/** The archery game, fetched only when somebody takes up the challenge. */
const Trial = dynamic(() => import("./archery/Trial"), { ssr: false });

/** The workshop court: where the Projects page begins. Places are in units of 1/900 of the scene height, from the middle (scripts/world/inventors.js). */
export default function Courtyard() {
  const [stage, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const { calm, setCalm } = useWorldStore();
  const [trying, setTrying] = useState(false);
  const sign = useRef<HTMLButtonElement>(null);
  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);

  return (
    <section className="w-clearing c-yard" aria-labelledby="castle-heading">
      <div className="w-hero">
        <div ref={stage} className="world w-stage" data-still={still || undefined} data-paused={!onScreen || trying || undefined}>
          <div className="c-scene" aria-hidden="true" />
          <div className="w-clouds" aria-hidden="true"><i /><i /><i /></div>
          <div className="w-star" aria-hidden="true" />

          <Place at={{ x: -468, y: 113, s: 0.76 }} tall={{ x: -154, y: 352, s: 0.42 }} box={[0, -6, 54, 36]}><Pennant colour="scarf" /></Place>
          <Place at={{ x: 571, y: 46, s: 0.8 }} tall={{ x: 179, y: 268, s: 0.46 }} box={[0, -6, 54, 36]}><Pennant colour="gold" /></Place>
          <Place at={{ x: -468, y: 338, s: 0.74 }} tall={{ x: -154, y: 472, s: 0.4 }} box={[-50, -50, 100, 100]}><Hands /></Place>
          <Place at={{ x: -468, y: 459, s: 0.74 }} tall={{ x: -154, y: 537, s: 0.4 }} box={[-44, -44, 88, 88]} className="c-works"><Works /></Place>
          <Place at={{ x: 668, y: 196 }} tall={{ x: 232, y: 390, s: 0.6 }} box={[-10, -10, 20, 20]}><Smoke /></Place>
          <Place at={{ x: 698, y: 480, s: 0.8 }} tall={{ x: 260, y: 534, s: 0.5 }} box={[-10, -10, 20, 20]}><Smoke /></Place>
          <Place at={{ x: 697, y: 772, s: 0.94 }} tall={{ x: 260, y: 721, s: 0.6 }} box={[-40, -46, 80, 50]}><Fire /></Place>
          <Place at={{ x: -566, y: 436, s: 0.9 }} tall={{ x: -196, y: 536, s: 0.5 }} box={[-36, -40, 72, 48]} className="w-not-night"><Bird /></Place>
          <Place at={{ x: -399, y: 388, s: 0.8 }} tall={{ x: -106, y: 458, s: 0.5 }} box={[-30, -50, 60, 56]} className="w-night-only"><Owl /></Place>
          <Flock />

          {lamp("post", [214, 716, 0.86], [24, 684, 0.44], 0.2)}
          {lamp("post", [-96, 736, 0.92], [-62, 706, 0.48], 0.9)}
          {lamp("crystal", [172, 742, 0.62], [58, 716, 0.36], 1.6)}
          {/* The archery corner: Wren by the gate, and the target across the path. */}
          <Place at={{ x: -34, y: 716, s: 0.4 }} tall={{ x: -80, y: 674, s: 0.24 }} box={[-52, -224, 110, 230]}><g transform="translate(0 -142) scale(-1 1)"><Target /></g></Place>
          <Stand at={[78, 728, 0.44]} tall={[-8, 684, 0.26]}><Inhabitant who="archer" flip /></Stand>
          <Stand at={[284, 764, 0.58]} tall={[42, 712, 0.33]}><Inhabitant who="sentry" /></Stand>
          <Stand at={[498, 826, 0.66]} tall={[176, 760, 0.38]}><Inhabitant who="smith" /></Stand>

          <Place at={{ x: -322, y: 560 }} tall={{ x: -92, y: 628, s: 0.5 }} box={[-44, -34, 88, 68]}><Drift kind={2} /></Place>
          <Place at={{ x: -196, y: 612, s: 0.86 }} tall={{ x: -34, y: 648, s: 0.42 }} box={[-44, -34, 88, 68]}><Drift kind={0} /></Place>
          <Place at={{ x: -98, y: 566, s: 0.7 }} box={[-44, -34, 88, 68]}><Drift kind={1} /></Place>
          <Stand at={[-396, 842, 0.92]} tall={[-160, 782, 0.52]}><Inhabitant who="inventor" /></Stand>
          <Place at={{ x: -222, y: 858 }} tall={{ x: -86, y: 800, s: 0.5 }} box={[-190, -214, 380, 240]} className="c-table"><g /></Place>
          <Place at={{ x: 12, y: 850, s: 0.94 }} tall={{ x: 26, y: 806, s: 0.54 }} box={[-46, -140, 92, 148]}><Helper /></Place>
          <Stand at={[144, 854, 0.95]} tall={[84, 818, 0.55]} className="c-caped"><Quillion /></Stand>
          <Stand at={[372, 862, 0.92]} tall={[146, 792, 0.46]} className="c-cat"><WorkshopCat /></Stand>

          <Grass time={time} running={onScreen && !still && !trying} />
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ left: `${4 + ((i * 29) % 92)}%`, top: `${60 + ((i * 13) % 30)}%`, animationDelay: `${-((i * 1.7) % 9)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>

        <div className="w-title">
          <p className="w-hail">Projects by Param Patel</p>
          <h1 id="castle-heading">The Inventor’s Kingdom</h1>
          <p className="w-intro">Every idea begins as a question. Every project is another attempt to build an answer.</p>
          <a className="w-explore" href="#inventions">Explore the Inventions <span aria-hidden="true">→</span></a>
          <TrialSign ref={sign} onClick={() => setTrying(true)} />
        </div>

        <div className="w-dial">
          <div role="group" aria-label="Time of day in the castle">
            {WORLD_TIMES.map((name) => (
              <button key={name} type="button" aria-pressed={time === name} aria-label={name[0].toUpperCase() + name.slice(1)} title={name[0].toUpperCase() + name.slice(1)} onClick={() => turnTo(name)}>
                <svg viewBox="-16 -16 32 32" fill="none" stroke="#2a1d18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{TIME_ICONS[name]}</svg>
              </button>
            ))}
          </div>
          <button type="button" className="w-word" onClick={() => setCalm(!calm)}>{calm ? "Play" : "Pause"}<span className="sr-only"> ambient movement</span></button>
        </div>
      </div>
      {trying && <Trial onClose={() => { setTrying(false); sign.current?.focus({ preventScroll: true }); }} />}
    </section>
  );
}
