"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useLivingSystemStore } from "@/lib/store";
import type { ArtefactInput } from "../stage/artefacts";
import StageView, { pointerOver } from "../stage/StageView";
import { useStill } from "./scenery";
import Sketch from "./sketches";

/** What each model shows. The idea, never the software. */
export const SHOWS: Record<string, string> = {
  synphi: "a magnifying glass going over a picture, a reel of film and a sound wave",
  himdrishti: "an iceberg under glass with a ship going round it",
  "ai-verify-agent": "a balance weighing a record against the page it came from",
  jarvis: "a small brass assistant that listens",
};

/** A project's model on its blueprint. Drag it, or use the arrow keys, to look round it. The chalk sketch stays if it cannot be drawn. */
export default function Artefact({ slug, title }: { slug: string; title: string }) {
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const still = useStill();
  const [live, setLive] = useState(false);
  const [turn, setTurn] = useState(0);
  const [held, setHeld] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const input = useRef<ArtefactInput>({ time: "day", pointer: null, turn: 0, held: false });
  const load = useCallback(() => import("../stage/artefacts").then(({ createArtefact }) => () => createArtefact(slug)), [slug]);

  useEffect(() => { Object.assign(input.current, { time, turn, held }); }, [time, turn, held]);

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -0.45, ArrowRight: 0.45 }[event.key];
    if (!step) return;
    event.preventDefault();
    setTurn((angle) => angle + step);
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    input.current.pointer = pointerOver(event);
    const from = drag.current, by = from ? event.clientX - from.x : 0;
    if (!from || (Math.abs(by) < 4 && !from.moved)) return;
    drag.current = { x: event.clientX, moved: true };
    setHeld(true);
    setTurn((angle) => angle + by * 0.012);
  };
  const release = () => { setHeld(false); window.setTimeout(() => { drag.current = null; }); };

  return (
    <div className="j-model" data-live={live || undefined}>
      <Sketch slug={slug} />
      <StageView load={load} input={input} revision={`${time}${turn}`} still={still} onLive={setLive} />
      {live && (
        <button
          type="button"
          aria-label={`Model for ${title}: ${SHOWS[slug]}. Drag it, or use the left and right arrow keys, to turn it.`}
          onKeyDown={onKeyDown}
          onPointerDown={(event) => { drag.current = { x: event.clientX, moved: false }; event.currentTarget.setPointerCapture(event.pointerId); }}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={() => { input.current.pointer = null; }}
          onClick={() => { if (!drag.current?.moved) setTurn((angle) => angle + Math.PI * 2); }}
        />
      )}
    </div>
  );
}
