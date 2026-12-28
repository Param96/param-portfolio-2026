import PROJECTS from "../../content/projects.json";

export interface ProjectDetail {
  label: string;
  text: string;
}

export interface Project {
  slug: string;
  title: string;
  category: "AI/ML" | "Full Stack" | "Cybersecurity";
  status: string;
  summary: string;
  details: ProjectDetail[];
  /** How it works, in order. Drawn as a diagram when there is no screenshot; empty means no visual. */
  steps: string[];
  techStack: string[];
  /** A closer look, part by part. Each part was checked against `source`, not copied from a README. */
  inside?: { source: string; parts: { name: string; text: string }[] };
  image?: { src: string; alt: string; width?: number; height?: number };
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

/**
 * Written in the admin area and kept in content/projects.json. Himdrishti was checked against its code, not its README,
 * whose accuracy figure comes from synthetic labels; its repository is private, so it has no link.
 */
export const projects = PROJECTS as Project[];
