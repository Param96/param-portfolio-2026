import { BM25 } from "../lib/bm25";
import { photosOf, where, type Journey } from "./travels";
import type { Block } from "./writing";

/**
 * The Blog's articles, as the Storyteller's Haven needs them. Every word comes from content/articles.json; nothing here writes,
 * shortens or fills in for an author. Pure, so all of it can be tested without a browser.
 */
export interface Story {
  id: string; slug: string; title: string; publishedAt: string | null; category: string | null; tags: string[];
  summary: string | null; minutes: number | null; featured: boolean;
  cover: { src: string; alt: string } | null;
  /** Only used by the search. */
  text: string;
}
/** A story is one of these on the shelves. Which one is decided by its address, so it never changes shape. */
export const FORMS = ["book", "letter", "scroll", "journal"] as const;
export type Form = (typeof FORMS)[number];

/** Search and filters appear from this many articles onwards. */
export const SEARCH_FROM = 4;
/** How many are laid out before "Show more". */
export const SHELF = 9;

export const SLUG = /^[a-zA-Z0-9_-]+$/;
const words = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/** What was read, checked. Anything without a title or an address cannot be opened, so it is left out. */
export function shelve(raw: unknown): Story[] {
  return (Array.isArray(raw) ? raw : []).flatMap((item): Story[] => {
    if (!isRecord(item)) return [];
    const title = words(item.title), slug = words(item.slug);
    if (!title || !slug || !SLUG.test(slug)) return [];
    const src = words(item.coverImageUrl) ?? words(item.featuredImageUrl), minutes = Number(item.readingTime);
    return [{
      id: words(item._id) ?? slug, slug, title, publishedAt: words(item.publishedAt), category: words(item.category), summary: words(item.summary), featured: item.isFeatured === true,
      tags: [...new Set((Array.isArray(item.tags) ? item.tags : []).flatMap((tag) => words(tag) ?? []))],
      minutes: minutes > 0 ? minutes : null, cover: src ? { src, alt: words(item.coverAlt) ?? "" } : null, text: words(item.text) ?? "",
    }];
  });
}

export const formOf = ({ slug }: Pick<Story, "slug">): Form => FORMS[[...slug].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) % FORMS.length];

/** The one on the reading table (the featured article, or the newest), and the rest, newest first. */
export function layOut(stories: Story[]): { table: Story | null; shelf: Story[] } {
  const table = stories.find(({ featured }) => featured) ?? stories[0] ?? null;
  return { table, shelf: stories.filter((story) => story !== table) };
}

/** The labels in use, in the order they are met. Only ones that would narrow the list down are worth a button. */
export const categories = (stories: Story[]) => [...new Set(stories.flatMap(({ category }) => category ?? []))];
export const tagsOf = (stories: Story[]) => [...new Set(stories.flatMap(({ tags }) => tags))].sort((a, b) => a.localeCompare(b));

export interface Wish { words: string; category: string | null; tag: string | null }
export const EVERYTHING: Wish = { words: "", category: null, tag: null };
/** Every word must be somewhere in the article: its title, summary, labels or text. */
export function find(stories: Story[], { words: wanted, category, tag }: Wish): Story[] {
  const plain = (text: string) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f’']/g, "");
  const asked = plain(wanted).split(/\s+/).filter(Boolean);
  return stories.filter((story) => {
    if ((category && story.category !== category) || (tag && !story.tags.includes(tag))) return false;
    const held = plain([story.title, story.summary, story.category, ...story.tags, story.text].filter(Boolean).join(" "));
    return asked.every((word) => held.includes(word));
  });
}

export const dated = (iso: string | null) => {
  const time = iso ? new Date(iso) : null;
  return time && !Number.isNaN(time.getTime()) ? time.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : null;
};

/* ---- Reading one ---- */
export type { Block };
export const plainText = (block: Block) => (block.children ?? []).map(({ text }) => text ?? "").join("");
const same = (a: string, b: string) => a.replace(/\s+/g, " ").trim().toLowerCase() === b.replace(/\s+/g, " ").trim().toLowerCase();

/**
 * The article ready to be set. The words are never changed: a first heading that only repeats the title is not
 * printed under it again, and paragraphs with nothing in them take up no room.
 */
export function toRead(content: unknown, title: string): Block[] {
  const blocks = (Array.isArray(content) ? content : []).filter((block): block is Block => isRecord(block) && typeof block._type === "string");
  const full = blocks.filter((block) => block._type !== "block" || plainText(block).trim());
  const [first] = full;
  return first?._type === "block" && first.style === "h1" && same(plainText(first), title) ? full.slice(1) : full;
}

