import { BEGINS, HOUR_SCRIPT } from "./hours";

/** The large painting behind each world's first screen: the wide one, the one for tall screens, anything else as large in front of it, and lighter copies of the last two for a phone held upright. */
export const SCENES: Record<string, readonly [wide: string, tall: string, near?: string, slim?: string, slimNear?: string]> = {
  "/": ["wide", "tall", "tree", "slim", "bough"], "/projects": ["yard", "yardtall"], "/research": ["nave", "navetall"], "/ai-lab": ["nexus", "nexustall"],
  "/blog": ["woods", "woodstall"], "/contact": ["outpost", "outposttall", "coping"], "/privacy": ["study", "study"], "/terms": ["archive", "archive"],
};

/** The paintings this screen shows, by the same proportions as world.css. Also sent to the browser as text, so it may use nothing from outside. */
function choose(scene: readonly (string | undefined)[]) {
  const shape = innerWidth / Math.max(innerHeight, 620);
  return shape <= 0.625 && scene[3] ? [scene[3], scene[4]] : [scene[shape <= 1 ? 1 : 0], scene[2]];
}

/** Asks for a world's painting before the visitor gets there. */
export function fetchScene(path: string): void {
  const scene = SCENES[path], time = document.documentElement.dataset.theme ?? BEGINS[0][0];
  if (scene) for (const name of choose(scene)) if (name) new Image().src = `/world/${name}-${time}.webp`;
}

/**
 * Lays out the whole homepage for anyone sent to a place on it, by the address or by a link (journey.css). Coming by the address,
 * they are shown to it again once the lettering has arrived and the lines have settled, unless they have moved on by themselves.
 */
const WHOLE_SCRIPT = `(function(r){if(location.hash){r.dataset.whole="";var moved=false;["wheel","touchstart","keydown","pointerdown"].forEach(function(n){addEventListener(n,function(){moved=true},{once:true,passive:true})});addEventListener("load",function(){document.fonts.ready.then(function(){setTimeout(function(){var e=document.getElementById(location.hash.slice(1));if(e&&!moved)e.scrollIntoView()},300)})})}document.addEventListener("click",function(e){if(e.target.closest&&e.target.closest('a[href*="#"]'))r.dataset.whole=""},true)})(document.documentElement)`;

/** Runs before the first paint: sets the hour, then asks for the painting it calls for, which the browser would otherwise only find after the stylesheets. */
export const ARRIVAL_SCRIPT = `${HOUR_SCRIPT};${WHOLE_SCRIPT};(function(s){s&&(${choose})(s).forEach(function(n){if(!n)return;var l=document.createElement("link");l.rel="preload";l.as="image";l.fetchPriority="high";l.href="/world/"+n+"-"+document.documentElement.dataset.theme+".webp";document.head.appendChild(l)})})(${JSON.stringify(SCENES)}[location.pathname])`;
