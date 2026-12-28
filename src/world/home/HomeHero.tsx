"use client";

import { useEffect, useState } from "react";
import { education } from "@/content/profile";
import { useLivingSystemStore } from "@/lib/store";
import { TIME_ICONS } from "../environment/props";
import { WORLD_TIMES } from "../palette";
import { DISCOVERIES, useWorldStore, type Discovery } from "../store";
import HomeScene from "./HomeScene";
import { turnTo } from "../turn";
import "../world.css";
import SITE from "../../../content/site.json";

const ink = { stroke: "#2a1d18", strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export default function HomeHero() {
  const { found, calm, setCalm } = useWorldStore();
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const [notesOpen, setNotesOpen] = useState(false);

  useEffect(() => { void useWorldStore.persist.rehydrate(); }, []);

  return (
    <section id="clearing" className="w-clearing" aria-label="The Clearing">
      <div className="w-hero">
      <HomeScene />

      <div className="w-title">
        <p className="w-hail">Welcome to The Unfolding Mind</p>
        <h1>Param Patel</h1>
        <p className="w-intro">{SITE.intro}</p>
        <p className="w-facts">B.Tech CSE student, class of {education.expected}</p>
        <a className="w-explore" href="#about">Explore the Meadow <span aria-hidden="true">→</span></a>
      </div>

      <div className="w-dial">
        <div role="group" aria-label="Time of day in the meadow">
          {WORLD_TIMES.map((name) => (
            <button key={name} type="button" aria-pressed={time === name} aria-label={name[0].toUpperCase() + name.slice(1)} title={name[0].toUpperCase() + name.slice(1)} onClick={() => turnTo(name)}>
              <svg viewBox="-16 -16 32 32" fill="none" aria-hidden="true" {...ink} strokeWidth={2}>{TIME_ICONS[name]}</svg>
            </button>
          ))}
        </div>
        <button type="button" className="w-word" aria-label={calm ? "Play the meadow's movement" : "Pause the meadow's movement"} onClick={() => setCalm(!calm)}>{calm ? "Play" : "Pause"}</button>
        <button type="button" className="w-word" aria-expanded={notesOpen} aria-controls="field-notes" onClick={() => setNotesOpen(!notesOpen)}>
          Notes {found.length}/{Object.keys(DISCOVERIES).length}
        </button>
        {notesOpen && (
          <div id="field-notes" className="w-notes">
            <h2>Field notes</h2>
            <ul>
              {(Object.keys(DISCOVERIES) as Discovery[]).map((id) => (
                <li key={id} data-found={found.includes(id) || undefined}>{found.includes(id) ? DISCOVERIES[id].name : DISCOVERIES[id].hint}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      </div>
    </section>
  );
}
