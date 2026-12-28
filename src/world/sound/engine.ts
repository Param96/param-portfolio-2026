import type { WorldTime } from "../palette";
import { NATURE, OPENING, TOUCHES, TRACKS, type Layer, type Realm, type Touch, type TrackId } from "./recordings";
import { after, fitting, mixFor, SOUNDSCAPES, type Soundscape } from "./soundscapes";

/**
 * Plays the recordings in public/audio. Nothing is downloaded until sound starts, which is
 * when the visitor asks for it, or on arrival where their browser allows that. Music streams through two decks, so one piece can fade under
 * the next; nature sounds are short loops that rise and fall together. The meadow, the castle, the library and
 * the laboratory share all of it; only the playlist and the loops differ.
 */
interface Deck { element: HTMLAudioElement; gain: GainNode; track: TrackId | null }
interface Rig { context: AudioContext; master: GainNode; music: GainNode; nature: GainNode; decks: [Deck, Deck]; layers: Map<Layer, GainNode>; touches: Map<Touch, AudioBuffer> }
export interface Heard { track: TrackId; trouble: boolean }

const wait = (seconds: number) => new Promise((done) => window.setTimeout(done, seconds * 1000));

let rig: Rig | null = null;
let live = 0;
let playing = false;
/** Counts track changes, so a slow one gives way to a newer one. */
let turn = 0;
let settling = 0;
let failures = 0;
let place: { time: WorldTime; scape: Soundscape; byWater: boolean } = { time: "day", scape: "meadow", byWater: false };
let heard: Heard = { track: OPENING.meadow.day, trouble: false };
/** A piece the visitor picked plays to its end, whatever the hour. */
let picked = false;
/** On the plain pages, such as Privacy, the music stays under the reading. */
let hushed = false;
let level = { music: 0.6, nature: 0.6, muted: false };
let tell: (heard: Heard) => void = () => {};
const places = new Map<TrackId, number>();
/** What was on in a place when the visitor left it, so it is still on when they return. */
const left = new Map<Realm, { track: TrackId; picked: boolean }>();

const loudness = () => level.music ** 1.6 * (hushed ? 0.4 : 1);
const report = (next: Heard) => { heard = next; tell(next); };

function glide(param: AudioParam, to: number, seconds: number) {
  const now = rig!.context.currentTime;
  param.cancelScheduledValues(now);
  param.setTargetAtTime(to, now, Math.max(seconds / 4, 0.004));
}

function build(): Rig {
  const context = new AudioContext({ latencyHint: "playback" });
  const bus = (into: AudioNode) => { const node = context.createGain(); node.gain.value = 0; node.connect(into); return node; };
  const master = bus(context.destination), music = bus(master), nature = bus(master);
  const deck = (): Deck => {
    const element = new Audio(), gain = bus(music), made: Deck = { element, gain, track: null };
    element.preload = "auto";
    context.createMediaElementSource(element).connect(gain);
    element.addEventListener("ended", () => { if (made === rig?.decks[live] && made.track) void follow(made.track); });
    element.addEventListener("error", () => { if (made === rig?.decks[live] && made.track) void stumble(made.track); });
    return made;
  };
  return { context, master, music, nature, decks: [deck(), deck()], layers: new Map(), touches: new Map() };
}

async function fetchSound(src: string): Promise<AudioBuffer> {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`${src}: ${response.status}`);
  return rig!.context.decodeAudioData(await response.arrayBuffer());
}

async function follow(finished: TrackId) {
  places.delete(finished);
  picked = false;
  const next = after(finished, place.time), mine = turn;
  await wait(3);
  if (mine !== turn || !rig) return;
  rig.decks[live].track = null;
  report({ track: next, trouble: false });
  if (playing) void put(next, 1);
}

/** A missing file is reported and passed over. The nature sounds carry on either way. */
async function stumble(track: TrackId) {
  failures += 1;
  report({ track, trouble: true });
  const mine = turn;
  await wait(1.5);
  if (mine === turn && playing && failures <= fitting(TRACKS[track].realm, place.time).length) { report({ track: after(track, place.time), trouble: true }); void put(heard.track, 1); }
}

