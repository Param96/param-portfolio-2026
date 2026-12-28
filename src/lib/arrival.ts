import { BEGINS, HOUR_SCRIPT } from "./hours";

/** The large painting behind each world's first screen: the wide one, the one for tall screens, and anything else as large in front of it. */
export const SCENES: Record<string, readonly [wide: string, tall: string, near?: string]> = {
  "/": ["wide", "tall", "tree"], "/projects": ["yard", "yardtall"], "/research": ["nave", "navetall"], "/ai-lab": ["nexus", "nexustall"],
  "/blog": ["woods", "woodstall"], "/contact": ["outpost", "outposttall", "coping"], "/privacy": ["study", "study"], "/terms": ["archive", "archive"],
};

const isTall = () => innerWidth <= Math.max(innerHeight, 620);

/** Asks for a world's painting before the visitor gets there. */
export function fetchScene(path: string): void {
  const scene = SCENES[path], time = document.documentElement.dataset.theme ?? BEGINS[0][0];
  if (scene) for (const name of [scene[isTall() ? 1 : 0], scene[2]]) if (name) new Image().src = `/world/${name}-${time}.webp`;
}

/** Runs before the first paint: sets the hour, then asks for the painting it calls for, which the browser would otherwise only find after the stylesheets. */
export const ARRIVAL_SCRIPT = `${HOUR_SCRIPT};(function(s){s&&[s[innerWidth<=Math.max(innerHeight,620)?1:0],s[2]].forEach(function(n){if(!n)return;var l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.href="/world/"+n+"-"+document.documentElement.dataset.theme+".webp";document.head.appendChild(l)})})(${JSON.stringify(SCENES)}[location.pathname])`;
