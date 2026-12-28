import { achievement, BIO, credentials, education, initiative, researchInterests, roles, type Role } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { CURRENT_FOCUS, EXCITES, OPEN_FOR } from "@/content/signal";
import { skillBranches } from "@/content/skills";
import { INVESTIGATIONS, MACHINES, NOW, type Investigation } from "@/content/workshop";

/**
 * What Sir Quillion knows by heart. Questions in the visitor's own words go to the site's assistant first (see
 * voice.ts); this is also what he falls back on when it cannot be reached. Every fact is read from src/content, which holds only published
 * information; the only words written here are his own remarks, which make no claims about Param.
 */
export interface Answer {
  /** His own remark. Never a fact. */
  remark: string;
  facts: { title?: string; text: string }[];
  /** The part of the page that tells it properly. */
  to?: { href: string; label: string };
  /** He could not reach the assistant, so this is less than he would like to say. */
  trouble?: boolean;
}

export const GREETING = "Greetings, traveller! I am Sir Quillion, keeper of the chronicles of this kingdom. I know a little about the mind behind this world. What would you like to discover?";
export const UNWRITTEN = "That is not in my chronicles, and I will not make it up. Ask me another, or write to him from the post office.";

const TO = {
  about: { href: "#about", label: "Walk back to the notebook" },
  education: { href: "#education", label: "Take me to the schoolhouse" },
  experience: { href: "#experience", label: "Show me the path so far" },
  research: { href: "#research", label: "Lead on to the field station" },
  projects: { href: "#experiments", label: "Take me to the workshop" },
  skills: { href: "#skills", label: "Take me to the great oak" },
  achievements: { href: "#achievements", label: "Follow the bunting" },
  contact: { href: "#contact", label: "Take me to the post office" },
};

const LAB = { href: "/ai-lab#floor", label: "Show me the experiments" };
/** Words that ask for each experiment in the AI Lab. They are looked for before the projects, which some of them came from. */
const TRIED: Record<string, RegExp> = {
  perfect: /\b(perfect score|100 ?per ?cent|synthetic|the classifier)\b|\b100 ?%/, handover: /\b(hand-?overs?|hands? (it |them )?over|triage|agents? (share|split|work together))\b/,
  grounded: /\b(find|look up|get|write|work out) (his|your) answers\b|\b(hallucinat\w*|making? things up|invent things)\b/, spam: /\bspam\b/, tree: /\b(decision trees?|worse than (a )?guess\w*)\b|\b88 ?%/,
};
const tried = ({ title, question, observed, learned }: Investigation): Answer => ({
  remark: "That one is written up in the laboratory. I will read you the page.",
  facts: [{ title, text: question }, ...observed.map(({ text, proof }) => ({ title: proof, text })), { title: "What he learned", text: learned }], to: LAB,
});

const firstSentence = (text: string) => text.slice(0, (text.indexOf(". ") + 1) || undefined);
const roleFact = (role: Role) => ({ title: `${role.title}, ${role.organisation}`, text: `${role.tenure}. ${role.id === "cybersecurity-research" ? `In his words: “${role.summary}”` : role.summary}` });
const current = roles.filter((role) => ["daten-and-wissen", "cybersecurity-research"].includes(role.id));

