/**
 * Where a visitor can meet Sir Quillion, and what he should have open there. Shared by the chat and by the route
 * that answers it (app/api/chat), so he always knows which page he is standing on.
 */
export type Page = "home" | "projects" | "research" | "lab" | "journal" | "contact" | "elsewhere";

interface Setting {
  /** For the model: where he is and what people there tend to ask. */
  scene: string;
  /** Entries of the knowledge base he keeps open here, whatever is asked. */
  open: readonly string[];
  /** Said when a conversation moves here from another page. */
  arrival: string;
}

export const SETTINGS: Record<Page, Setting> = {
  home: {
    scene: "The homepage: an illustrated meadow with your castle in it. Travellers here mostly ask about Param's background, education, skills and journey. When it helps, name the place in the meadow that tells more: his projects are in the Workshop, his research at the Field Station, his skills on the great oak, his roles along the Path So Far, his studies in the Schoolhouse, his awards and certificates under the bunting, letters at the Post Office.",
    open: ["bio-param", "education", "skill-branches"],
    arrival: "Back in the meadow, then. Ask me about his studies, his skills or his journey.",
  },
  projects: {
    scene: "The Projects page: the Inventor's Kingdom, a castle where each main project has a room and every public GitHub repository is a book in the Builder's Archives. Travellers here mostly ask about projects, how they are built, and the repositories.",
    open: ["project-synphi", "project-himdrishti", "project-ai-verify-agent"],
    arrival: "The workshop, at last. Mind the cogs. Ask me about any project or repository.",
  },
  research: {
    scene: "The Research page. Travellers here mostly ask about research interests and research work. Describe only the research work in the chronicles; an interest is not a finding.",
    open: ["research-initiative", "experience-cybersecurity-research", "project-ai-verify-agent"],
    arrival: "Ah, the research. I will speak quietly. What would you like to know?",
  },
  lab: {
    scene: "The AI Lab page: the Nexus, a hidden laboratory round a glowing pool. In the cave below are Param's own experiments: what he asked, what he did, what he saw and what is still untested. Travellers can re-run one of them in a reactor, compare his recorded model tests, look inside two workflows (one of them is you, finding an answer) and read his logbook. Answer from the [experiment] entries, and explain the AI ideas in them simply and warmly. Always say when something was coursework, a re-creation or never tested. You have not run the experiments or inspected any code, so never say that you have. The lights over the pool are a picture, not a real model.",
    open: ["ai-lab", "lab-now", "experiment-grounded"],
    arrival: "The Nexus. Do not lean on anything that glows. Ask me what he tried, and what went wrong.",
  },
  journal: { scene: "The Blog page: the Storyteller's Haven, a clearing in the forest with a campfire, where Param publishes his articles and a journal of short thoughts. Travellers here mostly ask what he has written and what an article says. Answer that from the [article] entries only. The Storyteller by the fire is make-believe; the articles are Param's own.", open: ["bio-param"], arrival: "A fire, and a shelf of his stories. I have read everything he has published here. Which shall I open?" },
  contact: { scene: "The Contact page: the Signal, a messenger's outpost on a hill, with a signal tower, a writing desk (the contact form), other ways to find him, and a noticeboard of what he is open for. Travellers here mostly ask how to reach Param, what he does and what he would like to work on. You keep the book, not his calendar: never say when he is free, how fast he will reply or what he will agree to.", open: ["contact", "open-for", "bio-param"], arrival: "Here is where letters begin. Ask me anything before you write yours." },
  elsewhere: { scene: "One of the smaller pages of Param's portfolio.", open: ["bio-param"], arrival: "We have wandered. No matter, I brought the book." },
};

export const isPage = (value: unknown): value is Page => typeof value === "string" && Object.hasOwn(SETTINGS, value);

export function pageAt(pathname: string): Page {
  const [first = ""] = pathname.split("/").filter(Boolean);
  if (!first || first === "prototype") return "home";
  if (first === "projects" || first === "research" || first === "contact") return first;
  if (first === "ai-lab") return "lab";
  return first === "blog" ? "journal" : "elsewhere";
}

/** Words that mean the GitHub records are wanted, wherever they are said. */
const RECORDS = /\b(repos?|repositor(y|ies)|github|stars?|starred|forks?|forked|commits?|contributions?|readme|live demos?)\b/i;
export const wantsRepositories = (page: Page, question: string) => page === "projects" || RECORDS.test(question);

/** Answers link to parts of the homepage. From any other page those need the way back, except the projects, which have a page of their own. */
export function linkFrom<Link extends { href: string; label: string }>(page: Page, to: Link): { href: string; label: string } {
  if (page === "home") return to;
  if (page === "lab" && to.href.startsWith("/ai-lab#")) return { ...to, href: to.href.slice("/ai-lab".length) };
  if (page === "contact" && to.href === "#contact") return { href: "#message", label: "Take me to the writing desk" };
  if (page === "contact" && to.href.startsWith("/contact#")) return { ...to, href: to.href.slice("/contact".length) };
  if (to.href === "#experiments") return { href: page === "projects" ? "#inventions" : "/projects", label: "Show me the inventions" };
  if (page === "projects" && to.href.startsWith("/projects#")) return { ...to, href: to.href.slice("/projects".length) };
  return to.href.startsWith("#") ? { ...to, href: `/${to.href}` } : to;
}
