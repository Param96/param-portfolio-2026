import { INVESTIGATIONS } from "./workshop";
import type { Span } from "./writing";

/**
 * The Experimental Logbook: Param's own journal. Every entry is written in the admin area as a "Lab note"
 * and kept in content/notes.json, and nothing below knows how many there are. How to add one: docs/logbook.md.
 */
export const CATEGORIES = ["Observations", "Model comparisons", "Implementation notes", "Discoveries", "Failed approaches", "Lessons learned", "Open problems", "Future experiments"] as const;

/** What a card shows. This is all that is sent for a list of entries. */
export interface Card {
  id: string;
  /** Its address: /ai-lab#note-<slug>. */
  slug: string;
  title: string;
  short: string;
  category: string;
  tags: readonly string[];
  created: string;
  updated: string;
  featured: boolean;
  /** Whether there is more to read than the card says. */
  full: boolean;
  related: readonly string[];
  picture?: Picture;
  /** The colour of the paper, if one was chosen. */
  paper?: string;
}
export interface Picture { src: string; alt: string; width: number; height: number; caption?: string }
export type Block =
  | { _type: "block"; [key: string]: unknown }
  | ({ _type: "image"; _key?: string } & Picture)
  | { _type: "code"; _key?: string; code: string; language?: string; filename?: string }
  | { _type: "diagram"; _key?: string; steps: string[]; loop?: boolean; caption?: string }
  | { _type: "table"; _key?: string; rows: Span[][][] };
/** A whole entry. Fetched one at a time, when it is opened. */
export interface Entry extends Card {
  content: readonly Block[];
  /** The experiment on the floor that it belongs to. */
  experiment?: string;
}
/** What is kept on the server to search through. */
export interface Filed extends Card { text: string }
export interface Leaf { cards: Card[]; found: number; page: number; pages: number; categories: { name: string; count: number }[]; tags: { name: string; count: number }[] }

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const date = (value: unknown) => (Number.isNaN(Date.parse(text(value))) ? "" : text(value));
/** Pictures are kept on this site. */
const OWN_PICTURE = /^\/(uploads|project-images|media)\/[\w-]+\.(webp|png|jpg)$/;
export const SLUG = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/;
/** Web pages, email and places on this site. Anything else in a link is dropped. */
export const safeLink = (href: unknown) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(text(href)) ? text(href) : undefined);

function picture(value: unknown): Picture | undefined {
  const { src, alt, caption, width, height } = (value ?? {}) as Record<string, unknown>;
  if (!OWN_PICTURE.test(text(src))) return undefined;
  return { src: text(src), alt: text(alt), caption: text(caption) || undefined, width: Number(width) || 1200, height: Number(height) || 800 };
}
function block(value: unknown): Block | undefined {
  const raw = (value ?? {}) as Record<string, unknown>, _key = text(raw._key) || undefined;
  if (raw._type === "block") return Array.isArray(raw.children) ? (raw as Block) : undefined;
  if (raw._type === "image") { const image = picture(raw); return image && { _type: "image", _key, ...image }; }
  if (raw._type === "table") return Array.isArray(raw.rows) && raw.rows.length ? { _type: "table", _key, rows: raw.rows as Span[][][] } : undefined;
  if (raw._type === "code") return typeof raw.code === "string" && raw.code ? { _type: "code", _key, code: raw.code, language: text(raw.language) || undefined, filename: text(raw.filename) || undefined } : undefined;
  if (raw._type === "diagram") { const steps = list(raw.steps).map(text).filter(Boolean); return steps.length > 1 ? { _type: "diagram", _key, steps, loop: raw.loop === true, caption: text(raw.caption) || undefined } : undefined; }
  return undefined;
}

/** Checks one note. A note that cannot be shown is left out, and one bad picture does not lose the rest. */
export function check(value: unknown): { card: Card; text: string } | { problem: string } {
  const raw = (value ?? {}) as Record<string, unknown>, id = text(raw._id), short = text(raw.body), created = date(raw.publishedAt);
  if (!id) return { problem: "a note has no id" };
  const slug = text(raw.slug) || id, title = text(raw.title) || (short.length > 60 ? `${short.slice(0, 57).trimEnd()}…` : short);
  if (!SLUG.test(slug)) return { problem: `${id}: the slug may only hold letters, numbers, - and _` };
  if (!title) return { problem: `${id}: it needs a title or a short description` };
  if (!created) return { problem: `${id}: it needs a date` };
  const old = text(raw.tag), tags = [...new Set([...list(raw.tags).map(text), old].filter(Boolean).map((tag) => tag.toLowerCase()))];
  const updated = date(raw._updatedAt);
  return {
    card: { id, slug, title, short, category: text(raw.category) || "Observations", tags, created, updated: updated > created ? updated : created, featured: raw.featured === true, full: raw.full === true, related: list(raw.related).map(text).filter(Boolean), picture: picture(raw.picture), paper: text(raw.color) || undefined },
    text: text(raw.text),
  };
}
const EXPERIMENTS = INVESTIGATIONS.map(({ id }) => id);
export function whole(value: unknown): Entry | null {
  const checked = check(value), raw = (value ?? {}) as Record<string, unknown>, tryIt = text(raw.experiment);
  if ("problem" in checked) return null;
  return { ...checked.card, content: list(raw.content).flatMap((item) => block(item) ?? []), experiment: EXPERIMENTS.includes(tryIt) ? tryIt : undefined };
}

