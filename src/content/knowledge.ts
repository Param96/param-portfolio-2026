import { achievement, BIO, credentials, education, initiative, researchInterests, roles } from "./profile";
import { projects } from "./projects";
import { CURRENT_FOCUS, EXCITES, OPEN_FOR } from "./signal";
import { skillBranches } from "./skills";
import { INVESTIGATIONS, MACHINES, NOW } from "./workshop";
import { AUTHOR_EMAIL, SOCIAL_PROFILES } from "../lib/seo";

/** What the site's AI assistant knows. Run `npm run content:sync` after changing any content file. */
export const knowledge = [
  { id: "bio-param", category: "biography", text: `${BIO} Research interests: ${researchInterests.join(", ")}.` },
  {
    id: "education",
    category: "education",
    text: `Education: Param is studying for a ${education.degree} at ${education.institution}, a college. Expected graduation: ${education.expected}.`,
  },
  {
    id: "achievement-eraksha",
    category: "achievement",
    text: `Achievement and award: ${achievement.title} at ${achievement.event}, a hackathon.`,
  },
  {
    id: "research-initiative",
    category: "research",
    text: `Param's research: ${initiative.name}. His role is ${initiative.role}, ongoing. Param says: "${initiative.summary} ${initiative.scope}" CERT-In backs the initiative; it has not certified or endorsed AI Verify Agent.`,
  },
  ...roles.map((role) => ({
    id: `experience-${role.id}`,
    category: "experience",
    text: `Experience and leadership: ${role.title}, ${role.organisation}. Tenure: ${role.tenure}. ${[role.summary, ...(role.duties ?? [])].join(" ")}`,
  })),
  ...projects.map((project) => ({
    id: `project-${project.slug}`,
    category: "project",
    text: `Project: ${project.title}. How ${project.title} works, and what it is. Status: ${project.status}. ${project.summary} ${project.details.map((detail) => `${detail.label}: ${detail.text}`).join(" ")} Built with ${project.techStack.join(", ")}.`,
  })),
  {
    id: "ai-lab",
    category: "experiment",
    text: `AI Lab, the Nexus: Param's workshop, a page with ${INVESTIGATIONS.length} experiments of his own and what came of them: ${INVESTIGATIONS.map(({ title, origin }) => `${title} (${origin.toLowerCase()})`).join("; ")}. Also ${MACHINES.map(({ title }) => title).join(", ")}, a workbench and a logbook of his notes. Every finding is marked as measured, seen in the code or not tested.`,
  },
  {
    id: "lab-now",
    category: "experiment",
    text: `What Param is exploring now in the AI Lab, on the workbench: ${NOW.title}. ${NOW.text} ${NOW.caution}`,
  },
  ...MACHINES.map(({ id, title, about, honest }) => ({ id: `machine-${id}`, category: "experiment", text: `Lab machine: ${title}. ${about} How real it is: ${honest}` })),
  ...INVESTIGATIONS.map(({ id, title, question, why, origin, approach, tools, observed, worked, failed, learned, status, limits }) => ({
    id: `experiment-${id}`,
    category: "experiment",
    text: `Lab experiment by Param (${origin.toLowerCase()}): ${title}. ${question} ${why} Method: ${approach.join(" ")} Tools: ${tools.join(", ")}. Findings: ${observed.map(({ text, proof }) => `[${proof.toLowerCase()}] ${text}`).join(" ")} Worked: ${worked} Failed: ${failed} Lesson: ${learned} Status: ${status} Limits: ${limits}`,
  })),
  {
    id: "certifications",
    category: "certification",
    text: `Certifications and programmes completed: ${credentials.map((item) => [item.title, item.provider, item.date].filter(Boolean).join(", ")).join("; ")}.`,
  },
  {
    id: "skills",
    category: "skills",
    text: "Skills: Python, JavaScript, TypeScript, SQL, machine learning with XGBoost and PyTorch, React, Next.js, Node.js, FastAPI, REST APIs, databases, Git, Docker, team management and event coordination.",
  },
  {
    id: "skill-branches",
    category: "skills",
    text: `Skills he possesses, as listed on the site's skill tree. ${skillBranches.map((branch) => `${branch.title}: ${branch.skills.join(", ")}.`).join(" ")}`,
  },
  {
    // Everything here is already printed in the site's own footer and post office.
    id: "contact",
    category: "contact",
    text: `Contact and collaboration: to reach, contact, message, hire or collaborate with Param, write through the contact page of this site or email ${AUTHOR_EMAIL}. GitHub: ${SOCIAL_PROFILES.github}. LinkedIn: ${SOCIAL_PROFILES.linkedin}. Instagram: ${SOCIAL_PROFILES.instagram}. His résumé can be downloaded from the homepage.`,
  },
  {
    id: "open-for",
    category: "contact",
    text: `What Param is open for, as pinned on the noticeboard of the Contact page. Open for: ${OPEN_FOR.join(", ")}. What excites him: ${EXCITES.map(({ main, sub }) => `${main} (${sub})`).join("; ")}. Current focus: ${CURRENT_FOCUS.join(", ")}. This says what kind of work interests him. It does not say when he is free or what he will accept; only Param can answer that, through the contact form.`,
  },
];