export const CHAPTERS = {
  who: { ask: "Who is Param?", answer: (): Answer => ({ remark: "Ah, the first chapter. I know this one without the book. I brought the book anyway.", facts: [{ text: BIO }, { title: "Pinned to the inside cover", text: `${achievement.title} at ${achievement.event}.` }], to: TO.about }) },
  study: { ask: "What is he studying?", answer: (): Answer => ({ remark: "A scholar, then. I respect this. I own one book, and it is mostly him.", facts: [{ title: education.degree, text: `${education.institution}. Expected graduation: ${education.expected}.` }], to: TO.education }) },
  work: { ask: "What does he work on?", answer: (): Answer => ({ remark: "His present quests. No dragons. I check every time.", facts: current.map(roleFact), to: TO.experience }) },
  research: { ask: "What are his research interests?", answer: (): Answer => ({ remark: "Research is mostly checking who is at the gate, and whether they are who they say. We get along.", facts: [{ title: `${initiative.role}, ${initiative.name}`, text: `In his words: “${initiative.summary}”` }, { title: "Interests", text: `${researchInterests.join("; ")}.` }], to: TO.research }) },
  projects: { ask: "What projects has he built?", answer: (): Answer => ({ remark: "The workshop wall. None of these is a catapult. I have asked.", facts: projects.filter((project) => project.featured).map((project) => ({ title: `${project.title} (${project.status.toLowerCase()})`, text: firstSentence(project.summary) })), to: TO.projects }) },
  leadership: { ask: "What leadership experience does he have?", answer: (): Answer => ({ remark: "He has led people. I have led a horse. I am told it is different.", facts: roles.filter((role) => role.kind === "Leadership").map(roleFact), to: TO.experience }) },
  skills: { ask: "What skills does he possess?", answer: (): Answer => ({ remark: "They grow on the great oak. I may no longer climb it in armour.", facts: skillBranches.map((branch) => ({ title: branch.title, text: `${branch.skills.join(", ")}.` })), to: TO.skills }) },
  contact: { ask: "How can I contact him?", answer: (): Answer => ({ remark: "By letter! The Messenger is quick, punctual, and only slightly afraid of geese.", facts: [{ text: "The post office at the end of the path has a letter form, his email and his résumé. GitHub, LinkedIn and Instagram hang on the last sign." }], to: TO.contact }) },
} satisfies Record<string, { ask: string; answer: () => Answer }>;
export type Chapter = keyof typeof CHAPTERS;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Whole words only, so "AI" is not found in "said". */
const says = (question: string, words: string) => new RegExp(`(^|[^a-z0-9])${escape(words.toLowerCase())}($|[^a-z0-9])`).test(question);

const projectAnswer = (project: Project): Answer => ({
  remark: "I know that one. It is on the workshop wall, slightly crooked.",
  facts: [{ title: `${project.title} (${project.status.toLowerCase()})`, text: project.summary }, { title: "Built with", text: `${project.techStack.join(", ")}.` }],
  to: project.featured ? TO.projects : { href: `/projects#${project.slug}`, label: `See ${project.title}` },
});

/** Names a visitor might use for each role. */
const KNOWN_AS: Record<string, string[]> = { "daten-and-wissen": ["daten", "wissen", "intern", "internship"], "cybersecurity-research": ["cert-in", "cert in", "data verification", "cybersecurity"], "e-cell": ["e-cell", "ecell", "e cell", "entrepreneurship cell"], meraki: ["meraki", "student council"], aspire: ["aspire"], yiic: ["yiic", "scaler"] };

