import { create } from "zustand";
import { persist } from "zustand/middleware";
import { sound, type Heard } from "./engine";
import { OPENING, type Realm } from "./recordings";
import { SOUNDSCAPES, type Soundscape } from "./soundscapes";

/**
 * What the visitor has said about sound: nothing yet, yes, "I paused it", or "not now" to the offer.
 * Only "unasked" and "on" may start by themselves, and neither does while muted.
 */
export type Wish = "unasked" | "on" | "paused" | "declined";

interface SoundState extends Heard {
  /** Never saved: what is saved is what the visitor wished for. */
  playing: boolean;
  wish: Wish;
  /** The browser will not start sound by itself, so it waits for the visitor. */
  blocked: boolean;
  unavailable: boolean;
  music: number;
  nature: number;
  muted: boolean;
  /** The seats taken in the meadow, the castle, the library, the laboratory, the forest and the hill. */
  scape: Soundscape;
  room: Soundscape;
  nook: Soundscape;
  perch: Soundscape;
  log: Soundscape;
  post: Soundscape;
  toggle: () => Promise<void>;
  /** Starts the soundtrack on arrival, if the visitor and the browser both allow it. */
  arrive: () => Promise<void>;
  decline: () => void;
  set: (change: Partial<Pick<SoundState, "music" | "nature" | "muted">>) => void;
  sit: (scape: Soundscape) => void;
}

const SEAT = { meadow: "scape", castle: "room", library: "nook", nexus: "perch", woods: "log", signal: "post" } as const satisfies Record<Realm, string>;

export const useSound = create<SoundState>()(
  persist(
    (set, get) => ({
      track: OPENING.meadow.day,
      trouble: false,
      playing: false,
      wish: "unasked",
      blocked: false,
      unavailable: false,
      music: 0.6,
      nature: 0.6,
      muted: false,
      scape: "meadow",
      room: "workshop",
      nook: "stacks",
      perch: "glade",
      log: "clearing",
      post: "outlook",
      toggle: async () => {
        if (get().playing) { set({ playing: false, wish: "paused" }); sound.pause(); return; }
        sound.adjust(get());
        set({ playing: true, wish: "on", blocked: false });
        if (!(await sound.play())) set({ playing: false, unavailable: true });
      },
      arrive: async () => {
        const waiting = () => { const { wish, muted, playing } = get(); return !playing && !muted && (wish === "unasked" || wish === "on"); };
        if (!waiting()) return;
        const allowed = await sound.allowed();
        // They may have pressed play, or thought better of it, while the browser made up its mind.
        if (!waiting()) return;
        if (allowed) await get().toggle();
        else set({ blocked: true });
      },
      decline: () => set({ wish: "declined", blocked: false }),
      set: (change) => {
        set(change);
        sound.adjust(get());
        // Unmuting is asking to hear it, unless they had paused it as well.
        if (change.muted === false && get().wish === "on" && !get().playing) void get().toggle();
      },
      sit: (seat) => set({ [SEAT[SOUNDSCAPES[seat].realm]]: seat }),
    }),
    { name: "unfolding-mind-sound", skipHydration: true, partialize: ({ wish, music, nature, muted, scape, room, nook, perch, log, post }) => ({ wish, music, nature, muted, scape, room, nook, perch, log, post }) },
  ),
);

/** The seat a visitor has taken in one place. */
export const seatIn = (realm: Realm) => (state: SoundState) => state[SEAT[realm]];
sound.listen((heard) => useSound.setState(heard));
