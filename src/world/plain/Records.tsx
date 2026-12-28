"use client";

import { Clock3, Feather, FlaskConical, Footprints, KeyRound, Link2, Mail, RefreshCw, ScrollText, Shield, Stamp, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { lamp, Stand } from "../castle/Stand";
import { Bird, Owl } from "../characters/animals";
import { v, worldColourCss } from "../colours";
import Place from "../environment/Place";
import Inhabitant from "../journey/Inhabitant";
import { useOnScreen, useStill } from "../journey/scenery";
import "../world.css";
import "../journey/journey.css";
import "../kingdom/kingdom.css";
import "../castle/castle.css";
import "./plain.css";

/** The kingdom's charter, hung on the wall of the archive. A picture of a document: its lines are strokes, not words. */
const Charter = () => (
  <g stroke={v("line")} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M-118-250H118M-90-250V-262M90-250V-262" fill="none" />
    <path d="M-104-250H104L98-34C60-24 34-42 0-34S-60-24-98-34Z" fill={v("page")} />
    <path d="M-60-216C-24-226 24-206 60-216" fill="none" stroke={v("scarf")} strokeWidth="6" />
    {[-182, -158, -134, -110].map((y, i) => <path key={y} d={`M-72 ${y}H${[66, 72, 58, 70][i]}`} fill="none" stroke={v("pageShade")} strokeWidth="5" />)}
    <path d="M34-62L22-14L36-24L48-10L54-60Z" fill={v("scarfDark")} /><circle cx="42" cy="-70" r="21" fill={v("scarf")} /><path d="M33-70L40-62L52-78" fill="none" stroke={v("gold")} />
  </g>
);

/**
 * The record rooms, for the pages that must be read closely. The scenery stays above the parchment and
 * out of the way of the words. Places are measured from the middle of the room, as on the other pages.
 */
export default function Records({ room, children }: { room: "study" | "archive"; children: ReactNode }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  return (
    <div ref={ref} className="world j-journey y-records" data-room={room} data-paused={!onScreen || undefined} data-still={still || undefined}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div className="w-hero y-room">
        <div className="w-stage" data-still={still || undefined} data-paused={!onScreen || undefined}>
          <div className="y-walls" aria-hidden="true" />
          {room === "study" ? (
            <>
              <Place at={{ x: 0, y: 872, s: 1.1 }} tall={{ x: -60, y: 872, s: 0.86 }} box={[-270, -300, 540, 300]} className="y-desk"><g /></Place>
              <Place at={{ x: -110, y: 684, s: 1.2 }} tall={{ x: -150, y: 726, s: 0.9 }} box={[-30, -50, 60, 56]} className="w-night-only"><Owl /></Place>
              <Stand at={[390, 878, 1.3]} tall={[230, 878, 1.1]}><Inhabitant who="librarian" /></Stand>
              {lamp("candle", [-430, 862, 1.1], [-330, 862, 0.8], 0.3)}
            </>
          ) : (
            <>
              <Place at={{ x: 0, y: 640, s: 1.35 }} tall={{ x: -20, y: 640, s: 1.2 }} box={[-124, -270, 248, 270]}><Charter /></Place>
              <Stand at={[-290, 878, 1.3]} tall={[-210, 878, 1.1]}><Inhabitant who="porter" /></Stand>
              <Place at={{ x: 320, y: 862, s: 1.2 }} tall={{ x: 220, y: 866, s: 1 }} box={[-36, -40, 72, 48]} className="w-not-night"><Bird /></Place>
              {lamp("candle", [230, 862, 1.1], [130, 862, 0.8], 0.3)}
              {lamp("candle", [-470, 862, 1.1], [-340, 862, 0.8], 0.9)}
            </>
          )}
        </div>
      </div>
      <div className="y-shelf" aria-hidden="true" />
      <div className="y-wall">
        <div className="y-scroll">
          <article className="y-sheet">{children}</article>
          <svg className="y-seal" viewBox="0 0 90 110" aria-hidden="true"><path d="M30 50L20 104L40 90L52 106L62 50Z" fill="#7a2531" stroke="#2a1d18" strokeWidth="4" strokeLinejoin="round" /><path d="M45 6C58 2 66 12 76 18C86 28 82 40 84 50C78 62 70 70 58 74C46 80 34 76 24 70C12 62 8 52 8 40C10 28 18 18 28 12C34 8 38 8 45 6Z" fill="#c8372f" stroke="#2a1d18" strokeWidth="4" /><path d="M45 24C40 34 40 42 45 56C50 42 50 34 45 24ZM45 56C36 54 28 48 26 38C36 38 42 46 45 56ZM45 56C54 54 62 48 64 38C54 38 48 46 45 56Z" fill="none" stroke="#ffd98a" strokeWidth="3" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  );
}

const MARKS = { visits: Footprints, count: Clock3, letter: Mail, feather: Feather, key: KeyRound, scroll: ScrollText, shield: Shield, seal: Stamp, flask: FlaskConical, link: Link2, change: RefreshCw } satisfies Record<string, LucideIcon>;
export type Mark = keyof typeof MARKS;

/** One clause, with a small painted token beside its heading. The token says nothing the heading does not. */
export function Clause({ title, mark, children }: { title: string; mark: Mark; children: ReactNode }) {
  const Icon = MARKS[mark];
  return <section><h2><i className="y-mark" aria-hidden="true"><Icon /></i>{title}</h2>{children}</section>;
}
