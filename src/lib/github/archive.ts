import { FILING, type Shelf } from "../../content/repositories";

/** What the Builder's Archives know. Everything here can be sent to the browser: public GitHub data only. */
export interface Repository {
  name: string;
  url: string;
  description: string | null;
  /** Where the description comes from. "site": written for this site, after reading the code. */
  describedBy: "github" | "readme" | "site" | null;
  /** The main language, as GitHub reports it. */
  language: string | null;
  languages: string[];
  topics: string[];
  stars: number;
  forks: number;
  createdAt: string;
  pushedAt: string;
  /** The last commit not made by a bot, when the saved copy was made. */
  byHandAt: string | null;
  isFork: boolean;
  forkedFrom: string | null;
  archived: boolean;
  /** Only his own repositories, and only an address that answered. */
  demo: string | null;
  readme: Readme | null;
  /** Nothing much in it yet. Kept in the collection, but shown small and last. */
  quiet: boolean;
  featured: boolean;
  shelves: Shelf[];
  project: string | null;
}
export interface Readme { paragraphs: string[]; sections: string[] }
export interface Profile { login: string; name: string; bio: string | null; avatar: string; url: string; followers: number; following: number; publicRepos: number; since: string }
/** One calendar year. `counts` and `levels` start on 1 January. */
export interface Year { year: number; counts: number[]; levels: string }
export interface Archive {
  profile: Profile;
  repositories: Repository[];
  years: Year[];
  /** When GitHub gave each part, and whether it is the saved copy because GitHub could not be reached. */
  asOf: { repositories: string; contributions: string; byHand: string };
  saved: { repositories: boolean; contributions: boolean };
}

/** The part of GitHub's repository record that is used. */
export interface GitHubRepository {
  name: string; html_url: string; private: boolean; fork: boolean; archived: boolean; description: string | null; language: string | null;
  topics?: string[]; stargazers_count: number; forks_count: number; created_at: string; pushed_at: string; homepage: string | null;
}
/** What the saved copy adds: facts that would take a request for every repository. */
export type Extras = Record<string, { languages: string[]; forkedFrom: string | null; byHandAt: string | null }>;

const DAY = 86_400_000;
export const dayOf = (year: number, index: number) => new Date(Date.UTC(year, 0, 1) + index * DAY).toISOString().slice(0, 10);

/**
 * Reads one year from the public contribution calendar, github.com/users/<name>/contributions. GitHub's REST API has no
 * calendar, and its GraphQL one needs a token and would show the token owner's private work.
 * Days after `today` are left out. Throws if the page is not what it was, so that a guess is never shown.
 */
export function parseContributions(html: string, year: number, today: string): Year {
  const said = new Map([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)].map(([, id, text]) => [id, text]));
  const days = [...html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)].map(([cell]) => {
    const read = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? "";
    const count = said.get(read("id"))?.match(/^\s*(No|[\d,]+) contributions?\b/)?.[1];
    return { date: read("data-date"), level: read("data-level"), count: count === "No" ? 0 : Number(count?.replace(/,/g, "") ?? NaN) };
  }).filter(({ date }) => date.startsWith(String(year)) && date <= today).sort((a, b) => a.date.localeCompare(b.date));
  if (!days.length || days.some(({ date, level, count }, i) => date !== dayOf(year, i) || !/^[0-4]$/.test(level) || !Number.isInteger(count))) {
    throw new Error(`The contribution calendar for ${year} could not be read.`);
  }
  return { year, counts: days.map(({ count }) => count), levels: days.map(({ level }) => level).join("") };
}

