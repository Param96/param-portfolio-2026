import ARTICLES from "../../content/articles.json";
import JOURNAL from "../../content/journal.json";
import LETTERS from "../../content/letters.json";
import NOTES from "../../content/notes.json";
import RESEARCH from "../../content/research.json";
import TRAVELS from "../../content/travels.json";
import { file, SLUG, whole, type Entry, type Filed } from "./logbook";
import { gather, passages, shelve, type Leaf, type Passage } from "./stories";
import { lay, type Collection, type Journey } from "./travels";
import { readWriting, wordsOf } from "./writing";

/**
 * What visitors may read: only what is published, and anything dated in the future is held back until then. It comes
 * from the CMS database, or from the copies in content/ while the site is being built and where there is no database.
 * For the server only: import from a component that runs in the browser and every article would be sent with it.
 */
async function held<T>(kind: string, files: unknown): Promise<T[]> {
  if (typeof window !== "undefined" || !process.env.NEXT_RUNTIME) return files as T[];
  const { publishedIn } = await import("../lib/cms/live");
  return ((await publishedIn(kind)) ?? files) as T[];
}
interface Picture { src: string; alt: string; width?: number; height?: number }
interface Seo { metaTitle?: string; metaDescription?: string; image?: Picture }
interface Article { id: string; slug: string; title: string; summary?: string; text: string; category?: string; tags: string[]; publishedAt: string; updatedAt?: string; cover?: Picture; isFeatured?: boolean; readingTime?: number; tableOfContents?: boolean; related?: string[]; seo?: Seo }
interface Report { id: string; slug: string; title: string; description?: string; text: string; status?: string; domains: string[]; publishedAt: string; updatedAt?: string; role?: string; institution?: string; contributions?: string[]; seo?: Seo }
interface Jotting { id: string; body: string; title?: string; kind?: string; writtenAt: string; story?: string }
interface Note { id: string; slug: string; title: string; body: string; text?: string; category: string; tags: string[]; publishedAt: string; updatedAt?: string; featured?: boolean; experiment?: string; related?: string[]; picture?: Picture; color?: string }
export interface Letter { title: string; subtitle?: string; content?: string }

/** Out by now, newest first. */
export const out = <T,>(all: readonly T[], at: (item: T) => string, now = Date.now()) => all.filter((item) => Date.parse(at(item)) <= now).sort((a, b) => Date.parse(at(b)) - Date.parse(at(a)));

const articles = async (all?: Article[]) => out(all ?? (await held<Article>("articles", ARTICLES)), ({ publishedAt }) => publishedAt);
const card = ({ id, updatedAt, cover, text, ...rest }: Article) => ({ ...rest, _id: id, _updatedAt: updatedAt, coverImageUrl: cover?.src, coverAlt: cover?.alt, text: wordsOf(readWriting(text)) });
export const readShelves = async (all?: Article[]) => shelve((await articles(all)).map(card));
export async function readArticle(slug: string) {
  const found = (await articles()).find((article) => article.slug === slug);
  if (!found) return null;
  return { ...card(found), content: readWriting(found.text), relatedArticles: (found.related ?? []).map((other) => ({ slug: other })), seo: found.seo, ogImageUrl: found.seo?.image?.src };
}

export async function readJournal(all?: Jotting[]): Promise<Leaf[]> {
  const written = await articles();
  return gather(out(all ?? (await held<Jotting>("journal", JOURNAL)), ({ writtenAt }) => writtenAt).slice(0, 60).map(({ id, story, ...rest }) => {
    const goes = written.find(({ slug }) => slug === story);
    return { ...rest, _id: id, story: goes && { slug: goes.slug, title: goes.title } };
  }));
}

/** The Traveller's Journal, in the order chosen in the admin area, with the featured ones first. */
export const readTravels = async (all?: Collection[]): Promise<Journey[]> => lay(all ?? (await held<Collection>("travels", TRAVELS)));

/** Published writing for Sir Quillion. */
export const readStories = async (): Promise<Passage[]> => passages((await articles()).map((article) => ({ slug: article.slug, title: article.title, publishedAt: article.publishedAt, category: article.category ?? null, summary: article.summary ?? null, content: readWriting(article.text) })), await readJournal(), await readTravels());

const notes = async (all?: Note[]) => out(all ?? (await held<Note>("notes", NOTES)), ({ publishedAt }) => publishedAt).map(({ id, updatedAt, text = "", ...rest }) => {
  const content = readWriting(text);
  return { ...rest, _id: id, _updatedAt: updatedAt, content, full: content.length > 0, text: wordsOf(content) };
});
export const readLogbook = async (all?: Note[], complain = (problem: string) => console.warn(`Logbook: ${problem}. It was left out.`)): Promise<Filed[]> => file(await notes(all), complain);
export async function readEntry(slug: string, all?: Note[]): Promise<Entry | null> {
  const found = SLUG.test(slug) && (await notes(all)).find((note) => note.slug === slug || note._id === slug);
  return found ? whole(found) : null;
}

export const readReports = async () => out(await held<Report>("research", RESEARCH), ({ publishedAt }) => publishedAt);
export const readReport = async (slug: string) => (await readReports()).find((report) => report.slug === slug) ?? null;
export const readLetters = () => held<Letter>("letters", LETTERS);
