import { create } from "zustand";
import type { Archive } from "@/lib/github/archive";
import type { Answer, Chapter } from "../kingdom/story";
import type { Page } from "./pages";

export interface Turn { id: number; question?: string; answer: Answer | null }

/** The repository records, while a page that has them is open. */
export interface Shelves { archive: Archive; open: (name: string) => void }

/** A click this soon after the chat closes is the tail of the one that closed it. */
const SETTLE_MS = 400;

interface QuillionState {
  /** The spot whose invitation is showing. He only ever invites from one place at a time. */
  inviting: string | null;
  /** Set once an invitation has been answered or dismissed. After that he waits to be spoken to. */
  quiet: boolean;
  /** Spots where he has already spoken first. */
  met: string[];
  /** The spot the chat was opened from, while it is open. */
  talking: string | null;
  closedAt: number;
  /** The conversation. It outlives the panel and the page, but not the visit. */
  turns: Turn[];
  /** The page the last thing was said on. */
  last: Page | null;
  read: Chapter[];
  shelves: Shelves | null;

  /** Somebody has come near. Returns whether he speaks up. */
  approach: (spot: string) => boolean;
  /** Somebody spoke to him, so he always answers. Returns false for a stray click. */
  call: (spot: string) => boolean;
  dismiss: () => void;
  leave: (spot: string) => void;
  talk: (spot: string) => void;
  /** Opens the chat from somewhere he is not standing, with a question already asked. */
  inquire: (question: string) => void;
  /** That question, until the chat has taken it. */
  brought: string;
  close: () => void;
  say: (turn: Omit<Turn, "id">, page: Page) => number;
  settle: (id: number, answer: Answer) => void;
}

let next = 1;
export const useQuillion = create<QuillionState>()((set, get) => ({
  inviting: null, quiet: false, met: [], talking: null, closedAt: -Infinity, turns: [], last: null, read: [], shelves: null, brought: "",

  approach: (spot) => {
    const { quiet, met, talking, inviting } = get();
    if (quiet || talking || inviting || met.includes(spot)) return false;
    set({ inviting: spot, met: [...met, spot] });
    return true;
  },
  call: (spot) => {
    if (get().talking || performance.now() - get().closedAt < SETTLE_MS) return false;
    set({ inviting: spot });
    return true;
  },
  dismiss: () => set({ inviting: null, quiet: true }),
  leave: (spot) => { if (get().inviting === spot) set({ inviting: null }); },
  talk: (spot) => set({ talking: spot, inviting: null, quiet: true }),
  inquire: (question) => { get().talk("terminal"); set({ brought: question.slice(0, 200) }); },
  close: () => set({ talking: null, closedAt: performance.now() }),
  say: (turn, page) => {
    const id = next++;
    set(({ turns }) => ({ turns: [...turns, { ...turn, id }].slice(-24), last: page }));
    return id;
  },
  settle: (id, answer) => set(({ turns }) => ({ turns: turns.map((turn) => (turn.id === id ? { ...turn, answer } : turn)) })),
}));
