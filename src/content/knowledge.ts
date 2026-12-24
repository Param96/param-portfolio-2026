import { achievement, BIO, credentials, education, initiative, researchInterests, roles } from "./profile";
import { projects } from "./projects";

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
    text: `Experience and leadership: ${role.title}, ${role.organisation}. Tenure: ${role.tenure}. ${role.summary}`,
  })),
  ...projects.map((project) => ({
    id: `project-${project.slug}`,
    category: "project",
    text: `Project: ${project.title}. How ${project.title} works, and what it is. Status: ${project.status}. ${project.summary} ${project.details.map((detail) => `${detail.label}: ${detail.text}`).join(" ")} Built with ${project.techStack.join(", ")}.`,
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
];
