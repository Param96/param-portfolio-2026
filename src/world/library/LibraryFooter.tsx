"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Fire } from "../castle/props";
import { lamp, Stand } from "../castle/Stand";
import { worldColourCss } from "../colours";
import Place from "../environment/Place";
import Creature from "../journey/Creature";
import { Farewell, Signpost } from "../journey/Farewell";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill, WorkshopCat } from "../journey/scenery";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "./library.css";

const QUOTES = ["Curiosity is the engine of progress.", "Reflecting on the architecture of thought.", "The best systems feel organic."];

/** The fireside room on the way out of the library: the Research page's own setting for the site footer. Places are measured as in Nave.tsx, from `hearth` in scripts/world/library.js. */
export default function LibraryFooter() {
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const still = useStill();
  const alive = onScreen && !still;
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!alive) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 10000);
    return () => window.clearInterval(timer);
  }, [alive]);

  return (
    <footer ref={ref} className="world j-footer l-leaving" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero l-fireside">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="l-parlour" aria-hidden="true" />
          <Place at={{ x: 0, y: 690, s: 1.9 }} tall={{ x: 0, y: 696, s: 1.4 }} box={[-40, -46, 80, 50]}><Fire /></Place>
          {lamp("candle", [96, 392, 0.8], [70, 483, 0.6], 0.3)}
          <Stand at={[-128, 806, 1]} tall={[-84, 800, 0.72]}><WorkshopCat /></Stand>
          <Stand at={[178, 790, 0.86]} tall={[104, 800, 0.72]}><Inhabitant who="librarian" flip /></Stand>
          <Stand at={[-330, 872, 0.9]} tall={[-120, 872, 0.66]}><Creature kind="tortoise" home={[0.4, 0]} roam={[2.6, 0]} /></Stand>
        </div>
        <section className="l-card" aria-labelledby="card-heading">
          <h2 id="card-heading">Borrow a page</h2>
          <p>Download my résumé, with my education, experience and projects.</p>
          <a className="j-button" href="/resume.pdf" download="Param_Patel_Resume.pdf">Download the résumé<Download aria-hidden="true" /></a>
          <p className="j-hand">Due back: never.</p>
        </section>
        <Signpost />
      </div>
      <Farewell quote={QUOTES[turn % QUOTES.length]} />
    </footer>
  );
}