const newest = (a: Card, b: Card) => b.created.localeCompare(a.created);
/** Everything in the logbook, newest first. A slug belongs to whoever had it first, so two notes never answer to one address. */
export function file(fromCms: readonly unknown[], complain: (problem: string) => void = () => {}): Filed[] {
  const taken = new Set<string>(), mine: Filed[] = [];
  for (const value of fromCms) {
    const checked = check(value);
    if ("problem" in checked) { complain(checked.problem); continue; }
    if (taken.has(checked.card.slug)) { complain(`${checked.card.id}: the slug “${checked.card.slug}” is already in use`); continue; }
    taken.add(checked.card.slug);
    mine.push({ ...checked.card, text: checked.text });
  }
  return mine.sort(newest);
}
export const cardOf = ({ text: _, ...card }: Filed): Card => card;

export const ON_BOARD = 10, ON_PAD = 2, ON_PAGE = 12;
/** With fewer full notes than this, short ones are pinned up as well, so the board is never bare while there is something to say. */
const FEW = 3;
/** The board holds a selection: whatever is featured, then the newest with something to read. */
export function board(all: readonly Filed[]): Card[] {
  const first = all.filter(({ featured, full }) => featured || full).sort((a, b) => Number(b.featured) - Number(a.featured));
  return [...first, ...all.filter((entry) => !first.includes(entry)).slice(0, Math.max(0, FEW - first.length))].slice(0, ON_BOARD).map(cardOf);
}
/** The other short jottings go on the pad beside it. */
export function pad(all: readonly Filed[]): Card[] {
  const pinned = new Set(board(all).map(({ slug }) => slug));
  return all.filter(({ slug, featured, full }) => !featured && !full && !pinned.has(slug)).slice(0, ON_PAD).map(cardOf);
}

export interface Query { q?: string; category?: string; tag?: string; page?: number }
const plain = (value: string) => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
const count = (names: readonly string[]) => [...names.reduce((sums, name) => sums.set(name, (sums.get(name) ?? 0) + 1), new Map<string, number>())].map(([name, count]) => ({ name, count }));
/** One page of the logbook. Every word must be found; a match in the title comes first. */
export function browse(all: readonly Filed[], { q = "", category = "", tag = "", page = 1 }: Query): Leaf {
  const words = plain(q).split(/\s+/).filter(Boolean);
  const matching = all.filter((entry) => { const words_ = plain(`${entry.title} ${entry.short} ${entry.category} ${entry.tags.join(" ")} ${entry.text}`); return words.every((word) => words_.includes(word)); });
  const inTitle = ({ title }: Card) => Number(words.every((word) => plain(title).includes(word)));
  const found = matching.filter((entry) => (!category || entry.category === category) && (!tag || entry.tags.includes(tag)));
  if (words.length) found.sort((a, b) => inTitle(b) - inTitle(a));
  const pages = Math.max(1, Math.ceil(found.length / ON_PAGE)), at = Math.min(pages, Math.max(1, Math.trunc(page) || 1));
  // The counts say what choosing each one would find, so no choice leads to an empty page.
  const categories = count(matching.filter((entry) => !tag || entry.tags.includes(tag)).map((entry) => entry.category));
  const rank = (name: string) => { const i = (CATEGORIES as readonly string[]).indexOf(name); return i < 0 ? CATEGORIES.length : i; };
  return {
    cards: found.slice((at - 1) * ON_PAGE, at * ON_PAGE).map(cardOf), found: found.length, page: at, pages,
    categories: categories.sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name)),
    tags: count(matching.filter((entry) => !category || entry.category === category).flatMap((entry) => entry.tags)).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 24),
  };
}
/** What an entry leads to, and what leads to it. */
export const relatives = (all: readonly Card[], of: Card): { slug: string; title: string }[] => all.filter(({ slug, related }) => slug !== of.slug && (of.related.includes(slug) || related.includes(of.slug))).slice(0, 6).map(({ slug, title }) => ({ slug, title }));
