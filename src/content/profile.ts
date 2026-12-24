/**
 * The one place for facts about Param. Pages, SEO data, seed scripts and the
 * assistant's knowledge files all read from here.
 *
 * This repository is public: do not add anything that is not approved for publishing.
 */

export const COLLEGE = "SVKM's Shri Bhagubhai Mafatlal Polytechnic and College of Engineering";
export const HEADLINE = "Computer Science Student, AI/ML & Research";
export const BIO =
  "Param Patel is a Computer Science student focused on AI, machine learning and research, who also builds the software around them.";

export const education = {
  degree: "Bachelor of Technology (B.Tech) in Computer Science and Engineering",
  institution: COLLEGE,
  expected: "2028",
};

export const achievement = {
  title: "Top 10 among 1,100+ finalists",
  event: "eRaksha",
};

export interface Role {
  id: string;
  title: string;
  organisation: string;
  tenure: string;
  summary: string;
}

export const initiative = {
  name: "Cybersecurity Course Research Initiative",
  role: "Data Verification Team Lead",
  summary:
    "I lead data verification in a cybersecurity course research initiative backed by CERT-In, the Indian Computer Emergency Response Team.",
  scope:
    "We research, evaluate and verify free and paid courses from different platforms and providers, across cybersecurity domains and from beginner to advanced level. The aim is to make cybersecurity education information more reliable.",
};

export const roles: Role[] = [
  {
    id: "cybersecurity-research",
    title: initiative.role,
    organisation: initiative.name,
    tenure: "Ongoing",
    summary:
      "I lead data verification in a cybersecurity course research initiative backed by CERT-In. The team checks course information against its source and developed AI Verify Agent to support that work.",
  },
  {
    id: "e-cell",
    title: "Founding President",
    organisation: `E-Cell, ${COLLEGE}`,
    tenure: "1 year 4 months, as of December 2026",
    summary:
      "Founded and led the college's Entrepreneurship Cell. Built and managed its team, planned and ran entrepreneurship events, and worked with external collaborators.",
  },
  {
    id: "meraki",
    title: "General Secretary",
    organisation: `Meraki Student Council, ${COLLEGE}`,
    tenure: "6 months, currently serving as of December 2026",
    summary:
      "Represent students and coordinate between student representatives, committees and the college administration. Help plan and run events and student initiatives.",
  },
  {
    id: "yiic",
    title: "Young Innovators Internship Challenge (YIIC 2.0)",
    organisation: "Scaler School of Technology",
    tenure: "Completed",
    summary: "Completed the programme, exploring AI tools and digital marketing.",
  },
];

export interface Credential {
  title: string;
  provider?: string;
  date?: string;
}

/** Completed only. Add a provider, date or link once a certificate confirms it. */
export const credentials: Credential[] = [
  { title: "IBM Full Stack Software Developer", provider: "IBM, on Coursera", date: "June 2025" },
  { title: "Machine Learning Specialization", provider: "Taught by Andrew Ng" },
  { title: "Aspire Leaders Program" },
  { title: "YIIC 2.0", provider: "Scaler School of Technology" },
];

export const researchInterests = [
  "Artificial intelligence",
  "Machine learning",
  "Computer vision",
  "AI-based educational data verification",
  "Cybersecurity education and course verification",
];
