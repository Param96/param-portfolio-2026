export interface Experience {
  id: string;
  role: string;
  company: string;
  companyShort: string;
  description: string;
  skills: string[];
  highlights: string[];
  accentColor: string;
}

export const experiences: Experience[] = [
  {
    id: "yiic-scaler",
    role: "Intern",
    company: "YIIC 2.0 — Powered by Scaler School of Technology",
    companyShort: "Scaler",
    description:
      "Completed an internship under YIIC 2.0 powered by Scaler School of Technology, gaining exposure to startup ecosystems, software development workflows, AI productivity tools, and practical technology-driven problem solving.",
    skills: [
      "Node.js Development",
      "AI Productivity Tools",
      "Startup Workflows",
      "Technical Collaboration",
      "Marketing Fundamentals",
      "Product-Oriented Thinking",
      "Software Development Practices",
    ],
    highlights: [
      "Startup ecosystem exposure",
      "Technical adaptability",
      "Interdisciplinary learning",
      "Engineering + business understanding",
    ],
    accentColor: "from-emerald-500 to-teal-500",
  },
];

export interface ResearchProject {
  id: string;
  title: string;
  role: string;
  roleBadge: string;
  category: string;
  description: string;
  objectives: string[];
  domains: string[];
  responsibilities: string[];
  techAreas: string[];
  status: string;
  accentColor: string;
}

export const researchProjects: ResearchProject[] = [
  {
    id: "cybersecurity-research",
    title: "Cybersecurity Course Research Initiative",
    role: "Data Verification Team Lead",
    roleBadge: "Data Verification Team Lead",
    category: "Cybersecurity + Data Analysis + Educational Intelligence Systems",
    description:
      "Served as Data Verification Team Lead in a cybersecurity course research initiative backed by CERT-In, the Indian Computer Emergency Response Team. The initiative researches, evaluates and verifies free and paid courses from different platforms and providers, across cybersecurity domains and from beginner to advanced level. The aim is more reliable course information for learners. The team developed AI Verify Agent, a prototype that supports course verification, as part of the initiative.",
    objectives: [
      "Analyze cybersecurity educational datasets",
      "Verify and validate course information",
      "Organize cybersecurity learning resources",
      "Improve accessibility of cybersecurity education",
      "Build intelligent verification workflows",
      "Create a structured cybersecurity learning ecosystem",
    ],
    domains: [
      "Network Security",
      "Ethical Hacking",
      "Cloud Security",
      "Web Security",
      "Malware Analysis",
      "Cryptography",
      "Digital Forensics",
      "Cyber Threat Intelligence",
      "Application Security",
      "SOC & SIEM",
      "Penetration Testing",
    ],
    responsibilities: [
      "Led the data verification team",
      "Managing educational data workflows",
      "Designing verification processes",
      "Organizing cybersecurity course datasets",
      "Contributing to intelligent automation systems",
      "Research coordination and analysis",
    ],
    techAreas: [
      "Data Analysis",
      "Machine Learning",
      "Intelligent Verification Systems",
      "Automation Pipelines",
      "AI-Assisted Research",
      "Educational Intelligence Systems",
    ],
    status: "Active Research",
    accentColor: "from-red-500 to-orange-500",
  },
];
