"use client";

import { useEffect, useRef, useState } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { LINES } from "../home/lines";
import { sound } from "../sound/engine";
import type { DeskInput } from "../stage/desk";
import StageView, { pointerOver } from "../stage/StageView";
import { useWorldStore } from "../store";
import { Painted, useStill } from "./scenery";

const loadDesk = () => import("../stage/desk").then(({ createDesk }) => createDesk);

/** The Researcher's desk: a field book to read and a lantern to light. */
export default function FieldDesk() {
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const discover = useWorldStore((state) => state.discover);
  const still = useStill();
  const [live, setLive] = useState(false);
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(-1);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [remark, setRemark] = useState<string | null>(null);
  const spots = useRef<HTMLDivElement>(null);
  const input = useRef<DeskInput>({ time: "day", lamp: false, open: false, pointer: null });
  // Lit by itself after dark, until the visitor decides otherwise.
  const dark = time === "dusk" || time === "night", lamp = choice ?? dark;

  useEffect(() => { Object.assign(input.current, { time, lamp, open }); }, [time, lamp, open]);

  const read = () => {
    if (!open) setPage((n) => n + 1);
    setOpen(!open);
    setRemark(null);
    discover("fieldbook");
    sound.touch("page");
  };
  const light = () => {
    setChoice(!lamp);
    setRemark(LINES.lantern(time)[lamp ? 1 : 0]);
    discover("lantern");
    sound.touch("latch");
  };
  const notes = LINES.fieldbook(time);

  return (
    <div className="j-bureau">
      <div className="j-desk-top" data-live={live || undefined} onPointerMove={(event) => { input.current.pointer = pointerOver(event); }} onPointerLeave={() => { input.current.pointer = null; }}>
        <Painted name="desk" />
        <StageView load={loadDesk} input={input} revision={`${time}${lamp}${open}`} still={still} markers={spots} onLive={setLive} />
        <div ref={spots} className="j-spots">
          <div data-spot="book"><button type="button" aria-expanded={open} aria-controls="field-page" aria-label={`Field book: ${open ? "Close it" : "Read it"}`} onClick={read}><span>{open ? "Close it" : "Read it"}</span></button></div>
          <div data-spot="lantern"><button type="button" aria-pressed={lamp} aria-label={`Lantern: ${lamp ? "Put it out" : "Light it"}`} onClick={light}><span>{lamp ? "Put it out" : "Light it"}</span></button></div>
        </div>
      </div>
      <div id="field-page" className="j-field-page" aria-live="polite">
        <p className="j-hand">{open ? "from the field book" : "the Researcher's desk"}</p>
        <p key={`${page}${open}${remark}`} className={open ? "j-hand j-entry" : "j-entry"}>{remark ?? (open ? notes[page % notes.length] : "The book is private, so naturally it has been left open to anyone. The lantern works.")}</p>
      </div>
    </div>
  );
}
