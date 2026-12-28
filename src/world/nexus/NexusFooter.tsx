"use client";

import { useEffect, useState } from "react";
import { lamp, Stand } from "../castle/Stand";
import { Bird } from "../characters/animals";
import { worldColourCss } from "../colours";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import { Farewell, Signpost } from "../journey/Farewell";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import Haunt from "../kingdom/Haunt";
import { Pool } from "./props";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "./nexus.css";

const QUOTES = ["Keep asking.", "Every answer is a better question.", "The lights stay on for whoever comes next."];

/** The Observatory Exit: the AI Lab's own setting for the site footer. Places are measured as in Grove.tsx, from `away` in scripts/world/nexus.js. */
export default function NexusFooter() {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill(), alive = onScreen && !still;
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!alive) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 10000);
    return () => window.clearInterval(timer);
  }, [alive]);
  return (
    <footer ref={ref} className="world j-footer x-leaving" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero x-exit">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="x-away" aria-hidden="true" />
          <Place at={{ x: 150, y: 712, s: 0.64 }} tall={{ x: 40, y: 706, s: 0.36 }} box={[-330, -92, 660, 184]} className="x-far"><Pool /></Place>
          <Stand at={[190, 700, 0.6]} tall={[50, 700, 0.42]} className="x-spirit"><Haunt who="undine" /></Stand>
          <Place at={{ x: -250, y: 700, s: 0.7 }} box={[-36, -40, 72, 48]} className="w-not-night x-bird"><Bird /></Place>
          {lamp("post", [-392, 796, 1], [-132, 768, 0.6], 0.2)}
          {lamp("post", [352, 836, 1.05], [152, 798, 0.6], 0.7)}
          <Stand at={[-508, 834, 0.92]} tall={[-108, 846, 0.62]}><Inhabitant who="stargazer" /></Stand>
          <Stand at={[-262, 852, 0.8]} tall={[-4, 862, 0.52]}><Creature kind="robot" className="lantern" home={[-0.7, 0]} roam={[1, 0]} /></Stand>
          <Stand at={[-34, 776, 0.62]} tall={[-40, 760, 0.4]}><Creature kind="frog" roam={[0.7, 0]} /></Stand>
          <Stand at={[354, 768, 0.54]} tall={[126, 744, 0.36]}><Creature kind="frog" className="second" roam={[-0.6, 0]} /></Stand>
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ left: `${5 + ((i * 41) % 90)}%`, top: `${52 + ((i * 29) % 40)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>
        <Signpost />
      </div>
      <Farewell quote={QUOTES[turn % QUOTES.length]} />
    </footer>
  );
}
