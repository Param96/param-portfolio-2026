import { create } from "zustand";

/** Small things to find in the clearing. All of it is make-believe about the forest: none is an article, and none is needed to read one. */
export const FINDINGS = {
  bottle: { title: "A bottle in the stream", hint: "Something is bobbing under the little bridge.", text: "The note inside has run, all but one line: “If you can read this, it floated.”" },
  scroll: { title: "The fox’s scroll", hint: "The fox is carrying something. Ask nicely.", text: "It lets go, eventually. The scroll is a map of every warm place in the forest. The campfire is circled twice." },
  constellation: { title: "The Open Book", hint: "After dark, five fireflies hold still. Touch each of them.", text: "Five lights and four lines: an open book. The Storyteller says it only appears for people who are still up reading." },
  book: { title: "A book behind the books", hint: "One book on the outdoor shelf does not sit straight.", text: "It has no title and no words. Someone has pencilled inside the cover: “Kept empty on purpose. The next one has to go somewhere.”" },
  owl: { title: "The owl’s opinion", hint: "Knock on the hollow in the great tree. Then knock again, and once more.", text: "One eye opens. “It is ‘whom’,” says the owl, and goes back in." },
  note: { title: "A note on the cottage door", hint: "The Storyteller is out. There is a note on the door.", text: "“Gone to the fire. Kettle is on. If you have a story, bring it; if you do not, bring a cup.”" },
  passage: { title: "The round door", hint: "There is a door behind the cottage that no map shows.", text: "It smells of moss and old paper. The tunnel comes up under a staircase in the Ancient Library.", go: { href: "/research", label: "Go through to the library" } },
} as const satisfies Record<string, { title: string; hint: string; text: string; go?: { href: string; label: string } }>;
export type Finding = keyof typeof FINDINGS;
const KNOCKS = 3;
/** The five that hold still, by day's end. */
export const LIGHTS = 5;

interface Haven {
  /** What is written on the slip of paper at the foot of the scene. "list" is the page of hints. */
  card: Finding | "list" | null;
  found: Finding[]; lit: number[]; knocks: number;
  find: (what: Finding) => void;
  light: (which: number) => void;
  knock: () => void;
  list: () => void;
  shut: () => void;
}
/** What a visitor has come across. It lasts as long as the visit, and none of it is stored. */
export const useHaven = create<Haven>()((set, get) => ({
  card: null, found: [], lit: [], knocks: 0,
  find: (what) => set(({ found }) => ({ card: what, found: found.includes(what) ? found : [...found, what] })),
  light: (which) => {
    const lit = get().lit.includes(which) ? get().lit : [...get().lit, which];
    set({ lit });
    if (lit.length === LIGHTS) get().find("constellation");
  },
  knock: () => {
    const knocks = get().knocks + 1;
    set({ knocks: knocks % KNOCKS });
    if (knocks >= KNOCKS) get().find("owl");
  },
  list: () => set({ card: "list" }),
  shut: () => set({ card: null }),
}));