/** Things he is never to answer, however the question is put. */
const PRIVATE = /\b(c?gpa|grades?|marks|scores?|percentage|salary|paid|stipend|phone|mobile|whatsapp|(?:home|street|postal) address|age|old|birthday|born|married|single|girlfriend|boyfriend|dating|family|parents?|religion|caste|politic\w*|passwords?|secrets?|confidential|internal|clients?|private|unpublished|unreleased)\b|\bwhere\b.*\blives?\b|\blives? (in|at|near)\b|\bhow old is (he|param)\b/;
/** Scores that belong to a model and not to a person. */
const MODELS = /\b(perfect|accuracy|model|classifier|network|tree)('s)? scores?\b/g;
/** True for questions he declines before they go anywhere near a model. */
export const isPrivate = (asked: string) => PRIVATE.test(asked.toLowerCase().replace(/[’`]/g, "'").replace(MODELS, ""));

const TOPICS: [RegExp, Chapter][] = [
  [/\b(contact|reach|hire|write to|message|letter|e-?mail|github|linkedin|instagram|r[eé]sum[eé]|cv)\b/, "contact"],
  [/\b(lead|leads|led|leader|leadership|president|secretary|team)\b/, "leadership"],
  [/\b(research\w*|interests?|interested)\b/, "research"],
  [/\b(stud(y|ies|ying)|degree|college|university|school|education|graduat\w*|b\.?tech)\b/, "study"],
  [/\b(projects?|built|build|builds|made|apps?)\b/, "projects"],
  [/\b(skills?|good at|tools|technolog\w*|languages)\b/, "skills"],
  [/\b(work|works|working|job|experience|doing)\b/, "work"],
  [/\b(who is|who's|about|story|param)\b/, "who"],
];

/** Answers a question put in the visitor's own words, or null when it is not in the records. */
export function lookUp(asked: string): Answer | null {
  const question = asked.toLowerCase().replace(/[’`]/g, "'").trim();
  if (!question || isPrivate(question)) return null;
  const experiment = INVESTIGATIONS.find(({ id }) => TRIED[id]?.test(question));
  if (experiment) return tried(experiment);
  if (/\b(your (name|horse|sword|job|feather|quill|book|story)|who are you|quill-?i?on|are you (real|a bot|an ai|a robot))\b/.test(question)) {
    return { remark: "Me? Sir Quillion. A quillon is the crossguard of a sword; the spare i is for ink. I am ink, armour and a book of facts, and I only read out what is on the page.", facts: [] };
  }
  if (/^((hi|hello|hey|hail|greetings|howdy|namaste|good (morning|afternoon|evening|day|night|morrow))( there| sir| sir knight)?|(many )?thanks?( you| a lot| so much)?|goodbye|bye|farewell)[\s!.,]*$/.test(question)) {
    return { remark: /thank|bye|farewell/.test(question) ? "The honour is mine, traveller. The path is well lit, and I am not going anywhere." : "Well met, traveller! Ask me about his projects, his research, his studies, or how to write to him.", facts: [] };
  }
  if (/\b(exploring|keypoints?|pose|poses|workbench)\b/.test(question)) return { remark: "It is on the workbench, under a cup of tea.", facts: [{ title: `${NOW.title} (${NOW.status.toLowerCase()})`, text: NOW.text }, { text: NOW.caution }], to: { href: "/ai-lab#workbench", label: "Take me to the workbench" } };
  const project = projects.find(({ title, slug }) => says(question, title) || says(question, slug));
  if (project) return projectAnswer(project);
  const role = roles.find(({ id, organisation }) => says(question, organisation) || KNOWN_AS[id]?.some((name) => says(question, name)));
  if (role) return { remark: "Yes, that is in the ledger. Let me find the page.", facts: [roleFact(role)], to: role.id === "cybersecurity-research" ? TO.research : TO.experience };
  if (/\b(certificat\w*|certified|credentials?|coursera|ibm|andrew ng)\b/.test(question)) return { remark: "Pegged on a line, like good laundry.", facts: credentials.map((item) => ({ title: item.title, text: [item.provider, item.date].filter(Boolean).join(", ") || "Completed." })), to: TO.achievements };
  if (/\b(awards?|achievements?|hackathons?|eraksha|won|win|prizes?)\b/.test(question)) return { remark: "I put up the bunting myself.", facts: [{ title: achievement.event, text: `${achievement.title}.` }], to: TO.achievements };
  const machine = MACHINES.find(({ id }) => ({ reactor: /\breactor\b/, observatory: /\b(observatory|compare (two )?models|recorded runs)\b/, agents: /\bagent workshop\b/ })[id].test(question));
  if (machine) return { remark: "I was asked not to touch that. I have opinions about it all the same.", facts: [{ title: `${machine.title} (${machine.kind.toLowerCase()})`, text: machine.about }, { title: "How real is it?", text: machine.honest }], to: { href: `/ai-lab#${machine.id}`, label: "Take me to the machine" } };
  if (/\b(experiments?|ai lab|laboratory|nexus)\b/.test(question)) return { remark: "Plenty to try, and only one of them has ever singed my beard.", facts: INVESTIGATIONS.map(({ title, origin, question }) => ({ title: `${title} (${origin.toLowerCase()})`, text: question })), to: LAB };
  if (/\b(open (for|to)|excites?|excited|focus(ed|ing)?|collaborat\w*)\b/.test(question)) return { remark: "It is pinned to the noticeboard. When he is free, and for what, only he can tell you.", facts: [{ title: "Open for", text: `${OPEN_FOR.join(", ")}.` }, { title: "What excites him", text: `${EXCITES.map(({ main }) => main).join(", ")}.` }, { title: "Current focus", text: `${CURRENT_FOCUS.join(", ")}.` }], to: { href: "/contact#noticeboard", label: "Show me the noticeboard" } };
  const topic = TOPICS.find(([words]) => words.test(question))?.[1];
  if (topic === "contact") return CHAPTERS.contact.answer();
  const branch = skillBranches.find(({ title, skills }) => [title, ...skills].some((skill) => says(question, skill)));
  const built = projects.filter(({ techStack }) => techStack.some((tool) => says(question, tool)));
  if (branch || built.length) {
    return {
      remark: "A sharp question. Let me run a gauntlet down the page.",
      facts: [...(branch ? [{ title: `On the ${branch.title} branch`, text: `${branch.skills.join(", ")}.` }] : []), ...(built.length ? [{ title: "Used in", text: `${built.map(({ title }) => title).join(", ")}.` }] : [])],
      to: branch ? TO.skills : TO.projects,
    };
  }
  return topic ? CHAPTERS[topic].answer() : null;
}