export interface Heading { id: string; text: string; deep: boolean }
/** The headings, each with an address of its own, keyed by block. */
export function headings(blocks: Block[]): Map<Block, Heading> {
  const used = new Map<string, number>();
  return new Map(blocks.flatMap((block): [Block, Heading][] => {
    if (block._type !== "block" || !/^h[1-4]$/.test(block.style ?? "")) return [];
    const text = plainText(block).trim(), base = text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part", times = (used.get(base) ?? 0) + 1;
    used.set(base, times);
    return [[block, { id: times > 1 ? `${base}-${times}` : base, text, deep: /^h[34]$/.test(block.style ?? "") }]];
  }));
}
/** A list of contents helps with a longer article, unless the author has switched it off. */
export const wantsContents = (found: Heading[], asked: unknown) => asked !== false && found.length >= 3;

/** The author's own choice of what to read next, or the newest others when there is none. */
export function readNext(chosen: unknown, all: Story[], slug: string, most = 2): Story[] {
  const others = all.filter((story) => story.slug !== slug);
  const picked = (Array.isArray(chosen) ? chosen : []).flatMap((item) => (isRecord(item) ? others.find((story) => story.slug === item.slug) ?? [] : []));
  return [...new Set([...picked, ...others])].slice(0, most);
}

/** Addresses an article may point to. */
export const safeLink = (href: unknown) => (typeof href === "string" && /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href.trim()) ? href.trim() : null);

/** Video addresses that can be shown inside the page. Others become a plain link. */
export function video(url: unknown): { embed: string; name: string } | null {
  const address = typeof url === "string" ? url : "";
  const tube = address.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/), vimeo = address.match(/^https?:\/\/(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d+)/);
  return tube ? { embed: `https://www.youtube-nocookie.com/embed/${tube[1]}`, name: "YouTube" } : vimeo ? { embed: `https://player.vimeo.com/video/${vimeo[1]}?dnt=1`, name: "Vimeo" } : null;
}

/* ---- The Storyteller's Journal ---- */
/** Short thoughts, kept apart from the articles. Used by the admin form and by the page. */
export const JOURNAL_KINDS = ["Reflection", "Observation", "Lesson", "Small discovery"] as const;
export interface Leaf { id: string; body: string; title: string | null; kind: string | null; writtenAt: string | null; story: { slug: string; title: string } | null }

/** Journal entries, checked. One without words is not an entry. */
export function gather(raw: unknown): Leaf[] {
  return (Array.isArray(raw) ? raw : []).flatMap((item): Leaf[] => {
    if (!isRecord(item)) return [];
    const body = words(item.body), id = words(item._id);
    if (!body || !id) return [];
    const story = isRecord(item.story) ? item.story : {}, slug = words(story.slug), title = words(story.title);
    return [{ id, body, title: words(item.title), kind: words(item.kind), writtenAt: words(item.writtenAt), story: slug && title && SLUG.test(slug) ? { slug, title } : null }];
  });
}

