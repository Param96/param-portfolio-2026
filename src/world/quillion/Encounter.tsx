"use client";

import { X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { useQuillion } from "./store";
import { INVITATION, LATE } from "./words";
import "./quillion.css";

/** How long somebody has to be near before he speaks up. */
const NOTICE_MS = 900;
/** The room an invitation needs above his head. */
const ROOM = 150;

/** Unasked, he does not talk over the way in: true when an invitation here would cover the scene's main link. */
function crowded(him: DOMRect) {
  const link = document.querySelector(".w-title a")?.getBoundingClientRect();
  const centre = him.x + him.width / 2;
  return !!link && link.bottom > him.top - ROOM && link.top < him.top && link.right > centre - 160 && link.left < centre + 160;
}

interface Props {
  /** The class that lays the button over the drawing: `j-hello` or `w-touch`. */
  className: string;
  style?: CSSProperties;
  /** His first line here, then anything else he likes to say when spoken to again. */
  lines?: readonly [string, ...string[]];
  /** Said about something nearby, instead of the invitation, while it lasts. */
  saying?: string;
  /** His first line when woken at night. */
  late?: string;
  /** Wakes him if need be and makes him greet. */
  onGreet: () => void;
  /** Lets him go back to what he was doing. */
  onRest: () => void;
  onHover?: () => void;
}

/**
 * Meeting Sir Quillion, the same on every page: come near and he greets you once with an invitation, speak to him and
 * he invites you again, and only "Ask Sir Quillion" opens the chat (Chat.tsx, mounted once in PublicLayoutWrapper).
 * To put him on a new page use <Quillion />, which includes this.
 */
export default function Encounter({ className, style, lines = [INVITATION], saying, late: drowsy = LATE, onGreet, onRest, onHover }: Props) {
  const spot = useId();
  const button = useRef<HTMLButtonElement>(null);
  const invited = useQuillion(({ inviting }) => inviting === spot);
  const talking = useQuillion(({ talking }) => talking === spot);
  const { approach, call, dismiss, leave, talk } = useQuillion.getState();
  const [line, setLine] = useState(0);
  const [aloud, setAloud] = useState("");
  const [late, setLate] = useState(false);
  const engaged = invited || talking;
  const act = useRef({ onGreet, onRest });
  useEffect(() => { act.current = { onGreet, onRest }; });

  useEffect(() => {
    if (!engaged) return;
    act.current.onGreet();
    return () => act.current.onRest();
  }, [engaged]);

  useEffect(() => {
    const node = button.current;
    if (!node) return;
    let timer = 0;
    const watcher = new IntersectionObserver(([{ intersectionRatio }]) => {
      window.clearTimeout(timer);
      if (intersectionRatio >= 0.9) timer = window.setTimeout(() => {
        if (crowded(node.getBoundingClientRect())) return;
        setLate(useLivingSystemStore.getState().timeOfDayTheme === "night");
        approach(spot);
      }, NOTICE_MS);
      else if (intersectionRatio === 0) leave(spot);
    }, { threshold: [0, 0.9], rootMargin: `-${ROOM}px 0px 0px` });
    watcher.observe(node);
    return () => { window.clearTimeout(timer); watcher.disconnect(); leave(spot); };
  }, [spot, approach, leave]);

  // He can stand near the edge of a phone; his bubble may not hang over it. The point stays over his head.
  useLayoutEffect(() => {
    if (!invited && !saying) return;
    const fit = () => {
      const node = button.current, bubble = node?.parentElement?.querySelector<HTMLElement>(".q-bubble");
      if (!node || !bubble) return;
      const box = node.getBoundingClientRect(), centre = box.x + box.width / 2, half = bubble.offsetWidth / 2 + 10, width = document.documentElement.clientWidth;
      const shift = centre < half ? half - centre : Math.min(0, width - half - centre);
      bubble.style.setProperty("--shift", `${Math.round(Math.max(36 - half, Math.min(half - 36, shift)))}px`);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [invited, saying, line, late]);

  const words = late && line === 0 ? drowsy : lines[line % lines.length];
  const speak = () => {
    // Asked again while the invitation is up, he has something else to say.
    const now = invited ? line + 1 : line;
    const night = useLivingSystemStore.getState().timeOfDayTheme === "night";
    if (!call(spot)) return;
    setLine(now);
    setLate(night);
    setAloud(night && now === 0 ? drowsy : lines[now % lines.length]);
    if (invited) onGreet();
    // Spoken to at the top of the screen, his answer would be out of sight.
    requestAnimationFrame(() => {
      const top = button.current?.parentElement?.querySelector(".q-bubble")?.getBoundingClientRect().top ?? 0;
      if (top < 0) window.scrollBy({ top: top - 12, behavior: "smooth" });
    });
  };
  const turnAway = () => { button.current?.focus({ preventScroll: true }); dismiss(); };

  return (
    <>
      <button ref={button} type="button" className={className} style={style} data-quillion={spot} aria-label="Speak to Sir Quillion" aria-expanded={invited} onClick={speak} onPointerEnter={(event) => { if (event.pointerType === "mouse" && !engaged) onHover?.(); }} />
      {saying ? <span key={saying} className="q-bubble" aria-hidden="true" style={style}>{saying}</span> : invited && (
        <div className="q-bubble q-invitation" role="group" aria-label="Sir Quillion’s invitation" style={style} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); turnAway(); } }}>
          <p>{words}</p>
          <button type="button" className="q-ask" onClick={() => talk(spot)}>Ask Sir Quillion</button>
          <button type="button" className="q-dismiss" aria-label="Dismiss Sir Quillion’s invitation" onClick={turnAway}><X aria-hidden="true" /></button>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{invited ? aloud : ""}</span>
    </>
  );
}
