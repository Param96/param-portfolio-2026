/**
 * Saves the public GitHub archive to data/github-archive.json, for when GitHub cannot be reached:
 *   npx tsx scripts/github-archive.ts
 * It makes about 60 requests, which is GitHub's hourly limit without a token, so set GITHUB_TOKEN if it stops short.
 * Only public addresses are read, and the token is never saved.
 */
import { existsSync, writeFileSync } from "node:fs";
import type { Extras } from "../src/lib/github/archive";

const file = new URL("../data/github-archive.json", import.meta.url);
/** Commits made by daily-bot and the profile page's workflows. Many carry Param's own name. */
const AUTOMATIC = /^(chore: (daily maintenance|regenerate)|docs: update daily-bot|fix: automated )/;

interface Commit { commit: { author: { name: string; date: string }; message: string } }

async function main() {
  // lib/github/fetch.ts imports the saved copy, so there must be one.
  if (!existsSync(file)) writeFileSync(file, "{}");
  const { everyPage, fetchContributions, fetchRepositories, getJson, USERNAME } = await import("../src/lib/github/fetch");
  const api = `https://api.github.com/repos/${USERNAME}`;

  const lastByHand = async (name: string) => {
    for (let page = 1; page < 12; page++) {
      const commits = await getJson<Commit[]>(`${api}/${name}/commits?per_page=100&page=${page}`);
      const found = commits.find(({ commit }) => !AUTOMATIC.test(commit.message) && !/\bbot\b/.test(commit.author.name));
      if (found) return found.commit.author.date;
      if (commits.length < 100) break;
    }
    return null;
  };

  const raw = await everyPage((page) => getJson(`https://api.github.com/users/${USERNAME}/repos?type=owner&sort=full_name&per_page=100&page=${page}`));
  const extras: Extras = Object.fromEntries(await Promise.all(raw.map(async ({ name, fork }) => [name, fork
    ? { languages: [], forkedFrom: (await getJson<{ parent?: { full_name: string } }>(`${api}/${name}`)).parent?.full_name ?? null, byHandAt: null }
    : { languages: Object.keys(await getJson<Record<string, number>>(`${api}/${name}/languages`)), forkedFrom: null, byHandAt: await lastByHand(name) }] as const)));

  const list = await fetchRepositories(extras);
  const calendar = await fetchContributions(list.profile.since);
  if (list.repositories.length !== list.profile.publicRepos) throw new Error(`GitHub counts ${list.profile.publicRepos} public repositories, but listed ${list.repositories.length}.`);
  writeFileSync(file, `${JSON.stringify({ profile: list.profile, repositories: list.repositories, years: calendar.years, asOf: { repositories: list.asOf, contributions: calendar.asOf, byHand: list.asOf }, extras }, null, 1)}\n`);
  console.log(`Saved ${list.repositories.length} repositories and ${calendar.years.length} years.`);
}
void main();
