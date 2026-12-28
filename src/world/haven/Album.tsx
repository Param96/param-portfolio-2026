"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { photosOf, where, type Journey, type Sheet } from "@/content/travels";
import "./travels.css";

const Viewer = dynamic(() => import("./Viewer"), { ssr: false });
const SIZES: Record<Sheet["layout"], string> = { full: "(min-width: 1100px) 960px, 92vw", pair: "(min-width: 1100px) 640px, 92vw", editorial: "(min-width: 1100px) 640px, 92vw", masonry: "(min-width: 1100px) 320px, 46vw", polaroid: "(min-width: 1100px) 380px, 80vw" };

export const Particulars = ({ journey: { when, count, ...place } }: { journey: Pick<Journey, "destination" | "country" | "when" | "count"> }) => <p className="h-facts"><span>{where(place)}</span>{when && <span>{when}</span>}<span>{count} photograph{count === 1 ? "" : "s"}</span></p>;

/** One journey, as an album: every photograph opens in the viewer. */
export default function Album({ journey, heading: Title = "h1" }: { journey: Journey; heading?: "h1" | "h2" }) {
  const [open, setOpen] = useState<number | null>(null), photos = photosOf(journey), { title, intro, note, highlights, tags, sheets } = journey, Part = Title === "h1" ? "h2" : "h3";
  return (
    <div className="a-album">
      <header>
        <Title>{title}</Title>
        <Particulars journey={journey} />
        <p className="h-summary">{intro}</p>
        {note && <p className="h-hand a-note">{note}</p>}
        {highlights.length > 0 && <ul className="a-highlights" aria-label="Highlights">{highlights.map((one) => <li key={one}>{one}</li>)}</ul>}
        {tags.length > 0 && <ul className="h-tags" aria-label="Tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>}
      </header>
      {sheets.map(({ heading, story, layout, photos: held }, i) => (
        <section key={i} className="a-sheet">
          {heading && <Part>{heading}</Part>}
          {story.length > 0 && <div className="a-story">{story.map((part, at) => <p key={at}>{part}</p>)}</div>}
          {held.length > 0 && (
            <ul className="a-photos" data-layout={layout}>{held.map(({ at, src, alt, caption, place, width = 1600, height = 1067 }) => (
              <li key={at} style={{ "--ratio": width / height } as CSSProperties}>
                <figure>
                  <button type="button" aria-label={`Open the photograph: ${alt}`} onClick={() => setOpen(at)}><Image src={src} alt={alt} width={width} height={height} sizes={SIZES[layout]} loading={at === 0 ? "eager" : "lazy"} fetchPriority={at === 0 ? "high" : undefined} /></button>
                  {(caption || place) && <figcaption>{caption}{place && <small>{place}</small>}</figcaption>}
                </figure>
              </li>
            ))}</ul>
          )}
        </section>
      ))}
      {open !== null && <Viewer photos={photos} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
