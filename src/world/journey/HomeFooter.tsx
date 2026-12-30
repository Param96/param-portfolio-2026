"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { worldColourCss } from "../colours";
import Grass from "../environment/Grass";
import { Bench } from "../environment/props";
import Haunt from "../kingdom/Haunt";
import Creature, { Burrow } from "./Creature";
import { Farewell, Signpost } from "./Farewell";
import Inhabitant from "./Inhabitant";
import { Near, useNear } from "./near";
import NestLamp from "./NestLamp";
import { Painted, SmallLife, Track, useOnScreen, useStill } from "./scenery";
import "../world.css";
import "./journey.css";

const QUOTES = ["Building systems that feel slightly impossible.", "Agentic loops and quiet interfaces.", "Engineering the next paradigm."];

/** The back of the bench, the tree, and the signpost, in the lamp's own units. */
const BENCH_PERCHES = [[-118, -84], [-300, -262], [-160, -86]] as const;

/** The end of the path: the site footer, in the homepage's own world. Pages without a footer of their own share it, and offer the résumé there. */
export default function HomeFooter({ resume = false }: { resume?: boolean }) {
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const [ref, onScreen] = useOnScreen<HTMLElement>();
  const near = useNear(ref);
  const still = useStill();
  const alive = onScreen && !still;
  const [turn, setTurn] = useState(0);

  useEffect(() => {
    if (!alive) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 5000);
    return () => window.clearInterval(timer);
  }, [alive]);

  return (
    <footer ref={ref} className="world j-footer" data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Track d="M50 0C50 16 44 22 44 38S50 56 49 66" className="j-track-end" />
      <Near value={near}>
      <SmallLife seed={17} petals={8} />
      <div className="j-footer-scene">
        <div className="j-keep">
          <Painted name="keep" />
          <Haunt who="lodger" />
        </div>
        <div className="j-rest">
          <Painted name="blossom" />
                    <svg className="j-bench" viewBox="-90 -80 180 86" aria-hidden="true"><Bench /></svg>
          <NestLamp seed="bench" perches={BENCH_PERCHES} ground={[-190, 2]} />
          <Inhabitant who="scholar" saying={turn % 4 === 0 && time !== "night" ? "Just resting a while." : undefined} />
          <Burrow className="j-warren" /><Creature kind="rabbit" home={[-0.7, 0]} roam={[1, 0]} />
        </div>
        <Signpost />
      </div>
      </Near>
      {resume && <p className="j-take"><a className="j-button" href="/resume.pdf" download="Param_Patel_Resume.pdf">Download my résumé<Download aria-hidden="true" /></a></p>}
      <Farewell quote={QUOTES[Math.floor(turn / 2) % QUOTES.length]} />
      <Grass time={time} running={alive} />
    </footer>
  );
}
