import { SHELVES, type Shelf } from "../../content/repositories";
import { BM25 } from "../bm25";
import { isPrivate, type Answer } from "../../world/kingdom/story";
import { statistics, type Archive, type Repository } from "./archive";

/**
 * What Sir Quillion can say about the repositories. The same records feed the site's assistant (`repositoryEntries`)
 * and his own look through the shelves when it cannot be reached (`lookUpRepositories`).
 */
const date = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;
const listed = (repositories: Repository[]) => repositories.map(({ name }) => name).join(", ") || "none";
const starred = (all: Repository[]) => all.filter(({ stars }) => stars > 0).sort((a, b) => b.stars - a.stars || a.name.localeCompare(b.name));
const touched = ({ byHandAt }: Repository) => byHandAt ?? "";
const recent = (all: Repository[]) => all.filter(touched).sort((a, b) => touched(b).localeCompare(touched(a)));
const made = ({ isFork, forkedFrom }: Repository) => (isFork ? `a fork of ${forkedFrom ?? "somebody else's repository"}` : "made by Param");
const BOT = "His daily-bot commits to many of them automatically, so GitHub's own dates can be newer than his last change.";

const describe = (repository: Repository) => [
  `Repository: ${repository.name}, ${made(repository)}.`,
  repository.description ?? "It has no description.",
  repository.language ? `Main language: ${repository.language}.` : "",
  repository.languages.length > 1 ? `Languages: ${repository.languages.join(", ")}.` : "",
  repository.topics.length ? `Topics: ${repository.topics.join(", ")}.` : "",
  `Filed under ${repository.shelves.map((shelf) => SHELVES[shelf]).join(" and ")}. ${count(repository.stars, "star")}, ${count(repository.forks, "fork")}.`,
  `Created ${date(repository.createdAt)}. Last push ${date(repository.pushedAt)}.`,
  repository.byHandAt ? `Last change not made by a bot: ${date(repository.byHandAt)}.` : "",
  repository.demo ? `It has a live demo: ${repository.demo}` : "It has no live demo listed.",
  repository.featured ? "Featured." : "",
].filter(Boolean).join(" ");

export function repositoryEntries(archive: Archive) {
  const { repositories } = archive;
  const stats = statistics(archive);
  const own = repositories.filter(({ isFork }) => !isFork);
  return {
    /** Given with every question: the answers that take counting, which a model is bad at. */
    always: [
      { id: "archive-overview", category: "repositories", text: `Param has ${count(stats.total, "public GitHub repository").replace("repositorys", "repositories")}: ${stats.own} made by him and ${stats.total - stats.own} forked from others. Together they have ${count(stats.stars, "star")} and ${count(stats.forks, "fork")}. He has ${archive.profile.followers} followers. These records were read on ${date(archive.asOf.repositories)}.` },
      { id: "archive-stars", category: "repositories", text: `Repositories with the most stars: ${starred(repositories).map((repository) => `${repository.name} (${count(repository.stars, "star")}, ${made(repository)})`).join("; ")}. The rest have none.` },
      { id: "archive-recent", category: "repositories", text: `Recently updated, by the last change not made by a bot: ${recent(own).slice(0, 6).map((repository) => `${repository.name} (${date(touched(repository))})`).join("; ")}. ${BOT}` },
      { id: "archive-demos", category: "repositories", text: `Repositories with a working live demo: ${listed(own.filter(({ demo }) => demo))}.` },
      { id: "archive-languages", category: "repositories", text: `Repositories by main language: ${stats.languages.map(({ name }) => `${name}: ${listed(repositories.filter(({ language }) => language === name))}`).join("; ")}. The others have no main language. This counts repositories; it does not measure skill.` },
      { id: "archive-shelves", category: "repositories", text: (Object.keys(SHELVES) as Shelf[]).map((shelf) => `${SHELVES[shelf]}: made by him: ${listed(own.filter(({ shelves }) => shelves.includes(shelf)))}; forked: ${listed(repositories.filter(({ isFork, shelves }) => isFork && shelves.includes(shelf)))}.`).join(" ") },
      { id: "archive-contributions", category: "repositories", text: `Contributions on his GitHub calendar: ${stats.contributions.map(({ year, total }) => `${total} in ${year}`).join(", ")}. Many were made automatically by his daily-bot.` },
    ],
    each: repositories.map((repository) => ({ id: `repository-${repository.name}`, category: "repository", text: [describe(repository), repository.readme?.paragraphs.length ? `Its README says: "${repository.readme.paragraphs.join(" ")}"` : ""].filter(Boolean).join(" ") })),
  };
}
/** The records behind one question: the counts, and the repositories that match its words best. */
export function retrieveRepositories(question: string, archive: Archive, most = 5) {
  const { always, each } = repositoryEntries(archive);
  const ranked = new BM25(each).scoreAll(question.replace(/([a-z])([A-Z])/g, "$1 $2 $1$2")).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, most);
  return [...always, ...ranked.flatMap(({ id }) => each.find((entry) => entry.id === id) ?? [])];
}

