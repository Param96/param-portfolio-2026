import snapshot from "../../../data/github-archive.json";
import { SOCIAL_PROFILES } from "../seo";
import { parseContributions, toRepository, undashed, type Archive, type Extras, type GitHubRepository, type Profile } from "./archive";

/** Server only. The username comes from the site's own profile links. */
export const USERNAME = new URL(SOCIAL_PROFILES.github).pathname.slice(1);
/** GitHub allows 60 requests an hour without a token; one refresh of the list takes two. */
const REFRESH = 6 * 60 * 60;
const DAILY = 24 * 60 * 60;

/** `next` is ignored outside Next.js, so that scripts/github-archive.ts can use this too. */
async function get(url: string, revalidate: number): Promise<Response> {
  const api = url.startsWith("https://api.github.com/");
  const response = await fetch(url, {
    headers: {
      "User-Agent": "portfolio-archive",
      ...(api && { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }),
      ...(api && process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
    },
    next: { revalidate },
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new Error(`${new URL(url).pathname} answered ${response.status}`);
  return response;
}
/** When GitHub sent it, which a cached answer still remembers. */
const sentAt = (response: Response) => new Date(response.headers.get("date") ?? Date.now()).toISOString();
export const getJson = async <T>(url: string): Promise<T> => (await get(url, REFRESH)).json();

async function getProfile(): Promise<Profile> {
  const user = await getJson<{ login: string; name: string | null; bio: string | null; avatar_url: string; html_url: string; followers: number; following: number; public_repos: number; created_at: string }>(`https://api.github.com/users/${USERNAME}`);
  return { login: user.login, name: user.name ?? user.login, bio: user.bio && undashed(user.bio), avatar: user.avatar_url, url: user.html_url, followers: user.followers, following: user.following, publicRepos: user.public_repos, since: user.created_at };
}

/** Every page of the public list. This address never returns private repositories, whoever asks. */
export async function everyPage(page: (number: number) => Promise<GitHubRepository[]>): Promise<GitHubRepository[]> {
  const all: GitHubRepository[] = [];
  for (let number = 1; ; number++) {
    const found = await page(number);
    all.push(...found);
    if (found.length < 100) return all.filter((repository) => !repository.private);
  }
}

const readmeOf = async (name: string) => {
  try {
    return await (await get(`https://raw.githubusercontent.com/${USERNAME}/${encodeURIComponent(name)}/HEAD/README.md`, DAILY)).text();
  } catch {
    return null;
  }
};
/** A live demo is only offered if it opens. */
const working = async (address: string | null) => {
  if (!address || !/^https:\/\//.test(address)) return null;
  try {
    await get(address, DAILY);
    return address;
  } catch {
    return null;
  }
};

export async function fetchRepositories(extras: Extras) {
  let asOf = "";
  const [profile, raw] = await Promise.all([
    getProfile(),
    everyPage(async (page) => {
      const response = await get(`https://api.github.com/users/${USERNAME}/repos?type=owner&sort=full_name&per_page=100&page=${page}`, REFRESH);
      asOf = sentAt(response);
      return response.json();
    }),
  ]);
  const repositories = await Promise.all(raw.map(async (repository) => {
    const [readme, demo] = await Promise.all([readmeOf(repository.name), repository.fork ? null : working(repository.homepage)]);
    return toRepository(repository, readme, extras[repository.name], demo);
  }));
  return { profile, repositories, asOf };
}

/** Every year since the account was opened, newest first. */
export async function fetchContributions(since: string) {
  const now = new Date().toISOString();
  const last = Number(now.slice(0, 4));
  const first = Number(since.slice(0, 4));
  let asOf = "";
  const years = await Promise.all(Array.from({ length: last - first + 1 }, (_, i) => last - i).map(async (year) => {
    const response = await get(`https://github.com/users/${USERNAME}/contributions?from=${year}-01-01&to=${year}-12-31`, year === last ? REFRESH : DAILY);
    if (year === last) asOf = sentAt(response);
    return parseContributions(await response.text(), year, asOf && year === last ? asOf.slice(0, 10) : now.slice(0, 10));
  }));
  return { years, asOf };
}

const saved = snapshot as unknown as Archive & { extras: Extras };

/** GitHub as it is now or, for any part that cannot be reached, as it was when last saved. The page says which. */
export async function getArchive(): Promise<Archive> {
  const [list, calendar] = await Promise.all([
    fetchRepositories(saved.extras).catch((error: Error) => { console.warn("GitHub archive: using the saved repositories.", error.message); return null; }),
    fetchContributions(saved.profile.since).catch((error: Error) => { console.warn("GitHub archive: using the saved calendar.", error.message); return null; }),
  ]);
  return {
    profile: list?.profile ?? saved.profile,
    repositories: list?.repositories ?? saved.repositories,
    years: calendar?.years ?? saved.years,
    asOf: { repositories: list?.asOf ?? saved.asOf.repositories, contributions: calendar?.asOf ?? saved.asOf.contributions, byHand: saved.asOf.byHand },
    saved: { repositories: !list, contributions: !calendar },
  };
}
