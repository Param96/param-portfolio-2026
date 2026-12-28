"use client";

import { Download } from "lucide-react";
import { PARTINGS } from "@/content/signal";
import { Fire } from "../castle/props";
import { lamp, Smoke, Stand } from "../castle/Stand";
import { Owl } from "../characters/animals";
import { worldColourCss } from "../colours";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import { Farewell, Signpost } from "../journey/Farewell";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "../castle/leaving.css";
import "./haven.css";

/** The path out of the forest: the Blog's own setting for the site footer. Places are measured as in Clearing.tsx, from `parting` in scripts/world/woods.js. */
export default function ForestExit() {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill();
  return (
    <footer ref={ref} className="world j-footer h-leaving" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero h-exit">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="h-parting" aria-hidden="true" />
          <Place at={{ x: -496, y: 494, s: 0.6 }} tall={{ x: -104, y: 552, s: 0.34 }} box={[-30, -130, 120, 140]}><Smoke /></Place>
          <Place at={{ x: -300, y: 812, s: 1.9 }} tall={{ x: -92, y: 812, s: 1.26 }} box={[-40, -46, 80, 50]}><Fire /></Place>
          <Stand at={[-478, 836, 0.86]} tall={[-140, 846, 0.5]}><Inhabitant who="parting" /></Stand>
          <Stand at={[-190, 858, 0.86]} tall={[-20, 858, 0.5]}><Creature kind="fox" className="leaving" home={[-0.5, 0]} roam={[1.4, 0]} /></Stand>
          <Stand at={[96, 846, 0.8]} tall={[80, 838, 0.46]}><Creature kind="rabbit" className="leaving" home={[-0.4, 0]} roam={[1, 0.1]} /></Stand>
          <Place at={{ x: 330, y: 566, s: 0.8 }} box={[-30, -50, 60, 56]} className="h-owl"><Owl /></Place>
          {lamp("post", [-60, 790, 0.9], [-34, 770, 0.5], 0.2)}
          {lamp("post", [330, 806, 1], [78, 800, 0.6], 0.6)}
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${5 + ((i * 41) % 90)}%`, top: `${52 + ((i * 29) % 40)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>
        <Signpost />
      </div>
      <p className="h-resume"><a className="j-button" href="/resume.pdf" download="Param_Patel_Resume.pdf">Download my résumé<Download aria-hidden="true" /></a></p>
      <Farewell quote={PARTINGS.blog} />
    </footer>
  );
}
