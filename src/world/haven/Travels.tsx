"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SHELF } from "@/content/stories";
import { countries, type Journey } from "@/content/travels";
import { Particulars } from "./Album";
import "./travels.css";

/** What a card needs. The photographs themselves stay on the journey's own page. */
export type Card = Pick<Journey, "id" | "slug" | "title" | "destination" | "country" | "when" | "intro" | "note" | "count" | "cover" | "featured">;

export function Postcard({ card, level: Heading = "h3" }: { card: Card; level?: "h2" | "h3" }) {
  const { slug, title, intro, note, cover: { src, alt, width = 1600, height = 1067 } } = card;
  return (
    <article className="a-card">
      <div className="a-snap"><Image src={src} alt={alt} width={width} height={height} sizes="(min-width: 900px) 520px, 88vw" /></div>
      <div>
        <Heading><Link href={`/blog/travels/${slug}`}>{title}</Link></Heading>
        <Particulars journey={card} />
        <p className="h-summary">{intro}</p>
        {note && <p className="h-hand">{note}</p>}
      </div>
    </article>
  );
}

/** The Traveller's Journal on the Blog page: its own kind of writing, apart from the articles and the short thoughts. */
export default function Travels({ cards }: { cards: Card[] }) {
  const [country, setCountry] = useState<string | null>(null), [shown, setShown] = useState(SHELF), names = countries(cards), found = country ? cards.filter((card) => card.country === country) : cards;
  return (
    <section id="travels" className="h-journal a-travels" aria-labelledby="travels-heading">
      <header className="h-head">
        <h2 id="travels-heading">The Traveller’s Journal</h2>
        <p>Places I’ve been, moments I’ve collected, and stories worth remembering.</p>
      </header>
      {names.length > 0 && <div role="group" aria-label="Country" className="h-drawer a-countries">{names.map((name) => <button key={name} type="button" aria-pressed={country === name} onClick={() => setCountry(country === name ? null : name)}>{name}</button>)}</div>}
      {cards.length ? <ul className="a-cards">{found.slice(0, shown).map((card) => <li key={card.id}><Postcard card={card} /></li>)}</ul>
        : <div className="a-blank"><i aria-hidden="true" /><i aria-hidden="true" /><p className="h-hand">No journey has been pasted in yet.</p></div>}
      {found.length > shown && <button type="button" className="j-button h-more" onClick={() => setShown((n) => n + SHELF)}>Show more journeys</button>}
    </section>
  );
}