/** Brings a piece in on the idle deck while the other fades away. */
async function put(track: TrackId, fade: number) {
  if (!rig) return;
  const mine = ++turn, from = rig.decks[live], to = rig.decks[1 - live];
  if (from.track === track && !from.element.error) { glide(from.gain.gain, 1, fade); start(from); return; }
  if (to.gain.gain.value > 0.01) { glide(to.gain.gain, 0, 0.3); await wait(0.35); if (mine !== turn) return; }
  if (from.track && !from.element.ended) places.set(from.track, from.element.currentTime);
  live = 1 - live;
  to.track = track;
  to.element.src = TRACKS[track].src;
  to.element.currentTime = places.get(track) ?? 0;
  if (playing) start(to);
  glide(from.gain.gain, 0, fade);
  glide(to.gain.gain, 1, fade);
  await wait(fade * 1.3);
  if (mine === turn) from.element.pause();
}

function start({ element, track }: Deck) {
  element.play().then(() => { failures = 0; if (track === heard.track && heard.trouble) report({ track, trouble: false }); }, () => {});
}

function balance(seconds: number) {
  if (!rig || !playing) return;
  const { context, nature, layers } = rig;
  for (const [layer, amount] of Object.entries(mixFor(place.scape, place.time, place.byWater)) as [Layer, number][]) {
    const known = layers.get(layer);
    if (known) { glide(known.gain, amount, seconds); continue; }
    if (!amount) continue;
    const gain = context.createGain();
    gain.gain.value = 0;
    gain.connect(nature);
    layers.set(layer, gain);
    fetchSound(NATURE[layer].src).then((buffer) => {
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0.5;
      source.loopEnd = 0.5 + NATURE[layer].seconds;
      source.connect(gain);
      source.start(0, 0.5);
      glide(gain.gain, mixFor(place.scape, place.time, place.byWater)[layer], seconds);
    }).catch(() => layers.delete(layer));
  }
}

const settled = () => picked || fitting(TRACKS[heard.track].realm, place.time).includes(heard.track);

/** From one place to the other: everything drifts over together, and silence stays silence. */
function travel(from: Realm, to: Realm) {
  left.set(from, { track: heard.track, picked });
  const before = left.get(to);
  picked = Boolean(before?.picked);
  const track = before && (picked || fitting(to, place.time).includes(before.track)) ? before.track : OPENING[to][place.time];
  failures = 0;
  turn += 1;
  report({ track, trouble: false });
  balance(4);
  if (playing) void put(track, 4);
}

const audible = () => playing && !document.hidden;

/** Fades in or out, and rests completely once silent. */
async function settle(seconds: number) {
  if (!rig) return;
  const mine = ++settling, { context, master, music, nature, decks } = rig;
  if (audible()) { await context.resume(); if (mine !== settling) return; if (decks[live].track) start(decks[live]); }
  glide(master.gain, audible() && !level.muted ? 1 : 0, seconds);
  glide(music.gain, loudness(), seconds);
  glide(nature.gain, level.nature ** 1.6, seconds);
  if (audible()) return;
  await wait(seconds + 0.3);
  if (mine !== settling) return;
  decks.forEach(({ element }) => element.pause());
  await context.suspend();
}

