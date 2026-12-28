"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Owl } from "../characters/animals";
import { v, worldColourCss } from "../colours";
import Grass from "../environment/Grass";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import { Farewell, Signpost } from "../journey/Farewell";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill, WorkshopCat } from "../journey/scenery";
import { Flock, Hands, Works } from "./props";
import { lamp, Smoke, Stand } from "./Stand";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "./castle.css";
import "./leaving.css";

const QUOTES = ["Building evolving systems.", "Experimental engineering at scale.", "Rapid iteration over perfection."];
const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The board over the way out. */
const Board = () => (
  <g className="c-board">
    <path d="M-104 0V46M104 0V46" {...line} strokeWidth="4" strokeDasharray="7 6" fill="none" />
    <path d="M-150 46L-62 42L48 46L149 41L154 74L148 118L40 114L-70 119L-152 114L-147 82Z" fill={v("wood")} {...line} strokeWidth="3.4" /><path d="M-138 62C-60 56 60 68 140 58M-140 103C-50 98 50 108 138 101" fill="none" stroke={v("line")} strokeWidth="1.6" opacity=".4" />
    <g fill="#fff3da" stroke="#2a1d18" strokeWidth="4" paintOrder="stroke" textAnchor="middle" style={{ font: "600 21px var(--font-fraunces), Georgia, serif" }}><text y="78">The Inventor’s Workshop</text><text y="101" style={{ font: "500 16px var(--font-fraunces), Georgia, serif" }}>Building something new</text></g>
  </g>
);

/** The way out of the castle: the Projects page's own setting for the site footer. Places are measured as in Courtyard.tsx, from `leave` in scripts/world/inventors.js. */
export default function CastleFooter() {
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill();
  const alive = onScreen && !still;
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!alive) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 5000);
    return () => window.clearInterval(timer);
  }, [alive]);

  return (
    <footer ref={ref} className="world j-footer c-leaving" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero c-exit">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="c-view" aria-hidden="true" />
          <div className="c-open-sky"><Flock /></div>
          <Place at={{ x: 0, y: 74 }} tall={{ x: 0, y: 104, s: 0.96 }} box={[-160, 0, 320, 124]}><Board /></Place>
          <Place at={{ x: -484, y: 390, s: 0.64 }} tall={{ x: -184, y: 462, s: 0.44 }} box={[-50, -50, 100, 100]}><Hands /></Place>
          <Place at={{ x: -484, y: 495, s: 0.64 }} tall={{ x: -184, y: 534, s: 0.44 }} box={[-44, -44, 88, 88]} className="c-works"><Works /></Place>
          <Place at={{ x: -424, y: 434, s: 0.8 }} tall={{ x: -144, y: 492, s: 0.52 }} box={[-30, -50, 60, 56]} className="c-owl" overlay={alive && turn % 4 === 1 && <span className="w-speech" style={{ "--lift": 62 } as CSSProperties} aria-hidden="true">One tap at a time.</span>}><Owl /></Place>
          <Place at={{ x: 474, y: 345, s: 0.8 }} tall={{ x: 242, y: 468, s: 0.5 }} box={[-10, -10, 20, 20]}><Smoke /></Place>

          <Stand at={[-196, 722, 0.66]} tall={[-108, 706, 0.38]}><Creature kind="deer" home={[-0.8, 0]} roam={[0.6, 0]} /></Stand>
          <Stand at={[-456, 800, 0.66]} tall={[-206, 744, 0.4]}><Creature kind="squirrel" home={[-2, 0]} roam={[1.4, 0]} /></Stand>
          <Stand at={[320, 858, 0.8]} tall={[96, 836, 0.5]}><Creature kind="rabbit" home={[1.4, 0]} roam={[-1, 0]} /></Stand>
          {lamp("post", [-108, 742, 0.86], [-54, 712, 0.5], 0.2)}
          {lamp("post", [128, 730, 0.8], [66, 706, 0.46], 0.7)}
          {lamp("post", [232, 826, 1.05], [116, 806, 0.62], 1.2)}
          <Stand at={[398, 784, 0.74]} tall={[168, 744, 0.46]}><WorkshopCat /></Stand>
          <Stand at={[-590, 846, 0.82]} tall={[-196, 846, 0.46]}><Inhabitant who="sleeper" /></Stand>
          <Stand at={[-340, 868, 0.98]} tall={[-110, 848, 0.62]}><Inhabitant who="porter" /></Stand>
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ left: `${8 + ((i * 29) % 84)}%`, top: `${62 + ((i * 13) % 28)}%`, animationDelay: `${-((i * 1.7) % 9)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>
        <Signpost />
      </div>
      <Farewell quote={QUOTES[Math.floor(turn / 2) % QUOTES.length]} />
      <Grass time={time} running={alive} />
    </footer>
  );
}