const plain = (markdown: string) => markdown
  .replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "")
  .replace(/(\*\*|__|`)/g, "").replace(/(^|\W)[*_]([^*_]+)[*_](?=\W|$)/g, "$1$2").replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").replace(/\s+/g, " ").trim();

/** The opening paragraphs of a README and the names of its sections, as plain text. */
export function parseReadme(markdown: string): Readme | null {
  const text = markdown.replace(/\r/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");
  const sections = [...text.matchAll(/^#{2,3}\s+(.+)$/gm)].map(([, heading]) => plain(heading).replace(/^\d+\.\s*/, "")).filter(Boolean);
  const paragraphs: string[] = [];
  let length = 0;
  for (const block of text.split(/\n\s*\n|(?=^#)/m)) {
    if (/^\s*([#>|*+-]|\d+\.|<)/.test(block) && !/^\s*\*\*/.test(block)) continue;
    const words = plain(block);
    if (words.length < 40 || !/[.:!?]$/.test(words)) continue;
    paragraphs.push(words);
    if ((length += words.length) > 420 || paragraphs.length === 3) break;
  }
  return paragraphs.length || sections.length ? { paragraphs, sections: [...new Set(sections)].slice(0, 12) } : null;
}

const has = (words: string, list: RegExp) => list.test(words);
/** Shelves for a repository nobody has filed: by its topics, then its own words, and otherwise with the experiments. */
export function fileUnder({ topics, name, description }: { topics: string[]; name: string; description: string | null }): Shelf[] {
  const words = [...topics, name, description ?? ""].join(" ").toLowerCase().replace(/[-_]/g, " ");
  const shelves: Shelf[] = [];
  if (has(words, /\b(ai|ml|llms?|machine learning|deep learning|neural|nlp|computer vision|pytorch|tensorflow)\b/)) shelves.push("ai");
  if (has(words, /\b(research|paper|dataset)\b/)) shelves.push("research");
  if (has(words, /\b(full ?stack|next ?js|react|express|web ?app|website|frontend|backend)\b/)) shelves.push("web");
  if (has(words, /\b(cli|library|automation|devops|algorithms|api|github actions?)\b/)) shelves.push("engineering");
  return shelves.length ? shelves : ["other"];
}

/** This site writes without em dashes, so they are swapped for commas in text that comes from GitHub. */
export const undashed = (text: string) => text.replace(/[ \t]*\u2014[ \t]*/g, ", ");

/** GitHub's record, filed. `demo` has already been checked. */
export function toRepository(raw: GitHubRepository, readmeText: string | null, extra: Extras[string] | undefined, demo: string | null): Repository {
  const filing = FILING[raw.name];
  // A fork's README was written by somebody else, so it is not quoted as his.
  const readme = raw.fork || filing?.unquoted || !readmeText ? null : parseReadme(undashed(readmeText));
  const given = raw.description?.trim() && raw.description.trim().toLowerCase() !== raw.name.toLowerCase() ? undashed(raw.description.trim()) : null;
  const opening = readme?.paragraphs[0] ?? null;
  const topics = raw.topics ?? [];
  const languages = extra?.languages ?? [];
  return {
    name: raw.name,
    url: raw.html_url,
    description: given ?? filing?.about ?? opening,
    describedBy: given ? "github" : filing?.about ? "site" : opening ? "readme" : null,
    language: raw.language,
    languages: raw.language && !languages.includes(raw.language) ? [raw.language, ...languages] : languages,
    topics,
    stars: raw.stargazers_count,
    forks: raw.forks_count,
    createdAt: raw.created_at,
    pushedAt: raw.pushed_at,
    byHandAt: extra?.byHandAt ?? null,
    isFork: raw.fork,
    forkedFrom: extra?.forkedFrom ?? null,
    archived: raw.archived,
    demo: raw.fork ? null : demo,
    readme,
    quiet: !raw.fork && !raw.language && (readmeText?.trim().length ?? 0) < 60,
    featured: filing?.featured ?? false,
    shelves: filing?.shelves ?? fileUnder({ topics, name: raw.name, description: raw.description }),
    project: filing?.project ?? null,
  };
}

const sum = (numbers: number[]) => numbers.reduce((total, n) => total + n, 0);
/** Counted from the records, never typed in. */
export function statistics({ repositories, years }: Pick<Archive, "repositories" | "years">) {
  const languages = new Map<string, number>();
  for (const { language } of repositories) if (language) languages.set(language, (languages.get(language) ?? 0) + 1);
  return {
    total: repositories.length,
    own: repositories.filter(({ isFork }) => !isFork).length,
    stars: sum(repositories.map(({ stars }) => stars)),
    forks: sum(repositories.map(({ forks }) => forks)),
    languages: [...languages].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    contributions: years.map(({ year, counts }) => ({ year, total: sum(counts), active: counts.filter(Boolean).length })),
  };
}
