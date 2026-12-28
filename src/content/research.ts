import { initiative, researchInterests, roles } from "./profile";
import { projects } from "./projects";

/**
 * What the Research page says. Everything here is read from, or restates, the approved records in profile.ts and
 * projects.ts. An interest is never written up as a result, and what is not recorded is listed as missing.
 */

const project = (slug: string) => {
  const found = projects.find((item) => item.slug === slug);
  if (!found) throw new Error(`No project record for ${slug}`);
  return found;
};
export const agent = project("ai-verify-agent");
const detail = (label: string) => agent.details.find((item) => item.label === label)!.text;
const role = (id: string) => roles.find((item) => item.id === id)!;

export interface Interest {
  title: (typeof researchInterests)[number];
  /** Where the interest already shows in recorded work. */
  shows: { name: string; how: string; href: string }[];
}
const at = (slug: string, how: string) => ({ name: project(slug).title, how, href: `/projects#${slug}` });

const SHOWS: Record<string, Interest["shows"]> = {
  "Artificial intelligence": [at("ai-verify-agent", "a language model takes the second look"), at("jarvis", "separate agents for triage, coding and research")],
  "Machine learning": [at("ai-verify-agent", "an XGBoost classifier in the first check"), at("himdrishti", "a learned correction to a physics forecast")],
  "Computer vision": [at("synphi", "image and video models that look for signs of manipulation")],
  "AI-based educational data verification": [{ name: agent.title, how: "course records compared with their web pages", href: "#chamber" }],
  "Cybersecurity education and course verification": [{ name: "The research initiative", how: "ongoing, backed by CERT-In", href: "#manuscripts" }],
};
export const interests: Interest[] = researchInterests.map((title) => ({ title, shows: SHOWS[title] ?? [] }));

export interface Passage { heading: string; text?: string; list?: readonly string[]; terms?: readonly { name: string; text: string }[] }
export interface Volume {
  id: string;
  title: string;
  status: string;
  passages: Passage[];
  /** Sections a full research record would have, and this one does not yet. */
  unwritten: string;
  references: { label: string; href: string }[];
}

const [scope, aim] = initiative.scope.split(/(?<=\.) /);

export const manuscript: Volume = {
  id: "initiative",
  title: initiative.name,
  status: "Ongoing",
  passages: [
    { heading: "Aim", text: aim },
    { heading: "Problem", text: detail("Problem") },
    { heading: "What we do", text: scope },
    { heading: "Approach", text: "The team checks course information against its source, and I developed AI Verify Agent to support that work." },
    { heading: "My role", text: `${initiative.role}. ${initiative.summary}` },
    { heading: "What we found and fixed", text: initiative.work },
    { heading: "Backing", text: "The initiative is backed by CERT-In. That is not a certification: CERT-In has not certified or endorsed AI Verify Agent." },
  ],
  unwritten: "Figures and publications. None are recorded yet, so none are claimed.",
  references: [{ label: "AI Verify Agent, the tool I developed for it", href: "#chamber" }],
};

export const notebook: Volume = {
  id: "agent",
  title: agent.title,
  status: agent.status,
  passages: [
    { heading: "Purpose", text: agent.summary },
    { heading: "Problem", text: detail("Problem") },
    { heading: "Verification approach", list: agent.steps },
    { heading: "Data processing", text: "Course lists are read from PDFs and spreadsheets, each linked page is opened, and details such as fees, duration and institute are drawn out so that they can be compared." },
    { heading: "AI and machine learning", text: "Text similarity measures how closely a record matches its page. An XGBoost classifier suggests a status, such as valid, outdated or broken link. When the first check finds a problem or is unsure, a language model compares the two again." },
    { heading: "Parts", terms: agent.inside!.parts },
    { heading: "My part", text: detail("My part") },
    { heading: "Tools", list: agent.techStack },
    { heading: "Evidence and results", text: "Still in development, with no accuracy figures published." },
    { heading: "Known limitations", text: `${detail("Limits")} Without a trained classifier, the first check falls back to rules.` },
  ],
  unwritten: "Measured results. They will be written here once there are some to report.",
  references: [{ label: "The public code on GitHub", href: agent.githubUrl! }],
};

const internship = role("daten-and-wissen");
export const placement = { title: internship.title, organisation: internship.organisation, tenure: internship.tenure, summary: internship.summary, duties: internship.duties ?? [] };

/** How far along each thing is. Kept apart on purpose. */
export const standing = [
  { kind: "Interests", means: "Subjects I want to go deeper into. Not findings.", holds: researchInterests, href: "#archives" },
  { kind: "Ongoing investigation", means: "Work that is under way.", holds: [`${initiative.name}, backed by CERT-In`], href: "#manuscripts" },
  { kind: "Research role", means: "A research position I hold.", holds: [`${internship.title}, ${internship.organisation}`], href: "#appointment" },
  { kind: "Experimental prototype", means: "In development, and not finished.", holds: [agent.title], href: "#chamber" },
  { kind: "Completed research", means: "Finished, with results to show.", holds: [], href: undefined },
] as const;