/* ---- What Sir Quillion may read ---- */
export interface Passage { id: string; category: "article"; text: string; slug: string; title: string; quote: string }
/** The opening of a passage in the author's own words, stopping at the end of a sentence where there is one. */
const excerpt = (text: string, most = 420) => {
  if (text.length <= most) return text;
  const cut = text.slice(0, most), end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return end > most / 3 ? cut.slice(0, end + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
};
/** Public articles cut into passages at their headings, small enough to be found and quoted. Each says whose words they are. */
export function passages(articles: { slug: string; title: string; publishedAt: string | null; category: string | null; summary: string | null; content: unknown }[], leaves: Leaf[] = [], journeys: Journey[] = []): Passage[] {
  const told = articles.flatMap(({ slug, title, publishedAt, category, summary, content }): Passage[] => {
    const parts: { heading: string | null; lines: string[] }[] = [{ heading: null, lines: [] }], blocks = toRead(content, title), titles = headings(blocks);
    for (const block of blocks) { const heading = titles.get(block); if (heading) parts.push({ heading: heading.text, lines: [] }); else if (block._type === "block") parts.at(-1)!.lines.push(plainText(block).trim()); }
    const label = `From Param's article "${title}"${dated(publishedAt) ? `, published ${dated(publishedAt)}` : ""}`;
    return [
      { id: `story-${slug}`, category: "article", slug, title, quote: summary ?? "", text: `Article on the Blog: "${title}"${dated(publishedAt) ? `, published ${dated(publishedAt)}` : ""}${category ? `, filed under ${category}` : ""}.${summary ? ` Its summary: ${summary}` : ""}${parts.length > 1 ? ` Its parts: ${parts.flatMap(({ heading }) => heading ?? []).join("; ")}.` : ""}` },
      ...parts.filter(({ lines }) => lines.length).map(({ heading, lines }, i): Passage => ({ id: `story-${slug}-${i}`, category: "article", slug, title, quote: excerpt(lines.join(" ")), text: `${label}${heading ? `, the part called "${heading}"` : ""}. He writes: ${lines.join(" ").slice(0, 1800)}` })),
    ];
  });
  const travels = journeys.map((journey): Passage => {
    const { slug, title, when, intro, note, highlights, count, sheets } = journey, tells = sheets.flatMap(({ heading, story }) => [heading, ...story].filter(Boolean)).join(" "), shown = photosOf(journey).flatMap(({ caption }) => caption ?? []).join("; ");
    return { id: `travel-${slug}`, category: "article", slug: `travels/${slug}`, title, quote: excerpt(intro), text: `From Param's travel journal on the Blog page: "${title}", ${where(journey)}${when ? `, ${when}` : ""}, with ${count} photograph${count === 1 ? "" : "s"}. He writes: ${[intro, note, tells].filter(Boolean).join(" ").slice(0, 1800)}${highlights.length ? ` Highlights: ${highlights.join("; ")}.` : ""}${shown ? ` Captions: ${shown.slice(0, 500)}.` : ""}` };
  });
  return [...told, ...travels, ...leaves.map((leaf): Passage => ({ id: `journal-${leaf.id}`, category: "article", slug: "", title: leaf.title ?? "The Storyteller’s Journal", quote: leaf.body, text: `From Param's journal on the Blog page${dated(leaf.writtenAt) ? `, ${dated(leaf.writtenAt)}` : ""}${leaf.title ? `, "${leaf.title}"` : ""}. He writes: ${leaf.body}` }))];
}

const ABOUT_WRITING = /\b(articles?|blogs?|posts?|stor(y|ies)|travel\w*|trips?|journeys?|visit(ed)?|photo\w*|places|essays?|writ(e|es|ing|ten)|wrote|journal|publish(ed|es)?)\b/i;
/** On the Blog he always has the articles open; anywhere else, when the question is about Param's writing. */
export const wantsStories = (onTheBlog: boolean, question: string) => onTheBlog || ABOUT_WRITING.test(question);

const COMMON = new Set("a about an and any are article articles be blog by can could did do does for from had has have he her his how i in is it its latest me most newest of on or page param post posts recent she site story stories tell that the their them there these they this to was website what when where which who why will with would write writes writing written wrote you your".split(" "));
const telling = (text: string) => [...(text.toLowerCase().match(/[a-z0-9]+/g) ?? [])].filter((word) => word.length > 2 && !COMMON.has(word));

export interface Opened {
  /** For the model: what each article is, newest first, and the passages that match the question. */
  entries: Passage[];
  /** For when the model cannot be reached: one passage to read out exactly as published, if it plainly answers. */
  quote: Passage | null;
}
/** What to open for one question. `open` is the article the visitor is reading, if they are reading one. */
export function openFor(all: Passage[], question: string, open: string | null = null): Opened {
  if (!all.length) return { entries: [], quote: null };
  const words = [...new Set(telling(question))], cards = all.filter(({ id, slug }) => id === `story-${slug}`);
  const held = (passage: Passage) => { const has = new Set(telling(passage.text)); return words.filter((word) => has.has(word)).length; };
  const ranked = new BM25(all).scoreAll(words.join(" ")).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).flatMap(({ id }) => all.find((passage) => passage.id === id) ?? []);
  const reading: Passage[] = open ? all.filter(({ slug }) => slug === open) : [], close = ranked.filter((passage) => held(passage) >= Math.min(2, words.length)),
    // The article's own paragraphs say more than its summary does.
    best = close.find((passage) => !cards.includes(passage)) ?? close[0];
  const asksForOne = ABOUT_WRITING.test(question) || (reading.length > 0 && /\b(this|here|it)\b/i.test(question));
  return {
    entries: [...new Set([...reading.slice(0, 4), ...ranked.slice(0, 4), ...cards.slice(0, 12)])],
    quote: best && (words.length > 1 || asksForOne) ? best : asksForOne && !words.length ? reading.find(({ quote }) => quote) ?? cards.find(({ quote }) => quote) ?? null : null,
  };
}
