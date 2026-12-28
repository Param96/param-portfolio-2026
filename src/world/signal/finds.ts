import { create } from "zustand";

/** Small things to find on the hill. All of it is make-believe about the outpost: none of it is a message from Param, and none is needed to send him one. */
export const FINDS = {
  tower: { title: "The next tower answers", hint: "The tower has a lamp. Someone ought to try it.", text: "“Somewhere beyond these hills, a new connection begins.”" },
  letter: { title: "The letter behind the noticeboard", hint: "Something is tucked behind the noticeboard.", text: "It was never collected. “Dear whoever finds this: the best messages are the ones you nearly did not send.”" },
  owl: { title: "The owl’s message", hint: "After dark, an owl sits in the apple tree with a note.", text: "It drops the note and looks away, as if by accident. “Who? You. When? Whenever you are ready.”" },
  mark: { title: "The mark on the tower", hint: "One stone by the tower door has something carved in it.", text: "A lamp with six rays. It is the sign for “message received”, from before there were words for it. Every tower on these hills has one." },
  envelope: { title: "An odd envelope", hint: "The postbox rattles now and then.", text: "Addressed to “The Moon, second window from the left”. Three stamps, all of them drawn on. The Messenger says it goes out every month." },
  crystal: { title: "The listening crystal", hint: "The crystal hums if you touch it.", text: "It hums one low note and goes quiet. It has never repeated a word anybody told it." },
  telephone: { title: "The telephone", hint: "Nobody has tried the telephone.", text: "A click, a hum, and a very old voice: “Connecting you to the writing desk. Please hold your quill.”", go: { href: "#message", label: "Go to the writing desk" } },
  moonlit: { title: "Written in moon-ink", hint: "One letter in the grass can only be read at night.", text: "By day the page is blank. By moonlight it says: “You are up late too, then. So is the lamp.”" },
} as const satisfies Record<string, { title: string; hint: string; text: string; go?: { href: string; label: string } }>;
export type Find = keyof typeof FINDS;

interface Outpost {
  /** What is written on the slip of paper at the foot of the scene. "list" is the page of hints. */
  card: Find | "list" | null;
  found: Find[];
  /** When the tower was last lit, by performance.now(). */
  flared: number;
  find: (what: Find) => void;
  flare: () => void;
  list: () => void;
  shut: () => void;
}
/** What a visitor has come across. It lasts as long as the visit, and none of it is stored. */
export const useOutpost = create<Outpost>()((set, get) => ({
  card: null, found: [], flared: 0,
  find: (what) => set(({ found }) => ({ card: what, found: found.includes(what) ? found : [...found, what] })),
  flare: () => { set({ flared: performance.now() }); get().find("tower"); },
  list: () => set({ card: "list" }),
  shut: () => set({ card: null }),
}));
