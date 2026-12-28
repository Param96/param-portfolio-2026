"use client";

import Image from "next/image";
import Link from "next/link";
import posthog from "@/lib/track";
import { useId, useState, type ReactNode } from "react";
import { categories, dated, EVERYTHING, find, formOf, layOut, SEARCH_FROM, SHELF, tagsOf, type Story, type Wish } from "@/content/stories";

const opened = ({ id, title, category, slug }: Story) => posthog.capture("blog_article_clicked", { article_id: id, article_title: title, article_category: category, article_slug: slug });

/** Date, reading time and category, whichever there are. */
export function Particulars({ story }: { story: Pick<Story, "publishedAt" | "minutes" | "category"> }) {
  const day = dated(story.publishedAt);
  return (
    <p className="h-facts">
      {day && <time dateTime={story.publishedAt!}>{day}</time>}
      {story.minutes && <span>{story.minutes} min read</span>}
      {story.category && <span>{story.category}</span>}
    </p>
  );
}
export const Tags = ({ tags }: { tags: string[] }) => (tags.length ? <ul className="h-tags" aria-label="Tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul> : null);

/** A pressed fern and a small fire, for a page without a picture of its own. */
const Plate = () => (
  <svg className="h-plate" viewBox="0 0 300 260" fill="none" stroke="#2a1d18" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M36 214C74 196 226 196 264 214" stroke="#b98030" /><circle cx="150" cy="112" r="88" stroke="#b98030" /><circle cx="150" cy="112" r="80" stroke="#b9803066" strokeWidth="2" />
    <path d="M150 186C146 146 150 96 172 52" stroke="#3f6b43" strokeWidth="4" />
    <g fill="#7fa354" stroke="#2f5236" strokeWidth="2.4">{[[153, 150, 30], [154, 124, 27], [158, 100, 23], [164, 78, 18]].map(([x, y, s]) => <g key={y} transform={`translate(${x} ${y})`}><path d={`M0 0C${-s * 0.3} ${-s * 0.8} ${-s} ${-s * 0.8} ${-s * 1.3} ${-s * 0.5}C${-s} 0 ${-s * 0.5} ${s * 0.1} 0 0Z`} /><path d={`M2-4C${s * 0.2} ${-s} ${s * 0.8} ${-s * 1.1} ${s * 1.2} ${-s * 0.9}C${s} ${-s * 0.3} ${s * 0.5}-3 2-4Z`} /></g>)}<path d="M172 52C164 42 168 32 178 26C184 36 182 46 172 52Z" /></g>
    <path d="M118 184L182 172M120 172L184 186" stroke="#6b4630" strokeWidth="8" /><path d="M150 176C132 172 130 156 142 146C142 152 146 154 148 150C146 140 152 132 158 128C158 140 172 148 168 162C166 172 160 176 150 176Z" fill="#f2a03d" strokeWidth="2.6" />
  </svg>
);

/** The article on the reading table: a large book, lying open. */
function BigBook({ story }: { story: Story }) {
  return (
    <article className="h-open">
      <div className="h-left">
        {story.cover ? <Image src={story.cover.src} alt={story.cover.alt} width={900} height={600} sizes="(min-width: 900px) 480px, 90vw" priority /> : <Plate />}
      </div>
      <div className="h-right">
        <p className="h-hand">{story.featured ? "The Storyteller’s favourite" : "The newest story"}</p>
        <h3><Link href={`/blog/${story.slug}`} onClick={() => opened(story)}>{story.title}</Link></h3>
        <Particulars story={story} />
        {story.summary && <p className="h-summary">{story.summary}</p>}
        <Tags tags={story.tags} />
        <span className="j-button h-read" aria-hidden="true">Read the story</span>
      </div>
    </article>
  );
}

/** One article as a thing on a shelf. The whole of it is the link; everything it says is always in view. */
export function Volume({ story, level: Heading = "h3" }: { story: Story; level?: "h3" | "h2" }) {
  return (
    <article className="h-volume" data-form={formOf(story)}>
      {story.cover && <Image src={story.cover.src} alt={story.cover.alt} width={600} height={340} sizes="(min-width: 900px) 340px, 90vw" />}
      <Heading><Link href={`/blog/${story.slug}`} onClick={() => opened(story)}>{story.title}</Link></Heading>
      <Particulars story={story} />
      {story.summary && <p className="h-summary">{story.summary}</p>}
      <Tags tags={story.tags} />
    </article>
  );
}

const Shelf = ({ children }: { children: ReactNode }) => <ul className="h-shelf">{children}</ul>;

/** The desk with the card catalogue: search, categories and tags. Only there once there is something to look through. */
function Catalogue({ stories, wish, onWish, count }: { stories: Story[]; wish: Wish; onWish: (wish: Wish) => void; count: number }) {
  const field = useId(), kinds = categories(stories), tags = tagsOf(stories);
  const pick = (part: "category" | "tag", name: string) => {
    const chosen = wish[part] === name ? null : name;
    onWish({ ...wish, [part]: chosen });
    if (part === "category") posthog.capture("blog_category_filtered", { category: chosen ?? "All" });
  };
  const drawer = (label: string, part: "category" | "tag", names: string[]) => names.length > 1 && (
    <div role="group" aria-label={label} className="h-drawer"><span aria-hidden="true">{label}</span>{names.map((name) => <button key={name} type="button" aria-pressed={wish[part] === name} onClick={() => pick(part, name)}>{name}</button>)}</div>
  );
  return (
    <search className="h-catalogue">
      <label htmlFor={field}>Look for a story</label>
      <input id={field} type="search" value={wish.words} autoComplete="off" placeholder="A word, a title, a thought" onChange={(event) => onWish({ ...wish, words: event.target.value })} />
      {drawer("Category", "category", kinds)}
      {drawer("Tag", "tag", tags)}
      <p role="status">{count === stories.length ? `${count} stories on the shelves` : `${count} of ${stories.length} stories`}{wish !== EVERYTHING && <button type="button" onClick={() => onWish(EVERYTHING)}>Clear</button>}</p>
    </search>
  );
}

/** The reading table and the shelves behind it. */
export default function Shelves({ stories }: { stories: Story[] }) {
  const [wish, setWish] = useState<Wish>(EVERYTHING), [shown, setShown] = useState(SHELF);
  const { table, shelf } = layOut(stories);
  const searching = Boolean(wish.words.trim() || wish.category || wish.tag), found = searching ? find(stories, wish) : shelf;
  const ask = (next: Wish) => { setWish(next.words || next.category || next.tag ? next : EVERYTHING); setShown(SHELF); };

  return (
    <section id="stories" className="h-stories" aria-labelledby="stories-heading">
      <header className="h-head">
        <h2 id="stories-heading">Stories worth a seat by the fire</h2>
      </header>
      {stories.length >= SEARCH_FROM && <Catalogue stories={stories} wish={wish} onWish={ask} count={searching ? found.length : stories.length} />}
      {!table ? <p className="h-quiet">The shelves could not be reached just now, or nothing is on them yet. Please look in again in a little while.</p> : (
        <>
          {!searching && <BigBook story={table} />}
          {found.length > 0 ? (
            <Shelf>{found.slice(0, shown).map((story) => <li key={story.id}><Volume story={story} /></li>)}</Shelf>
          ) : searching ? <p className="h-quiet">No story here has all of that in it. Try fewer words, or <button type="button" onClick={() => ask(EVERYTHING)}>see them all</button>.</p>
            : <p className="h-quiet h-room">One story so far. The rest of this shelf is being kept for the next ones.</p>}
          {found.length > shown && <button type="button" className="j-button h-more" onClick={() => setShown((n) => n + SHELF)}>Show more stories</button>}
        </>
      )}
    </section>
  );
}
