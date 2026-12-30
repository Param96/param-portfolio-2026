"use client";

import { turnTo } from "../turn";
import { Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useLivingSystemStore } from "@/lib/store";
import { whenFree } from "@/lib/when-free";
import { WORLD_TIMES } from "../palette";
import { PERSPECTIVES, useWorldStore, type Perspective } from "../store";
import { sound } from "./engine";
import CastleBox, { Mechanism } from "./CastleBox";
import Chime, { BellFrame } from "./Chime";
import Locket, { Keepsake } from "./Locket";
import LibraryBox, { ScholarBox } from "./LibraryBox";
import SynthesisBox, { SynthesisOrb } from "./SynthesisBox";
import Credits from "./Credits";
import { PLAYLISTS, TRACKS, type Realm } from "./recordings";
import { seats, SOUNDSCAPES, type Soundscape } from "./soundscapes";
import { seatIn, useSound } from "./store";
import "./player.css";

const PACES = [["lively", "Lively"], ["gentle", "Gentle"], ["still", "Still"]] as const;

/** The music box: sound, light and movement in one small panel. The castle, the library, the laboratory, the forest and the hill have boxes of their own, on the same engine. `quiet` pages have no music of their own: they keep the last place's, lower. */
export default function Player({ realm, quiet = false }: { realm: Realm; quiet?: boolean }) {
  const [openIn, setOpenIn] = useState<Realm | null>(null);
  const open = openIn === realm;
  const setOpen = (to: boolean) => setOpenIn(to ? realm : null);
  const button = useRef<HTMLButtonElement>(null);
  const { playing, unavailable, trouble, track, music, nature, muted, wish, blocked, toggle, arrive, decline, set, sit } = useSound();
  const scape = useSound(seatIn(realm));
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const { calm, gentle, setPace, perspective, choose } = useWorldStore();
  const { title, author } = TRACKS[track];

  useEffect(() => { void useSound.persist.rehydrate(); }, []);
  useEffect(() => { void sound.visit({ time }); }, [time]);
  useEffect(() => { void sound.visit({ scape }); }, [scape]);
  // Passing a stream, you hear it.
  useEffect(() => {
    const near = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) { if (isIntersecting) near.add(target); else near.delete(target); }
      void sound.visit({ byWater: near.size > 0 });
    }, { rootMargin: "-20% 0px" });
    document.querySelectorAll(".w-hero, .j-crossing-stream").forEach((stream) => observer.observe(stream));
    return () => observer.disconnect();
  }, [realm]);
  useEffect(() => { sound.hush(quiet); }, [quiet]);
  // One attempt, at the first place with music of its own.
  const tried = useRef(false);
  useEffect(() => {
    if (quiet || tried.current) return;
    // Asking the browser starts its sound system, so it waits for a free moment.
    return whenFree(() => { tried.current = true; void arrive(); });
  }, [quiet, arrive]);
  // Someone who has already said yes is not asked again: it begins with the first thing they press.
  const willing = blocked && wish === "on" && !playing;
  useEffect(() => {
    if (!willing) return;
    const begin = (event: Event) => {
      if (event instanceof KeyboardEvent && (event.key === "Escape" || event.ctrlKey || event.metaKey || event.altKey)) return;
      if (event.target instanceof Element && event.target.closest(".s-box")) return;
      const { playing, muted } = useSound.getState();
      if (!playing && !muted) void toggle();
    };
    document.addEventListener("click", begin, true);
    document.addEventListener("keydown", begin, true);
    return () => { document.removeEventListener("click", begin, true); document.removeEventListener("keydown", begin, true); };
  }, [willing, toggle]);

  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }); };
  const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape" && open) { event.stopPropagation(); close(); } };
  const list = PLAYLISTS[realm];
  const skip = (by: number) => sound.choose(list[(list.indexOf(track) + by + list.length) % list.length]);
  const status = unavailable ? "This browser cannot play sound" : trouble ? "That piece would not load" : playing ? (muted ? "Muted" : "Playing") : wish === "paused" ? "Paused" : willing ? "Starts with your first click" : "Silent until you press play";
  const slider = (label: string, key: "music" | "nature", value: number) => (
    <label>{label}<input type="range" min="0" max="1" step="0.05" value={value} aria-valuetext={`${Math.round(value * 100)} percent`} onChange={(event) => set({ [key]: Number(event.target.value) })} /></label>
  );

  const keys = (
    <div className="s-keys">
      <button type="button" className="s-round" aria-label="Previous track" onClick={() => skip(-1)}><SkipBack aria-hidden="true" /></button>
      <button type="button" className="s-round s-play" aria-label={playing ? "Pause sound" : "Play sound"} onClick={() => void toggle()}>{playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}</button>
      <button type="button" className="s-round" aria-label="Next track" onClick={() => skip(1)}><SkipForward aria-hidden="true" /></button>
      <button type="button" className="s-round" aria-pressed={muted} aria-label="Mute" onClick={() => set({ muted: !muted })}>{muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}</button>
    </div>
  );
  const seat = (label: string) => (
    <label>{label}<select value={scape} onChange={(event) => sit(event.target.value as Soundscape)}>{seats(realm).map((id) => <option key={id} value={id}>{SOUNDSCAPES[id].name}</option>)}</select></label>
  );
  const sounding = playing && !muted;
  const offer = blocked && wish === "unasked" && !playing && !muted && !open && (
    <div className="s-offer" role="group" aria-label="Soundtrack">
      <button type="button" onClick={() => void toggle()}>Enable the world’s soundtrack</button>
      <button type="button" className="s-later" aria-label="No thank you" onClick={() => { decline(); button.current?.focus({ preventScroll: true }); }}><X aria-hidden="true" /></button>
    </div>
  );
  const door = { ref: button, type: "button", "aria-expanded": open, "aria-controls": open ? "music-box" : undefined, "aria-label": `Music box, ${sounding ? `playing ${title}` : "sound off"}`, onClick: () => setOpen(!open) } as const;

  if (!quiet && realm === "castle") {
    return createPortal(
      <div className="s-box s-castle" onKeyDown={onKeyDown}>
        {open && (
          <CastleBox track={track} status={status} sounding={sounding} onClose={close}>
            {keys}
            <div className="s-pair">{slider("Music", "music", music)}{slider("Workshop", "nature", nature)}</div>
            {seat("Listen from")}
          </CastleBox>
        )}
        {offer}
        <button {...door} className="s-chest" data-playing={sounding || undefined} title={sounding ? title : "Music box"}><Mechanism turning={sounding} /></button>
      </div>,
      document.body,
    );
  }

  if (!quiet && realm === "library") {
    return createPortal(
      <div className="s-box s-library" onKeyDown={onKeyDown}>
        {open && (
          <LibraryBox track={track} status={status} sounding={sounding} onClose={close}>
            {keys}
            <div className="s-pair">{slider("Music", "music", music)}{slider("Library sounds", "nature", nature)}</div>
            {seat("Listen from")}
          </LibraryBox>
        )}
        {offer}
        <button {...door} className="s-chest" data-playing={sounding || undefined} title={sounding ? title : "Music box"}><ScholarBox open={open || sounding} turning={sounding} /></button>
      </div>,
      document.body,
    );
  }

  if (!quiet && realm === "nexus") {
    return createPortal(
      <div className="s-box s-nexus" onKeyDown={onKeyDown}>
        {open && (
          <SynthesisBox track={track} status={status} sounding={sounding} onClose={close}>
            {keys}
            <div className="s-pair">{slider("Music", "music", music)}{slider("Lab sounds", "nature", nature)}</div>
            {seat("Listen from")}
          </SynthesisBox>
        )}
        {offer}
        <button {...door} className="s-chest" data-playing={sounding || undefined} title={sounding ? title : "Music box"}><SynthesisOrb open={open || sounding} turning={sounding} /></button>
      </div>,
      document.body,
    );
  }

  if (!quiet && realm === "woods") {
    return createPortal(
      <div className="s-box s-woods" onKeyDown={onKeyDown}>
        {open && (
          <Locket track={track} status={status} sounding={sounding} onClose={close}>
            {keys}
            <div className="s-pair">{slider("Music", "music", music)}{slider("Forest sounds", "nature", nature)}</div>
            {seat("Listen from")}
          </Locket>
        )}
        {offer}
        <button {...door} className="s-chest" data-playing={sounding || undefined} title={sounding ? title : "Music box"}><Keepsake open={open || sounding} turning={sounding} /></button>
      </div>,
      document.body,
    );
  }

  if (!quiet && realm === "signal") {
    return createPortal(
      <div className="s-box s-signal" onKeyDown={onKeyDown}>
        {open && (
          <Chime track={track} status={status} sounding={sounding} onClose={close}>
            {keys}
            <div className="s-pair">{slider("Music", "music", music)}{slider("Hill sounds", "nature", nature)}</div>
            {seat("Listen from")}
          </Chime>
        )}
        {offer}
        <button {...door} className="s-chest" data-playing={sounding || undefined} title={sounding ? title : "Music box"}><BellFrame open={open || sounding} turning={sounding} /></button>
      </div>,
      document.body,
    );
  }

  // Straight onto the page body, so it stays put while the page scrolls.
  return createPortal(
    <div className="s-box" onKeyDown={onKeyDown}>
      {open && (
        <div className="s-panel" id="music-box" role="group" aria-label="Sound and movement">
          <button type="button" className="s-round s-shut" aria-label="Close the music box" onClick={close}><X aria-hidden="true" /></button>
          <h2>Sound</h2>
          <p className="s-track"><strong>{title}</strong>by {author}<span role="status">{status}</span></p>
          {keys}
          {slider("Music", "music", music)}
          {slider("Nature sounds", "nature", nature)}
          {seat("Soundscape")}
          <h2>World</h2>
          <fieldset><legend>Time of day</legend>{WORLD_TIMES.map((id) => <button key={id} type="button" aria-pressed={time === id} onClick={() => turnTo(id)}>{id[0].toUpperCase() + id.slice(1)}</button>)}</fieldset>
          <fieldset><legend>Movement</legend>{PACES.map(([id, name]) => <button key={id} type="button" aria-pressed={id === (calm ? "still" : gentle ? "gentle" : "lively")} onClick={() => setPace(id)}>{name}</button>)}</fieldset>
          <label>I&apos;m here<select value={perspective ?? ""} onChange={(event) => choose((event.target.value || null) as Perspective | null)}><option value="">Not saying</option>{Object.entries(PERSPECTIVES).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}</select></label>
          {perspective && <Link className="s-start" href={PERSPECTIVES[perspective].href} onClick={() => setOpen(false)}>{PERSPECTIVES[perspective].start}</Link>}
          <Credits realm={realm} />
        </div>
      )}
      {offer}
      <button {...door} className="s-round s-note" data-playing={sounding || undefined} title={playing ? title : "Sound and movement"}><Music aria-hidden="true" /></button>
    </div>,
    document.body,
  );
}
