import { create } from "zustand";
import { CONCEPTS, FORMULA, type ConceptId } from "@/content/workshop";
import { PATH, trace } from "./network";

/** Small things to find. None of them holds anything a visitor needs: that is all in plain sight. */
export const SECRETS = {
  robot: { title: "The robot’s diagnostics", hint: "The robot by the desk likes a tap on the head. Try it after dark, too.", text: "Self-test finished. Results below." },
  pool: { title: "The pool’s secret", hint: "Touch the water, and keep touching it.", text: "The rings meet, and for a moment they spell a question mark. The pool has always been better at questions." },
  constellation: { title: "The neural constellation", hint: "Over the pool, touch Data, then Learning, Memory, Reasoning and Intelligence.", text: "Five lights, one line. No single light knows anything much. It is the connections that do the thinking." },
  formula: { title: FORMULA.title, hint: "Two pages of this notebook are stuck together.", text: FORMULA.text },
  signal: { title: "The hidden signal", hint: "At night, something blinks that should not. Look at the observatory on the hill, or at the logbook’s terminal.", text: "Long and short, long and short. It is Morse code, and it says: KEEP ASKING." },
  fish: { title: "The curious fish", hint: "One fish in the pool follows a finger. Hold still for it.", text: "The orange one has decided that you are interesting." },
  heart: { title: "The heart of the Synthesis Box", hint: "Open the music box and press the light in the middle.", text: "Curiosity asks the question. Computation helps to look." },
} as const;
export type Secret = keyof typeof SECRETS;

/** What the robot says about itself. Every word of it is a joke, and none of it is a reading. */
export const DIAGNOSTICS = [
  ["Battery: full of optimism", "Left foot: squeaks, but in tune", "Sprout: watered, and taller than yesterday", "Purpose: carrying notes. Also tea", "Known faults: laughs at its own error messages"],
  ["Memory: remembers every birthday, forgets every umbrella", "Eyes: open", "Opinion of stairs: unchanged", "Requests: one more hat", "Known faults: thinks the pond is a very large screen"],
  ["Mood: curious", "Gears: all present. One is decorative", "Last lesson: tea goes before the experiment", "Friends: a frog, five fish, you", "Known faults: none it will admit to"],
] as const;
const ASLEEP = ["Status: charging", "Dreaming of: a very tidy cable drawer", "Please: do not press the sprout"] as const;

export interface Card { title: string; text: string; list?: readonly string[]; formula?: string; /** Where in the laboratory it leads. */ go?: { href: string; label: string; investigation?: string }; notebook?: true }
interface Lab {
  /** The experiment whose record is open on the floor. */
  chosen: string;
  pick: (investigation: string) => void;
  /** The note that is open, if any. */
  page: string | null;
  /** Opens a note. `trail` is the list it was picked from, for turning the pages. */
  read: (note: string | null, trail?: readonly string[]) => void;
  trail: readonly string[];
  /** What is written on the slip of paper at the foot of the scene, if anything. */
  card: Card | null;
  concept: ConceptId | null;
  found: Secret[];
  lit: ConceptId[];
  touch: (concept: ConceptId) => void;
  find: (secret: Secret) => void;
  diagnose: (asleep: boolean) => void;
  notebook: () => void;
  shut: () => void;
}

let reports = 0;
/** What is going on in the laboratory. It lasts as long as the visit, and none of it is stored. */
export const useLab = create<Lab>()((set, get) => ({
  chosen: "perfect", page: null, trail: [], card: null, concept: null, found: [], lit: [],
  pick: (chosen) => set({ chosen }),
  read: (page, trail) => set(trail ? { page, trail } : { page }),
  touch: (id) => {
    const lit = trace(get().lit, id);
    set({ concept: id });
    if (lit.length === PATH.length) { set({ lit: [] }); get().find("constellation"); return; }
    const { name, text, href, investigation, why } = CONCEPTS.find((concept) => concept.id === id)!;
    set({ lit, card: { title: name, text, go: { href, investigation, label: why } } });
  },
  find: (secret) => {
    const { title, text } = SECRETS[secret];
    // The music box says its own message, in its own panel.
    set(({ found, card }) => ({ card: secret === "heart" ? card : { title, text, formula: secret === "formula" ? FORMULA.line : undefined }, found: found.includes(secret) ? found : [...found, secret] }));
  },
  diagnose: (asleep) => {
    get().find("robot");
    set({ card: { title: SECRETS.robot.title, text: asleep ? "One eye opens. It checks that you are still curious, and goes back to charging." : SECRETS.robot.text, list: asleep ? ASLEEP : DIAGNOSTICS[reports++ % DIAGNOSTICS.length] } });
  },
  notebook: () => set({ card: { title: "The Researcher’s notebook", text: "Things in this room I cannot explain yet:", notebook: true } }),
  shut: () => set({ card: null, concept: null }),
}));
