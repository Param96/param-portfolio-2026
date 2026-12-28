"use client";

import { PARTINGS } from "@/content/signal";
import { Download } from "lucide-react";
import { lamp, Smoke, Stand } from "../castle/Stand";
import { worldColourCss } from "../colours";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import { Farewell, Signpost } from "../journey/Farewell";
import { useOnScreen, useStill } from "../journey/scenery";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "../castle/leaving.css";
import "./signal.css";

/** Until our paths cross again: the Contact page's own setting for the site footer. Places are measured as in Outpost.tsx, from `homeward` in scripts/world/signal.js. */
export default function HillFooter() {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill();
  return (
    <footer ref={ref} className="world j-footer o-leaving" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero o-road">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="o-homeward" aria-hidden="true" />
          {/* The lamp goes round, a long way off. */}
          <Place at={{ x: -506, y: 448, s: 0.5 }} tall={{ x: -124, y: 507.5, s: 0.34 }} box={[-340, -130, 680, 260]} className="o-faraway"><defs><linearGradient id="o-far-ray"><stop stopColor="#ffdf96" stopOpacity=".8" /><stop offset="1" stopColor="#ffdf96" stopOpacity="0" /></linearGradient></defs><g className="o-rays"><path d="M4-4L330-40V40L4 4Z" fill="url(#o-far-ray)" /><path d="M4-4L330-40V40L4 4Z" fill="url(#o-far-ray)" transform="scale(-1 1)" /></g></Place>
          <Place at={{ x: -323, y: 507, s: 0.6 }} tall={{ x: -30, y: 562, s: 0.36 }} box={[-30, -130, 120, 140]}><Smoke /></Place>
          <Stand at={[-90, 838, 0.86]} tall={[-120, 836, 0.5]}><Creature kind="fox" className="homeward" home={[-0.5, 0]} roam={[1.3, 0]} /></Stand>
          <Stand at={[330, 868, 0.8]} tall={[30, 872, 0.46]}><Creature kind="rabbit" className="homeward" home={[-0.4, 0]} roam={[1, 0]} /></Stand>
          <Stand at={[-420, 800, 0.7]} tall={[-60, 760, 0.4]}><Creature kind="hedgehog" className="homeward" home={[-0.6, 0]} roam={[1.2, 0.1]} /></Stand>
          {lamp("post", [-300, 742, 0.72], [-160, 720, 0.42], 0.2)}
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ left: `${5 + ((i * 41) % 90)}%`, top: `${56 + ((i * 29) % 36)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>
        <Signpost />
      </div>
      <p className="o-resume"><a className="j-button" href="/resume.pdf" download="Param_Patel_Resume.pdf">Download my résumé<Download aria-hidden="true" /></a></p>
      <Farewell quote={PARTINGS.contact} />
      <p className="o-rights" suppressHydrationWarning>© {new Date().getFullYear()} Param Patel</p>
    </footer>
  );
}
