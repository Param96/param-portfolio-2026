"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { v } from "../colours";
import { useStill } from "../journey/scenery";
import { sound } from "../sound/engine";
import { useOutpost } from "./finds";
import { LAMPROOM, SHINE } from "./lamproom";

const Lamp = dynamic(() => import("./Lamp"), { ssr: false });

/** If the 3D lamp fails for any reason, the drawn one under it simply stays. */
class Fallible extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Whether to fetch the 3D lamp: movement is wanted, the browser can draw it, and the page has had a moment to settle. */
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

/** The lamp at the top of the signal tower. Light it, and the light goes out across the hills. Sits inside a Stand, with 0, 0 at the lamp. */
export default function Beacon() {
  const still = useStill(), live = useCan(still), time = useLivingSystemStore((state) => state.timeOfDayTheme), { flared, flare } = useOutpost();
  const [arrived, setArrived] = useState(false);
  const [left, top, width, height] = LAMPROOM;
  return (
    <div className="o-lamp" data-live={(live && arrived) || undefined} style={{ "--bx": left, "--by": top, "--bw": width, "--bh": height, "--shine": SHINE[time] } as CSSProperties}>
      <svg className="o-drawn" viewBox={LAMPROOM.join(" ")} aria-hidden="true">
        <defs><linearGradient id="o-ray"><stop stopColor="#ffdf96" stopOpacity=".8" /><stop offset="1" stopColor="#ffdf96" stopOpacity="0" /></linearGradient><radialGradient id="o-halo"><stop stopColor="#fff3c4" stopOpacity=".9" /><stop offset="1" stopColor="#ffb54a" stopOpacity="0" /></radialGradient></defs>
        <g key={flared} className="o-rays" data-flare={flared > 0 || undefined}><path d="M4-4L600-62V62L4 4Z" fill="url(#o-ray)" /><path d="M4-4L600-62V62L4 4Z" fill="url(#o-ray)" transform="scale(-1 1)" /><circle r="120" fill="url(#o-halo)" /></g>
        <path d="M-17-23H17V23H-17Z" fill="#ffdf96" stroke={v("line")} strokeWidth="2.4" /><path d="M-6-23V23M6-23V23" stroke={v("line")} strokeWidth="1.6" /><path d="M-20-23L-6-35H6L20-23ZM-20 23H20L23 32H-23Z" fill={v("gold")} stroke={v("line")} strokeWidth="2.4" strokeLinejoin="round" />
      </svg>
      {live && <div className="o-turning"><Fallible onFail={() => setArrived(false)}><Lamp shine={SHINE[time]} onReady={() => setArrived(true)} /></Fallible></div>}
      {/* The posts and rail this side of the lamp, over the light. */}
      <svg viewBox={LAMPROOM.join(" ")} aria-hidden="true">
        <path d="M-37-38V60M37-38V60" stroke={v("line")} strokeWidth="9" /><path d="M-37-38V60M37-38V60" stroke={v("woodDark")} strokeWidth="5.4" />
        <path d="M-64 34H64" stroke={v("line")} strokeWidth="4.8" /><path d="M-64 34H64" stroke={v("wood")} strokeWidth="2.4" /><path d={Array.from({ length: 9 }, (_, i) => `M${-60 + i * 15} 34V58`).join("")} stroke={v("line")} strokeWidth="2.6" />
      </svg>
      <button type="button" className="w-touch" aria-label="Light the signal tower" onClick={() => { flare(); sound.touch("latch"); }} style={{ "--ax": -66, "--ay": -118, "--aw": 132, "--ah": 190 } as CSSProperties} />
    </div>
  );
}