const flat = (text: string) => ` ${text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim()} `;
/** The repositories named in some text, longest names first so that "learning-agent" is not taken for "learning". */
export function namedIn(text: string, repositories: Repository[]): Repository[] {
  let left = `${flat(text)}`;
  return [...repositories].sort((a, b) => b.name.length - a.name.length).filter(({ name }) => {
    const ways = [flat(name), ` ${name.toLowerCase()} `];
    const way = ways.find((words) => left.includes(words));
    if (way) left = left.replaceAll(way, "  ");
    return way;
  });
}

const fact = (repository: Repository, text = repository.description ?? "No description.") => ({ title: `${repository.name}${repository.isFork ? " (a fork)" : ""}`, text });
const ownFirst = (a: Repository, b: Repository) => Number(a.isFork) - Number(b.isFork) || Number(b.featured) - Number(a.featured) || b.stars - a.stars;
const ON_SHELF: [RegExp, Shelf][] = [
  [/\b(ai|ml|artificial intelligence|machine learning|deep learning|llms?)\b/, "ai"],
  [/\bresearch\b/, "research"],
  [/\b(full ?stack|web|websites?|frontend|front end|react)\b/, "web"],
  [/\b(software engineering|automation|algorithms?|scripts?)\b/, "engineering"],
  [/\b(experiments?|tests?)\b/, "other"],
];

/** His own look through the shelves. Null when the records do not hold the answer. */
export function lookUpRepositories(asked: string, archive: Archive): Answer | null {
  if (!asked.trim() || isPrivate(asked)) return null;
  const { repositories } = archive;
  const question = flat(asked);
  const stats = statistics(archive);
  const says = (words: RegExp) => words.test(question);

  if (says(/\bcontributions?\b/)) return { remark: "Counted off the wall, stone by stone.", facts: [...stats.contributions.map(({ year, total, active }) => ({ title: String(year), text: `${count(total, "contribution")} on ${count(active, "day")}.` })), { text: "Many were made automatically by his daily-bot." }] };
  if (says(/\b(stars?|starred|popular)\b/)) return { remark: "The ones that glow. I have counted twice.", facts: starred(repositories).slice(0, 5).map((repository) => fact(repository, `${count(repository.stars, "star")}.`)) };
  if (says(/\b(demos?|live|websites?|try)\b/)) return { remark: "These open when you knock.", facts: repositories.filter(({ demo }) => demo).map((repository) => fact(repository, repository.demo!)) };
  if (says(/\b(recent|recently|latest|last|lately|newest|updated|now)\b/)) return { remark: "The ink is still wet on these. The bot's own entries do not count.", facts: [...recent(repositories).slice(0, 5).map((repository) => fact(repository, `Last changed by hand on ${date(touched(repository))}.`)), { text: BOT }] };
  if (says(/\b(how many|total|count|number of)\b/)) return { remark: "I count them every morning. It is a short morning.", facts: [{ text: `${stats.total} public repositories: ${stats.own} made by him, ${stats.total - stats.own} forked. ${count(stats.stars, "star")} and ${count(stats.forks, "fork")} in all.` }] };
  const spoken = stats.languages.find(({ name }) => question.includes(flat(name)));
  if (spoken) return { remark: `Everything on the shelves that is mostly ${spoken.name}.`, facts: repositories.filter(({ language }) => language === spoken.name).sort(ownFirst).map((repository) => fact(repository)) };
  const named = namedIn(asked, repositories);
  if (named.length) return { remark: "I know that one. Let me fetch it down.", facts: named.slice(0, 3).map((repository) => fact(repository, `${repository.description ?? "It has no description."} ${repository.language ? `Mostly ${repository.language}. ` : ""}Created ${date(repository.createdAt)}.`)) };
  if (says(/\bfork(s|ed)?\b/)) return { remark: "Copied from other people's libraries, and labelled as such.", facts: repositories.filter(({ isFork }) => isFork).map((repository) => fact(repository, `From ${repository.forkedFrom ?? "somebody else"}.`)) };
  const shelf = ON_SHELF.find(([words]) => says(words))?.[1];
  if (shelf) {
    const filed = repositories.filter(({ shelves }) => shelves.includes(shelf)).sort(ownFirst);
    return { remark: `From the shelf marked ${SHELVES[shelf]}.`, facts: filed.slice(0, 5).map((repository) => fact(repository)) };
  }
  if (says(/\b(featured|best|main|repositor\w*|repos?|projects?|built|github)\b/)) return { remark: "Start with the ones on the display stand.", facts: repositories.filter(({ featured }) => featured).map((repository) => fact(repository)) };
  return null;
}