export const sound = {
  listen(listener: (heard: Heard) => void) { tell = listener; },
  /** Whether this browser lets a page make sound before it has been touched. It is only asked, never worked around. */
  async allowed(): Promise<boolean> {
    if (typeof AudioContext === "undefined") return false;
    const probe = new AudioContext();
    try {
      // While it is blocked, resume() waits for ever.
      await Promise.race([probe.resume(), wait(0.4)]);
      return probe.state === "running";
    } catch {
      return false;
    } finally {
      void probe.close();
    }
  },
  hush(to: boolean) { hushed = to; if (rig && playing) glide(rig.music.gain, loudness(), 2); },
  /** Must be called from a click or key press, unless `allowed`. Returns false if this browser cannot play sound. */
  async play(): Promise<boolean> {
    if (typeof AudioContext === "undefined") return false;
    try {
      if (!rig) {
        rig = build();
        document.addEventListener("visibilitychange", () => void settle(document.hidden ? 0.8 : 2));
        // Safari only lets an element play later if it was first played by the same tap.
        const idle = rig.decks[live].element;
        idle.src = TOUCHES.page.src;
        idle.muted = true;
        idle.play().then(() => { if (!idle.src.includes("/music/")) idle.pause(); }, () => {}).finally(() => { idle.muted = false; });
        for (const kind of Object.keys(TOUCHES) as Touch[]) fetchSound(TOUCHES[kind].src).then((buffer) => rig!.touches.set(kind, buffer), () => {});
      }
      playing = true;
      if (rig.decks[live].track !== heard.track) void put(heard.track, 2.5);
      balance(4);
      await settle(2.5);
      return true;
    } catch {
      playing = false;
      return false;
    }
  },
  pause() { playing = false; void settle(0.6); },
  /** The visitor's own choice of piece. */
  choose(track: TrackId) {
    picked = true;
    report({ track, trouble: false });
    if (playing) void put(track, 1.8);
  },
  /** Volumes from 0 to 1. Muting is immediate. */
  adjust(to: typeof level) {
    const silence = to.muted && !level.muted;
    level = to;
    if (!rig || !playing) return;
    glide(rig.master.gain, level.muted ? 0 : 1, silence ? 0.02 : 0.3);
    glide(rig.music.gain, loudness(), 0.25);
    glide(rig.nature.gain, level.nature ** 1.6, 0.25);
  },
  /** Another hour or another spot. Nature drifts over; the music only changes if it no longer suits the hour. */
  async visit(to: Partial<typeof place>) {
    const from = SOUNDSCAPES[place.scape].realm;
    place = { ...place, ...to };
    const { realm } = SOUNDSCAPES[place.scape];
    if (realm !== from) { travel(from, realm); return; }
    balance(6);
    if (!to.time || settled()) return;
    const mine = turn;
    // Someone trying each hour in turn should not hear four pieces start.
    if (playing) await wait(1.2);
    if (mine !== turn || settled()) return;
    report({ track: OPENING[TRACKS[heard.track].realm][place.time], trouble: false });
    if (playing) void put(heard.track, 6);
  },
  /** Small sounds for things you touch. Silent unless the visitor has turned sound on. */
  touch(kind: Touch) {
    const buffer = rig?.touches.get(kind);
    if (!rig || !playing || !buffer) return;
    const source = rig.context.createBufferSource();
    source.buffer = buffer;
    source.connect(rig.nature);
    source.start();
  },
  /** A few soft notes, made on the spot: [pitch in hertz, when, how long]. Silent unless the visitor has turned sound on. */
  chime(notes: readonly (readonly [pitch: number, at: number, length: number])[], shape: OscillatorType = "sine") {
    if (!rig || !playing || document.hidden) return;
    const { context, nature } = rig;
    for (const [pitch, at, length] of notes) {
      const voice = context.createOscillator(), gain = context.createGain(), from = context.currentTime + at;
      voice.type = shape;
      voice.frequency.value = pitch;
      gain.gain.setValueAtTime(0, from);
      gain.gain.linearRampToValueAtTime(0.16, from + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, from + length);
      voice.connect(gain).connect(nature);
      voice.start(from);
      voice.stop(from + length + 0.05);
    }
  },
  /** For tests: what is coming out right now. */
  inspect: () => rig && { state: rig.context.state, playing, master: rig.master.gain.value, music: rig.music.gain.value, nature: rig.nature.gain.value, decks: rig.decks.map(({ element, gain, track }) => ({ track, gain: gain.gain.value, at: element.currentTime, paused: element.paused })), layers: Object.fromEntries([...rig.layers].map(([name, { gain }]) => [name, gain.value])) },
};
