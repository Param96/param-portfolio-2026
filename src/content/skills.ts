import FACTS from "../../content/facts.json";

/** The nine branches of the skill tree, in reading order. */
export interface SkillBranch {
  id: string;
  title: string;
  about: string;
  skills: string[];
}

/** The branches are painted in this order (world/journey/branches.ts). What hangs on them is edited in the admin area. */
export const BRANCH_IDS = ["ai", "softdev", "data", "aitools", "cloud", "lead", "business", "design", "research"] as const;
export const skillBranches: SkillBranch[] = BRANCH_IDS.map((id) => ({ id, ...FACTS.skills[id] }));
