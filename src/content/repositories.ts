/**
 * How the Builder's Archives file Param's public GitHub repositories. Names, dates and numbers come from GitHub
 * (lib/github); only the filing is decided here, because the repositories have no topics to file them by.
 * A repository that is not listed is still shown: see `fileUnder` in lib/github/archive.ts.
 */
export const SHELVES = {
  ai: "AI and Machine Learning",
  research: "Research",
  web: "Full Stack Development",
  engineering: "Software Engineering",
  other: "Experiments and Other Projects",
} as const;
export type Shelf = keyof typeof SHELVES;

interface Filing {
  shelves: Shelf[];
  featured?: true;
  /** The project in content/projects.ts that this is the code for. */
  project?: string;
  /** Written after reading the code, for a repository that describes itself nowhere. */
  about?: string;
  /** Its README is not quoted: it is a page of pictures, or says nothing about the repository. */
  unquoted?: true;
}

export const FILING: Record<string, Filing> = {
  "AI-Verification-Agent": { shelves: ["ai", "research"], featured: true, project: "ai-verify-agent" },
  Jarvis: { shelves: ["ai"], featured: true, project: "jarvis" },
  "learning-agent": { shelves: ["ai", "web"], featured: true },
  "daily-bot": { shelves: ["engineering"], featured: true },
  "param-portfolio-2026": { shelves: ["web"], featured: true },
  "TensorTonic-Solutions": { shelves: ["ai"] },
  LeetCode: { shelves: ["engineering"] },
  LogisticsShippingRates: { shelves: ["engineering"], about: "A short Python script that works out a shipping cost from a weight and a rate.", unquoted: true },
  microfinance: { shelves: ["engineering"], about: "A shell script that works out simple interest from an amount, a yearly rate and a number of years.", unquoted: true },
  Param96: { shelves: ["other"], about: "The page shown at the top of Param's GitHub profile, and the scripts that draw it.", unquoted: true },
  learning: { shelves: ["other"], about: "Holds maintenance logs only, so far." },
  testrep: { shelves: ["other"], about: "A test repository, with a title and maintenance logs.", unquoted: true },
  testrepo: { shelves: ["other"], about: "A test repository, with a title and maintenance logs.", unquoted: true },
  "ai-ml-resources": { shelves: ["ai"] },
  "Prompt-Engineering-Guide": { shelves: ["ai"] },
  "oaqjp-final-project-emb-ai": { shelves: ["ai"] },
  "xrwvm-fullstack_developer_capstone": { shelves: ["web"] },
  dealer_evaluation_frontend: { shelves: ["web"] },
  "e-plantShopping": { shelves: ["web"] },
  expressBookReviews: { shelves: ["web"] },
  "gkpbt-css-circle": { shelves: ["web"] },
  "Centralized-repository-shipping_calculations": { shelves: ["engineering"] },
};
