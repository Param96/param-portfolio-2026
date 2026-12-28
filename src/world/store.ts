import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Perspective = "recruiter" | "researcher" | "collaborator" | "explorer";

/** Optional, and only ever chosen in the music box's settings. Each offers a good place to start; none hides anything. */
export const PERSPECTIVES: Record<Perspective, { name: string; start: string; href: string }> = {
  recruiter: { name: "Recruiting", start: "Start with experience", href: "/#experience" },
  researcher: { name: "Researching", start: "Start with the research notes", href: "/research" },
  collaborator: { name: "Building", start: "Start in the workshop", href: "/#experiments" },
  explorer: { name: "Just curious", start: "Start anywhere. Here, for instance", href: "/#about" },
};

/** Things to find in the clearing, with the hint shown until they are found. */
export const DISCOVERIES = {
  reader: { name: "The reader under the tree", hint: "Someone is halfway through a chapter." },
  explorer: { name: "The Explorer", hint: "Someone keeps crossing the same bridge." },
  researcher: { name: "The Researcher", hint: "Somebody is interviewing a flower." },
  dog: { name: "A very good dog", hint: "Golden, warm, and possibly asleep." },
  hut: { name: "The hut with the light on", hint: "Knock. It is polite." },
  fieldbook: { name: "The field book", hint: "A book on a tree stump, further down the path." },
  lantern: { name: "The desk lantern", hint: "It comes on by itself after dark. It takes requests, too." },
  keeper: { name: "Sir Quillion", hint: "Someone at the castle knows the whole story." },
  bough: { name: "The one on the bough", hint: "It sings by day and stares by night." },
} as const;
export type Discovery = keyof typeof DISCOVERIES;
/** The ones who live in the clearing itself. */
export type Resident = Exclude<Discovery, "fieldbook" | "lantern" | "keeper">;

interface WorldState {
  perspective: Perspective | null;
  choose: (perspective: Perspective | null) => void;
  found: Discovery[];
  discover: (id: Discovery) => void;
  calm: boolean;
  setCalm: (calm: boolean) => void;
  /** Everything at about half speed, with fewer small creatures about. */
  gentle: boolean;
  setPace: (pace: "lively" | "gentle" | "still") => void;
}

export const useWorldStore = create<WorldState>()(
  persist(
    (set) => ({
      perspective: null,
      choose: (perspective) => set({ perspective }),
      found: [],
      discover: (id) => set((state) => (state.found.includes(id) ? state : { found: [...state.found, id] })),
      calm: false,
      setCalm: (calm) => set({ calm }),
      gentle: false,
      setPace: (pace) => set((state) => ({ calm: pace === "still", gentle: pace === "still" ? state.gentle : pace === "gentle" })),
    }),
    {
      name: "unfolding-mind",
      // Read after hydration (see HomeHero) so server and client markup agree.
      skipHydration: true,
      partialize: ({ perspective, found, calm, gentle }) => ({ perspective, found, calm, gentle }),
    },
  ),
);
