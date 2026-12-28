"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { Fire } from "../castle/props";
import { useStill } from "../journey/scenery";
import { sound } from "../sound/engine";
import { HEARTH, HEAT } from "./hearth";

const Embers = dynamic(() => import("./Embers"), { ssr: false });

/** If the 3D fire fails for any reason, the drawn one under it simply stays. */
class Fallible extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Whether to fetch the 3D fire: movement is wanted, the browser can draw it, and the page has had a moment to settle. */
function useCan(still: boolean) {
  const [able, setAble] = useState(false);
  useEffect(() => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const timer = window.setTimeout(() => {
      const trial = saving ? null : document.createElement("canvas").getContext("webgl2");
      setAble(Boolean(trial));
      trial?.getExtension("WEBGL_lose_context")?.loseContext();
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);
  return able && !still;
}

/** The fire in the middle of the clearing. Stir it, and the sparks go up. Sits inside a Stand. */
export default function Campfire() {
  const still = useStill(), live = useCan(still), time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const [arrived, setArrived] = useState(false);
  const stirred = useRef(0), [left, top, width, height] = HEARTH;
  return (
    <div className="h-fire" data-live={(live && arrived) || undefined} style={{ "--bx": left, "--by": top, "--bw": width, "--bh": height } as React.CSSProperties}>
      <svg viewBox={HEARTH.join(" ")} aria-hidden="true"><g transform="translate(0 6) scale(2.1)"><Fire /></g></svg>
      {live && <div className="h-embers"><Fallible onFail={() => setArrived(false)}><Embers heat={HEAT[time]} stirred={stirred} onReady={() => setArrived(true)} /></Fallible></div>}
      <button type="button" className="w-touch" aria-label="Stir the campfire" onClick={() => { stirred.current = performance.now(); sound.touch("latch"); }} style={{ "--ax": -60, "--ay": -96, "--aw": 120, "--ah": 120 } as React.CSSProperties} />
    </div>
  );
}
