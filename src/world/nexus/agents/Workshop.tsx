"use client";

import { useOnScreen, useStill } from "../../journey/scenery";
import Handover from "./Handover";
import Pipeline from "./Pipeline";

/** Two workflows to look inside: one that answers visitors, and one that is still a rule. */
export default function Workshop() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(), still = useStill();
  return <div ref={ref} className="a-room" data-paused={!onScreen || undefined} data-still={still || undefined}><Pipeline /><Handover /></div>;
}
