import type { Who } from "../behaviour/day";

/**
 * The night shift. One spirit to a building, each with its own reason to be there and its own way
 * of moving. Meadow fiction only: nothing here is a claim about Param or his work.
 */
export type Spirit = Extract<Who, "warden" | "archivist" | "hoot" | "wisp" | "lodger" | "undine" | "droplet" | "sprig" | "prism">;

interface Haunting {
  name: string;
  /** What the button says to someone who cannot see the spirit. */
  label: string;
  why: string;
  lines: readonly string[];
  /** Leaves when somebody comes close, and drifts back afterwards. */
  shy?: boolean;
  /**
   * Where it is at `t` seconds, in its own widths from where it stands, with how solid it looks.
   * It drifts towards this point, so changing from one path to another is never a jump.
   */
  path: (t: number, doing: string) => { x: number; y: number; solid: number; face?: number };
}

const { sin, cos } = Math;
export const HAUNTINGS: Record<Spirit, Haunting> = {
  // Rounds the great keep with a lantern, fading as it goes behind.
  warden: {
    name: "The Old Warden", label: "The Old Warden, a spirit circling the castle", why: "Locked up every night for three hundred years, and sees no reason to stop.",
    lines: ["All doors locked. I checked them by walking through.", "The knights sleep. I have the night. We never meet.", "Three hundred years, and nobody has returned the spare key."],
    path: (t, doing) =>
      doing === "circling" ? { x: cos(t * 0.3) * 3.1, y: sin(t * 0.3) * 0.5 - 0.1, solid: sin(t * 0.3) < -0.25 ? 0.3 : 0.92, face: sin(t * 0.3) > 0 ? -1 : 1 }
      : doing === "observing" ? { x: -0.95 + sin(t * 0.5) * 0.12, y: 0.35 + sin(t * 1.1) * 0.05, solid: 0.95, face: sin(t * 0.4) > 0 ? 1 : -1 }
      : { x: sin(t * 0.22) * 2, y: -0.55 + sin(t * 0.7) * 0.16, solid: 0.85, face: cos(t * 0.22) > 0 ? 1 : -1 },
  },
  // Reads along the fallen stone, then drifts in a figure of eight through the arch.
  archivist: {
    name: "The Archivist", label: "The Archivist, a spirit in the ruined library", why: "The library fell. The overdue books did not stop being overdue.",
    lines: ["Shh. This was the reading room.", "Everything written here is still true. I check it nightly.", "One book is late. By nine hundred years. I am patient."],
    path: (t, doing) => (doing === "observing" ? { x: sin(t * 0.6) * 0.34, y: 0.5 + sin(t * 1.4) * 0.03, solid: 0.95, face: cos(t * 0.6) > 0 ? 1 : -1 } : { x: sin(t * 0.34) * 1.05, y: -0.1 + sin(t * 0.68) * 0.42, solid: 0.7 + cos(t * 0.34) * 0.2, face: cos(t * 0.34) > 0 ? 1 : -1 }),
  },
  // Sits on the lookout's rail, and now and then takes one silent turn around the roof.
  hoot: {
    name: "Hoot", label: "Hoot, a small owl spirit on the watchtower", why: "Took over the watch when the last lookout moved to the city.",
    lines: ["Who? ...Just checking.", "I see the whole path from here. You took the long way.", "Nothing to report. I report it hourly."],
    path: (t, doing) => (doing === "circling" ? { x: sin(t * 0.7) * 2.2, y: -0.9 + cos(t * 0.7) * 0.7, solid: cos(t * 0.7) < -0.4 ? 0.45 : 0.95, face: cos(t * 0.7) > 0 ? 1 : -1 } : { x: 0, y: sin(t * 1.2) * 0.02, solid: 0.95, face: sin(t * 0.3) > 0 ? 1 : -1 }),
  },
  // Wanders with the fireflies over the water. Goes out if you come near.
  wisp: {
    name: "The Wisp", label: "A shy wisp above the bridge", why: "Lights the crossing for anyone who does not look straight at it.", shy: true,
    lines: ["(it goes out, politely)", "(something small and bright says: mind the edge)", "(it was following a firefly. It will be back)"],
    path: (t, doing) => (doing === "circling" ? { x: cos(t * 0.55) * 2.4, y: sin(t * 0.55) * 1.1, solid: 0.9 } : { x: sin(t * 0.31) * 4.2 + sin(t * 0.83) * 0.8, y: sin(t * 0.47) * 1.2 + cos(t * 1.1) * 0.3, solid: 0.72 + sin(t * 1.7) * 0.2 }),
  },
  // Watches from the window of the keep, ducks, and sometimes comes out for air.
  lodger: {
    name: "The Lodger", label: "The Lodger, a small ghost at the window of the keep", why: "Came for one night. Liked the view.",
    lines: ["Oh! A visitor. Quick, look normal.", "I only came to ask about the room.", "Boo. Sorry. Reflex."],
    path: (t, doing) => (doing === "observing" ? { x: sin(t * 0.5) * 0.12, y: sin(t * 0.37) > 0.82 ? 0.55 : sin(t * 1.05) * 0.05, solid: sin(t * 0.37) > 0.82 ? 0 : 0.95 } : { x: sin(t * 0.28) * 1.7, y: -0.5 + sin(t * 0.8) * 0.3, solid: 0.88, face: cos(t * 0.28) > 0 ? 1 : -1 }),
  },
  // Rises out of the glowing pool once the lamps are out, and combs the light through the water.
  undine: {
    name: "The Undine", label: "The Undine, a water spirit over the pool", why: "The pool remembers every question dropped into it, and somebody has to sort them.",
    lines: ["Every question makes a ring. I count them after dark.", "The researcher sleeps. The water keeps thinking.", "Drop another one in. I like the hard ones."],
    path: (t, doing) =>
      doing === "circling" ? { x: cos(t * 0.24) * 2.3, y: sin(t * 0.24) * 0.42, solid: sin(t * 0.24) < -0.3 ? 0.5 : 0.92, face: sin(t * 0.24) > 0 ? -1 : 1 }
      : doing === "observing" ? { x: sin(t * 0.4) * 0.2, y: 0.12 + sin(t * 1.2) * 0.05, solid: 0.95, face: sin(t * 0.4) > 0 ? 1 : -1 }
      : { x: sin(t * 0.2) * 1.7, y: -0.2 + sin(t * 0.8) * 0.12, solid: 0.85, face: cos(t * 0.2) > 0 ? 1 : -1 },
  },
  // Too small to be a wave, too curious to stay in the waterfall.
  // Peeps from behind the roots of the great tree, and ducks when it is looked at.
  sprig: {
    name: "Sprig", label: "Sprig, a small forest spirit", why: "Collects the words people drop while they are reading.",
    lines: ["(offers you a leaf)", "(has read the last page first)", "(shh: the fox is listening too)"], shy: true,
    path: (t, doing) => (doing === "floating" ? { x: sin(t * 0.3) * 1.1, y: -0.35 + sin(t * 1.1) * 0.12, solid: 0.9 } : { x: sin(t * 0.21) * 0.3, y: Math.max(-0.2, sin(t * 0.5) * 0.24), solid: 0.88 }),
  },
  // Lives in the crystal and comes out to see who is writing so late.
  prism: {
    name: "Prism", label: "Prism, a spirit of the listening crystal", why: "Keeps every hum the crystal has ever heard, and none of the words.",
    lines: ["(hums the last thing you were thinking, slightly flat)", "I never repeat words. Only weather.", "The next hill says hello. I think. It was mostly blinking."],
    path: (t, doing) =>
      doing === "circling" ? { x: cos(t * 0.45) * 1.5, y: sin(t * 0.45) * 0.4 - 0.2, solid: sin(t * 0.45) < -0.3 ? 0.5 : 0.92, face: sin(t * 0.45) > 0 ? -1 : 1 }
      : { x: sin(t * 0.3) * 0.5, y: -0.3 + sin(t * 0.9) * 0.14, solid: 0.88, face: cos(t * 0.3) > 0 ? 1 : -1 },
  },
  droplet: {
    name: "The Droplet", label: "A shy droplet by the waterfall", why: "Fell off the waterfall years ago and has not decided where to land.", shy: true,
    lines: ["(plip)", "(it pretends to be a raindrop)", "(very quietly: is this the way to the sea?)"],
    path: (t, doing) => (doing === "circling" ? { x: cos(t * 0.5) * 1.5, y: sin(t * 0.5) * 0.9, solid: 0.9 } : { x: sin(t * 0.33) * 2, y: Math.abs(sin(t * 0.9)) * -1.1, solid: 0.8 }),
  },
};
