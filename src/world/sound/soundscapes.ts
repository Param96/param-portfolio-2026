import type { WorldTime } from "../palette";
import { NATURE, OPENING, PLAYLISTS, TRACKS, type Layer, type Realm, type TrackId } from "./recordings";

type Mix = Partial<Record<Layer, number>>;

/** Who is awake at each hour. */
const HOURS: Record<Realm, Record<WorldTime, Mix>> = {
  meadow: {
    dawn: { birdsong: 0.9, forest: 0.45, water: 0.3, wind: 0.2 },
    day: { birds: 0.85, wind: 0.5, leaves: 0.5, water: 0.2 },
    dusk: { birds: 0.3, crickets: 0.35, leaves: 0.4, wind: 0.3, water: 0.25 },
    night: { crickets: 0.8, wind: 0.25, water: 0.3 },
  },
  castle: {
    dawn: { garden: 0.8, hearth: 0.45, clock: 0.25, draught: 0.3 },
    day: { forge: 0.65, garden: 0.45, clock: 0.35, hearth: 0.35, draught: 0.15 },
    dusk: { hearth: 0.85, forge: 0.25, clock: 0.35, draught: 0.3 },
    night: { draught: 0.7, hearth: 0.6, clock: 0.4 },
  },
  library: {
    dawn: { pages: 0.6, footsteps: 0.5, eaves: 0.4, embers: 0.3, timepiece: 0.4 },
    day: { pages: 0.8, quill: 0.7, footsteps: 0.5, timepiece: 0.45, eaves: 0.15 },
    dusk: { embers: 0.75, pages: 0.55, quill: 0.4, timepiece: 0.45, eaves: 0.25 },
    night: { embers: 0.6, owl: 0.7, eaves: 0.5, timepiece: 0.45 },
  },
  nexus: {
    dawn: { ripples: 0.6, drips: 0.5, chimes: 0.5, hum: 0.25 },
    day: { ripples: 0.45, keys: 0.7, hum: 0.4, chirrup: 0.6, drips: 0.25 },
    dusk: { ripples: 0.6, hum: 0.3, keys: 0.35, chirrup: 0.35, chimes: 0.5 },
    night: { ripples: 0.7, frogs: 0.7, chimes: 0.6, drips: 0.4, hum: 0.15 },
  },
  woods: {
    dawn: { thrush: 0.8, boughs: 0.45, brook: 0.4, campfire: 0.3 },
    day: { thrush: 0.6, boughs: 0.55, brook: 0.35, campfire: 0.25 },
    dusk: { campfire: 0.7, boughs: 0.4, brook: 0.3, nightsong: 0.35, tawny: 0.3 },
    night: { campfire: 0.8, nightsong: 0.6, tawny: 0.6, boughs: 0.25, brook: 0.3 },
  },
  signal: {
    dawn: { pigeons: 0.8, hilltop: 0.4, belltower: 0.5, pennants: 0.3 },
    day: { hilltop: 0.55, pigeons: 0.6, pennants: 0.6, belltower: 0.35 },
    dusk: { hilltop: 0.5, belltower: 0.7, lampgear: 0.4, pennants: 0.35 },
    night: { hilltop: 0.6, lampgear: 0.6, belltower: 0.4 },
  },
};

/** Where the visitor would like to sit. Each only changes the balance; the hour still decides the rest. */
export const SOUNDSCAPES = {
  meadow: { realm: "meadow", name: "Follow the path", lean: {} },
  stream: { realm: "meadow", name: "Beside the stream", lean: { water: 1, wind: 0.15 } },
  trees: { realm: "meadow", name: "Under the trees", lean: { leaves: 0.95, forest: 0.6, water: 0 } },
  field: { realm: "meadow", name: "Out in the open", lean: { wind: 0.9, leaves: 0.2, water: 0 } },
  workshop: { realm: "castle", name: "Wander the workshop", lean: {} },
  anvil: { realm: "castle", name: "By the forge", lean: { forge: 1, hearth: 0.6, clock: 0.1, garden: 0 } },
  fireside: { realm: "castle", name: "Beside the fire", lean: { hearth: 1, forge: 0, draught: 0.2 } },
  clockwork: { realm: "castle", name: "Among the clockwork", lean: { clock: 1, forge: 0, hearth: 0.2 } },
  stacks: { realm: "library", name: "Wander the stacks", lean: {} },
  hearthside: { realm: "library", name: "By the library fire", lean: { embers: 1, footsteps: 0, eaves: 0.2 } },
  desk: { realm: "library", name: "At the writing desk", lean: { quill: 0.95, pages: 0.9, footsteps: 0, embers: 0.15 } },
  window: { realm: "library", name: "Under the great window", lean: { eaves: 0.95, embers: 0.1, quill: 0 } },
  glade: { realm: "nexus", name: "Wander the laboratory", lean: {} },
  poolside: { realm: "nexus", name: "Beside the pool", lean: { ripples: 1, hum: 0, keys: 0 } },
  benchside: { realm: "nexus", name: "At the lab desk", lean: { hum: 0.7, ripples: 0.2, drips: 0 } },
  grotto: { realm: "nexus", name: "In the cave below", lean: { drips: 1, chimes: 0.7, ripples: 0.15, keys: 0 } },
  clearing: { realm: "woods", name: "Wander the clearing", lean: {} },
  campside: { realm: "woods", name: "On the log by the fire", lean: { campfire: 1, brook: 0.1 } },
  brookside: { realm: "woods", name: "On the little bridge", lean: { brook: 1, campfire: 0.1 } },
  understorey: { realm: "woods", name: "Under the great tree", lean: { boughs: 1, brook: 0.1, campfire: 0.3 } },
  outlook: { realm: "signal", name: "Wander the hill", lean: {} },
  lantern: { realm: "signal", name: "Up in the signal tower", lean: { lampgear: 1, hilltop: 0.7, pigeons: 0.1 } },
  booth: { realm: "signal", name: "Inside the telephone booth", lean: { hilltop: 0.15, pennants: 0, pigeons: 0.2, belltower: 0.6 } },
  roost: { realm: "signal", name: "On the wall with the pigeons", lean: { pigeons: 1, hilltop: 0.4, lampgear: 0 } },
} as const satisfies Record<string, { realm: Realm; name: string; lean: Mix }>;
export type Soundscape = keyof typeof SOUNDSCAPES;
export const seats = (realm: Realm) => (Object.keys(SOUNDSCAPES) as Soundscape[]).filter((id) => SOUNDSCAPES[id].realm === realm);

/** `byWater` is true while a stream is on screen: on the path, you hear it as you pass. */
export function mixFor(scape: Soundscape, time: WorldTime, byWater = false): Record<Layer, number> {
  const { realm, lean } = SOUNDSCAPES[scape], mix: Mix = { ...HOURS[realm][time], ...lean };
  if (byWater && scape === "meadow") mix.water = 0.85;
  return Object.fromEntries((Object.keys(NATURE) as Layer[]).map((layer) => [layer, mix[layer] ?? 0])) as Record<Layer, number>;
}

/** The pieces of one place that suit an hour. */
export const fitting = (realm: Realm, time: WorldTime) => PLAYLISTS[realm].filter((id) => (TRACKS[id].suits as readonly WorldTime[]).includes(time));

/** What follows when a piece ends: another from the same place that suits the hour, or the same one if it is alone. */
export function after(track: TrackId, time: WorldTime): TrackId {
  const { realm } = TRACKS[track], choices = fitting(realm, time);
  return choices[(choices.indexOf(track) + 1) % choices.length] ?? OPENING[realm][time];
}
