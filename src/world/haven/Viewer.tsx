"use client";

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Photo } from "@/content/travels";

const CLOSE = 2.4, MOST = 5;
interface Look { zoom: number; x: number; y: number }
const WHOLE: Look = { zoom: 1, x: 0, y: 0 };

/** Photographs one at a time, over the whole screen: arrows, swipes, a closer look, and Escape to leave. */
export default function Viewer({ photos, start, onClose }: { photos: readonly Photo[]; start: number; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), held = useRef(new Map<number, { x: number; y: number }>()), from = useRef<{ x: number; y: number; look: Look; gap: number; moved: boolean } | null>(null);
  const [at, setAt] = useState(start), [look, setLook] = useState(WHOLE), [drag, setDrag] = useState<number | null>(null);
  const photo = photos[at], near = look.zoom > 1;
  useEffect(() => { const dialog = box.current!; if (!dialog.open) dialog.showModal(); document.documentElement.style.overflow = "hidden"; return () => { document.documentElement.style.overflow = ""; }; }, []);
  const go = (to: number) => { if (to < 0 || to >= photos.length) return; setAt(to); setLook(WHOLE); };
  /** Keeps the photograph from being pushed off the screen. */
  const kept = ({ zoom, x, y }: Look): Look => { const { width = 1, height = 1 } = stage.current?.getBoundingClientRect() ?? {}, most = (side: number) => (side * (zoom - 1)) / 2, limit = (value: number, side: number) => Math.min(most(side), Math.max(-most(side), value)); return zoom <= 1.02 ? WHOLE : { zoom, x: limit(x, width), y: limit(y, height) }; };
  const closer = (point?: { clientX: number; clientY: number }) => {
    if (near) { setLook(WHOLE); return; }
    const { left = 0, top = 0, width = 0, height = 0 } = stage.current?.getBoundingClientRect() ?? {};
    setLook(kept({ zoom: CLOSE, x: point ? (left + width / 2 - point.clientX) * (CLOSE - 1) : 0, y: point ? (top + height / 2 - point.clientY) * (CLOSE - 1) : 0 }));
  };
  const gap = () => { const [a, b] = [...held.current.values()]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
  const down = (event: PointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture(event.pointerId); held.current.set(event.pointerId, { x: event.clientX, y: event.clientY }); from.current = { x: event.clientX, y: event.clientY, look, gap: gap(), moved: (from.current?.moved ?? false) && held.current.size > 1 }; };
  const move = (event: PointerEvent) => {
    const began = from.current;
    if (!began || !held.current.has(event.pointerId)) return;
    held.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const dx = event.clientX - began.x, dy = event.clientY - began.y;
    if (Math.hypot(dx, dy) > 8) began.moved = true;
    if (held.current.size > 1 && began.gap) { began.moved = true; setDrag(null); setLook(kept({ ...began.look, zoom: Math.min(MOST, Math.max(1, (began.look.zoom * gap()) / began.gap)) })); }
    else if (near) setLook(kept({ ...look, x: began.look.x + dx, y: began.look.y + dy }));
    else setDrag(Math.abs(dx) > Math.abs(dy) ? dx : 0);
  };
  const up = (event: PointerEvent) => {
    held.current.delete(event.pointerId);
    if (held.current.size) { const [rest] = held.current.values(); from.current = { ...rest, look, gap: 0, moved: true }; return; }
    if (!near && drag !== null && Math.abs(drag) > 56) go(at + (drag < 0 ? 1 : -1));
    setDrag(null); from.current = null;
  };
  const keys = (event: KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: photos.length - 1 }[event.key];
    if (to !== undefined) { event.preventDefault(); go(to); } else if (event.key === "+" || event.key === "=") { if (!near) closer(); } else if (event.key === "-") setLook(WHOLE);
  };
  return (
    <dialog ref={box} className="a-viewer" aria-label="Photographs" onClose={onClose} onKeyDown={keys}>
      <div className="a-bar">
        <p aria-live="polite"><span className="sr-only">Photograph </span>{at + 1} of {photos.length}</p>
        <button type="button" onClick={() => closer()} aria-pressed={near} aria-label="Look closer">{near ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}</button>
        <button type="button" onClick={onClose} aria-label="Close the photographs"><X aria-hidden="true" /></button>
      </div>
      <div ref={stage} className="a-stage" data-near={near || undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={closer}>
        <div className="a-track" data-held={drag !== null || undefined} style={{ "--at": at, "--drag": `${drag ?? 0}px` } as CSSProperties}>
          {photos.map(({ src, alt, width = 1600, height = 1067 }, i) => (
            <div key={`${src}-${i}`} className="a-slide" aria-hidden={i !== at}>
              {/* Only this one and its neighbours are fetched. */}
              {Math.abs(i - at) <= 1 && <Image src={src} alt={i === at ? alt : ""} width={width} height={height} sizes="100vw" quality={85} loading="eager" draggable={false} style={i === at ? { transform: `translate(${look.x}px, ${look.y}px) scale(${look.zoom})` } : undefined} />}
            </div>
          ))}
        </div>
      </div>
      <div className="a-words">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="The photograph before"><ChevronLeft aria-hidden="true" /></button>
        <p>{photo.caption}{photo.place && <small>{photo.place}</small>}</p>
        <button type="button" onClick={() => go(at + 1)} disabled={at === photos.length - 1} aria-label="The next photograph"><ChevronRight aria-hidden="true" /></button>
      </div>
    </dialog>
  );
}
