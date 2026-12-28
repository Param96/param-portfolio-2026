"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { lamp, Smoke, Stand } from "../castle/Stand";
import { worldColourCss } from "../colours";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "./plain.css";

/** The road over the moor, for addresses that lead nowhere and pages that break. Places are measured as in signal/HillFooter.tsx, from `homeward` in scripts/world/signal.js. */
export default function LostPath({ title, saying, children }: { title: string; saying: string; children: ReactNode }) {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill();
  return (
    <section ref={ref} className="world j-journey y-lost" aria-labelledby="lost-heading" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="y-moor" aria-hidden="true" />
          <Place at={{ x: -323, y: 507, s: 0.6 }} tall={{ x: -30, y: 562, s: 0.36 }} box={[-30, -130, 120, 140]}><Smoke /></Place>
          {lamp("post", [-300, 742, 0.72], [-160, 720, 0.42], 0.2)}
          <Stand at={[60, 846, 0.95]} tall={[10, 850, 0.62]}><Inhabitant who="messenger" saying={saying} /></Stand>
          <Stand at={[330, 868, 0.8]} tall={[130, 878, 0.5]}><Creature kind="rabbit" home={[-0.4, 0]} roam={[1, 0]} /></Stand>
          <div className="w-fireflies" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${5 + ((i * 41) % 90)}%`, top: `${56 + ((i * 29) % 36)}%`, animationDelay: `${-((i * 1.3) % 7)}s`, animationDuration: `${6 + (i % 5)}s` }} />)}</div>
        </div>
        <div className="y-notice">
          <h1 id="lost-heading">{title}</h1>
          {children}
        </div>
      </div>
    </section>
  );
}

export const WayHome = () => <Link className="j-button" href="/">Return to the clearing</Link>;
