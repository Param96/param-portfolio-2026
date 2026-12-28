import type { WorldTime } from "../palette";

/** Where a file came from. public/audio/CREDITS.md repeats this for people; a test keeps the two in step. */
interface Origin { title: string; author: string; item: number | string; page: string }
/** Six places in one world, each with music and sounds of its own: the homepage, the Projects page, the Research page, the AI Lab, the Blog and the Contact page. */
export type Realm = "meadow" | "castle" | "library" | "nexus" | "woods" | "signal";
export interface Track extends Origin { src: string; realm: Realm; suits: readonly WorldTime[] }

export const LICENCES = {
  meadow: {
    music: { name: "Mixkit Stock Music Free License", url: "https://mixkit.co/license/#musicFree" },
    nature: { name: "Mixkit Sound Effects Free License", url: "https://mixkit.co/license/#sfxFree" },
  },
  castle: {
    music: { name: "Creative Commons Attribution 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    nature: { name: "CC0 1.0, public domain", url: "https://bigsoundbank.com/licenses.html" },
  },
  library: {
    music: { name: "Creative Commons Attribution 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    nature: { name: "made for this site", url: "/audio/CREDITS.md" },
  },
  nexus: {
    music: { name: "Creative Commons Attribution 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    nature: { name: "made for this site", url: "/audio/CREDITS.md" },
  },
  woods: {
    music: { name: "made for this site", url: "/audio/CREDITS.md" },
    nature: { name: "made for this site", url: "/audio/CREDITS.md" },
  },
  signal: {
    music: { name: "made for this site", url: "/audio/CREDITS.md" },
    nature: { name: "made for this site", url: "/audio/CREDITS.md" },
  },
} as const satisfies Record<Realm, Record<"music" | "nature", { name: string; url: string }>>;

const MUSIC = "https://mixkit.co/free-stock-music/";
const EFFECTS = "https://mixkit.co/free-sound-effects/";
/** Mixkit does not name the people behind its sound effects. */
const UNNAMED = "Mixkit (creator not named)";
const MACLEOD = { author: "Kevin MacLeod", page: "https://incompetech.com/music/royalty-free/music.html", realm: "castle" } as const;
const LIBRARY_MACLEOD = { ...MACLEOD, realm: "library" } as const;
const NEXUS_MACLEOD = { ...MACLEOD, realm: "nexus" } as const;
/** Made from noise and sine waves by scripts/world/sound.py, so no one else has rights in them. */
const HOMEMADE = { author: "Made for this site", item: "made here", page: "scripts/world/sound.py" } as const;
/** Written for the Blog page and played by scripts/world/sound.py on plucked noise and sine waves. */
const TUNE = { ...HOMEMADE, realm: "woods" } as const;
/** The same, for the Contact page. */
const CHIME = { ...HOMEMADE, realm: "signal" } as const;
const SARDIN = "Joseph Sardin, BigSoundBank";

export const TRACKS = {
  "classical-6": { src: "/audio/music/classical-6.m4a", title: "Classical 6", author: "Jonny S.", item: 713, page: `${MUSIC}instrument/piano/`, realm: "meadow", suits: ["dawn"] },
  "wedding-01": { src: "/audio/music/wedding-01.m4a", title: "Wedding 01", author: "Francisco Alvear", item: 657, page: `${MUSIC}instrument/harp/`, realm: "meadow", suits: ["day", "dawn"] },
  "wedding-02": { src: "/audio/music/wedding-02.m4a", title: "Wedding 02", author: "Francisco Alvear", item: 660, page: `${MUSIC}tag/fantasy/`, realm: "meadow", suits: ["day"] },
  "fifth-of-february": { src: "/audio/music/fifth-of-february.m4a", title: "Fifth of February", author: "Michael Ramir C.", item: 1028, page: `${MUSIC}instrument/acoustic-guitar/`, realm: "meadow", suits: ["dusk"] },
  "rest-now": { src: "/audio/music/rest-now.m4a", title: "Rest Now", author: "Eugenio Mininni", item: 584, page: `${MUSIC}ambient/`, realm: "meadow", suits: ["night"] },
  "close-your-eyes-now": { src: "/audio/music/close-your-eyes-now.m4a", title: "Close Your Eyes Now", author: "Michael Ramir C.", item: 1022, page: `${MUSIC}tag/fairytale/`, realm: "meadow", suits: ["night", "dusk"] },
  "enchanted-journey": { ...MACLEOD, src: "/audio/castle/enchanted-journey.m4a", title: "Enchanted Journey", item: "USUAN1100799", suits: ["dawn"] },
  "morning": { ...MACLEOD, src: "/audio/castle/morning.m4a", title: "Morning", item: "USUAN2300003", suits: ["dawn"] },
  "village-consort": { ...MACLEOD, src: "/audio/castle/village-consort.m4a", title: "Village Consort", item: "USUAN1700007", suits: ["day"] },
  "pippin-the-hunchback": { ...MACLEOD, src: "/audio/castle/pippin-the-hunchback.m4a", title: "Pippin the Hunchback", item: "USUAN1400005", suits: ["day"] },
  "midnight-tale": { ...MACLEOD, src: "/audio/castle/midnight-tale.m4a", title: "Midnight Tale", item: "USUAN1900004", suits: ["dusk"] },
  "water-lily": { ...MACLEOD, src: "/audio/castle/water-lily.m4a", title: "Water Lily", item: "USUAN1400035", suits: ["dusk"] },
  "teller-of-the-tales": { ...MACLEOD, src: "/audio/castle/teller-of-the-tales.m4a", title: "Teller of the Tales", item: "USUAN1400020", suits: ["dusk"] },
  "ascending-the-vale": { ...MACLEOD, src: "/audio/castle/ascending-the-vale.m4a", title: "Ascending the Vale", item: "USUAN1600064", suits: ["night"] },
  "frozen-star": { ...MACLEOD, src: "/audio/castle/frozen-star.m4a", title: "Frozen Star", item: "USUAN1100356", suits: ["night"] },
  "prelude-in-c": { ...LIBRARY_MACLEOD, src: "/audio/library/prelude-in-c.m4a", title: "Prelude in C (BWV 846)", item: "USUAN1100689", suits: ["dawn"] },
  "sheep-may-safely-graze": { ...LIBRARY_MACLEOD, src: "/audio/library/sheep-may-safely-graze.m4a", title: "Sheep May Safely Graze (BWV 208)", item: "USUAN1100079", suits: ["dawn", "day"] },
  "sinfonia-number-5": { ...LIBRARY_MACLEOD, src: "/audio/library/sinfonia-number-5.m4a", title: "Sinfonia Number 5", item: "USUAN1100673", suits: ["day"] },
  "enchanted-valley": { ...LIBRARY_MACLEOD, src: "/audio/library/enchanted-valley.m4a", title: "Enchanted Valley", item: "USUAN1200093", suits: ["day"] },
  "suonatore-di-liuto": { ...LIBRARY_MACLEOD, src: "/audio/library/suonatore-di-liuto.m4a", title: "Suonatore di Liuto", item: "USUAN1400023", suits: ["dusk"] },
  "lamentation": { ...LIBRARY_MACLEOD, src: "/audio/library/lamentation.m4a", title: "Lamentation", item: "USUAN1100607", suits: ["dusk"] },
  "fairytale-waltz": { ...LIBRARY_MACLEOD, src: "/audio/library/fairytale-waltz.m4a", title: "Fairytale Waltz", item: "USUAN1100232", suits: ["dusk", "night"] },
  "gymnopedie-no-3": { ...LIBRARY_MACLEOD, src: "/audio/library/gymnopedie-no-3.m4a", title: "Gymnopedie No. 3", item: "USUAN1100785", suits: ["night"] },
  "frost-waltz": { ...LIBRARY_MACLEOD, src: "/audio/library/frost-waltz.m4a", title: "Frost Waltz", item: "USUAN1100516", suits: ["night"] },
  "skyward": { src: "/audio/library/skyward.m4a", title: "Skyward", author: "Scott Buckley", item: "sb_skyward", page: "https://www.scottbuckley.com.au/library/skyward/", realm: "library", suits: ["dawn"] },
  "numinous-shine": { ...NEXUS_MACLEOD, src: "/audio/nexus/numinous-shine.m4a", title: "Numinous Shine", item: "USUAN1100129", suits: ["dawn"] },
  "northern-glade": { ...NEXUS_MACLEOD, src: "/audio/nexus/northern-glade.m4a", title: "Northern Glade", item: "USUAN1800017", suits: ["dawn", "day"] },
  "infinite-perspective": { ...NEXUS_MACLEOD, src: "/audio/nexus/infinite-perspective.m4a", title: "Infinite Perspective", item: "USUAN1500024", suits: ["day"] },
  "deliberate-thought": { ...NEXUS_MACLEOD, src: "/audio/nexus/deliberate-thought.m4a", title: "Deliberate Thought", item: "USUAN1100261", suits: ["day"] },
  "aretes": { ...NEXUS_MACLEOD, src: "/audio/nexus/aretes.m4a", title: "Aretes", item: "USUAN1100325", suits: ["dusk"] },
  "dreams-become-real": { ...NEXUS_MACLEOD, src: "/audio/nexus/dreams-become-real.m4a", title: "Dreams Become Real", item: "USUAN1500027", suits: ["dusk", "night"] },
  "winter-reflections": { ...NEXUS_MACLEOD, src: "/audio/nexus/winter-reflections.m4a", title: "Winter Reflections", item: "USUAN1100580", suits: ["night"] },
  "soaring": { ...NEXUS_MACLEOD, src: "/audio/nexus/soaring.m4a", title: "Soaring", item: "USUAN1600040", suits: ["night"] },
  "first-light": { ...TUNE, src: "/audio/woods/first-light.m4a", title: "First Light on the Path", suits: ["dawn"] },
  "the-long-shelf": { ...TUNE, src: "/audio/woods/the-long-shelf.m4a", title: "The Long Shelf", suits: ["day", "dawn"] },
  "a-story-for-the-fox": { ...TUNE, src: "/audio/woods/a-story-for-the-fox.m4a", title: "A Story for the Fox", suits: ["dusk", "day"] },
  "lanterns-up": { ...TUNE, src: "/audio/woods/lanterns-up.m4a", title: "Lanterns Up", suits: ["dusk", "night"] },
  "embers-and-owls": { ...TUNE, src: "/audio/woods/embers-and-owls.m4a", title: "Embers and Owls", suits: ["night"] },
  "the-first-letter": { ...CHIME, src: "/audio/signal/the-first-letter.m4a", title: "The First Letter", suits: ["dawn"] },
  "wings-over-the-hill": { ...CHIME, src: "/audio/signal/wings-over-the-hill.m4a", title: "Wings over the Hill", suits: ["day", "dawn"] },
  "somewhere-beyond-the-hills": { ...CHIME, src: "/audio/signal/somewhere-beyond-the-hills.m4a", title: "Somewhere Beyond the Hills", suits: ["dusk", "day"] },
  "the-hills-answer": { ...CHIME, src: "/audio/signal/the-hills-answer.m4a", title: "The Hills Answer", suits: ["dusk", "night"] },
  "the-long-watch": { ...CHIME, src: "/audio/signal/the-long-watch.m4a", title: "The Long Watch", suits: ["night"] },
} as const satisfies Record<string, Track>;
export type TrackId = keyof typeof TRACKS;
/** Each place's own playlist. */
const of = (realm: Realm) => (Object.keys(TRACKS) as TrackId[]).filter((id) => TRACKS[id].realm === realm);
export const PLAYLISTS: Record<Realm, TrackId[]> = { meadow: of("meadow"), castle: of("castle"), library: of("library"), nexus: of("nexus"), woods: of("woods"), signal: of("signal") };

/** What plays first at each hour. */
export const OPENING: Record<Realm, Record<WorldTime, TrackId>> = {
  meadow: { dawn: "classical-6", day: "wedding-02", dusk: "fifth-of-february", night: "rest-now" },
  castle: { dawn: "enchanted-journey", day: "village-consort", dusk: "midnight-tale", night: "ascending-the-vale" },
  library: { dawn: "prelude-in-c", day: "sinfonia-number-5", dusk: "suonatore-di-liuto", night: "gymnopedie-no-3" },
  nexus: { dawn: "numinous-shine", day: "infinite-perspective", dusk: "aretes", night: "winter-reflections" },
  woods: { dawn: "first-light", day: "the-long-shelf", dusk: "lanterns-up", night: "embers-and-owls" },
  signal: { dawn: "the-first-letter", day: "wings-over-the-hill", dusk: "somewhere-beyond-the-hills", night: "the-long-watch" },
};

/** `seconds` is the length of the seamless part; see scripts/world/sound.py. */
export const NATURE = {
  birdsong: { src: "/audio/nature/birds-morning.m4a", seconds: 45, title: "Morning birds", author: UNNAMED, item: 2472, page: `${EFFECTS}birds/` },
  birds: { src: "/audio/nature/birds-meadow.m4a", seconds: 30, title: "Meadow birds isolated", author: UNNAMED, item: 28, page: `${EFFECTS}birds/?page=2` },
  wind: { src: "/audio/nature/wind.m4a", seconds: 21, title: "Wind in the forest", author: UNNAMED, item: 1237, page: `${EFFECTS}wind/` },
  leaves: { src: "/audio/nature/leaves.m4a", seconds: 36, title: "Breeze through the trees", author: UNNAMED, item: 2427, page: `${EFFECTS}wind/` },
  water: { src: "/audio/nature/stream.m4a", seconds: 40, title: "Water flowing ambience loop", author: UNNAMED, item: 3126, page: `${EFFECTS}water/` },
  crickets: { src: "/audio/nature/crickets.m4a", seconds: 32, title: "Summer night crickets loop", author: UNNAMED, item: 1789, page: `${EFFECTS}crickets/` },
  forest: { src: "/audio/nature/forest.m4a", seconds: 40, title: "Quiet forest ambience", author: UNNAMED, item: 1220, page: `${EFFECTS}forest/` },
  forge: { src: "/audio/castle/forge.m4a", seconds: 58, title: "Anvil #1", author: SARDIN, item: 3589, page: "https://bigsoundbank.com/anvil-1-s3589.html" },
  clock: { src: "/audio/castle/clock.m4a", seconds: 13.018, title: "Grandfather clock, ticking", author: SARDIN, item: 1567, page: "https://bigsoundbank.com/grandfather-clock-ticking-s1567.html" },
  hearth: { src: "/audio/castle/hearth.m4a", seconds: 40, title: "Fireplace #5", author: SARDIN, item: 2857, page: "https://bigsoundbank.com/fireplace-5-s2857.html" },
  draught: { src: "/audio/castle/draught.m4a", seconds: 50, title: "Wind from inside #1", author: SARDIN, item: 1714, page: "https://bigsoundbank.com/wind-from-inside-1-s1714.html" },
  garden: { src: "/audio/castle/garden.m4a", seconds: 71, title: "Robin #4", author: SARDIN, item: 1670, page: "https://bigsoundbank.com/robin-4-s1670.html", also: "Common Blackbird #30" },
  pages: { ...HOMEMADE, src: "/audio/library/pages.m4a", seconds: 73, title: "Pages turning" },
  quill: { ...HOMEMADE, src: "/audio/library/quill.m4a", seconds: 61, title: "A quill at work" },
  timepiece: { ...HOMEMADE, src: "/audio/library/timepiece.m4a", seconds: 89, title: "Mantel clock" },
  footsteps: { ...HOMEMADE, src: "/audio/library/footsteps.m4a", seconds: 97, title: "Footsteps on old boards" },
  embers: { ...HOMEMADE, src: "/audio/library/embers.m4a", seconds: 43, title: "Library fire" },
  owl: { ...HOMEMADE, src: "/audio/library/owl.m4a", seconds: 83, title: "Owl outside" },
  eaves: { ...HOMEMADE, src: "/audio/library/eaves.m4a", seconds: 53, title: "Wind in the window lead" },
  ripples: { ...HOMEMADE, src: "/audio/nexus/ripples.m4a", seconds: 47, title: "The pool" },
  hum: { ...HOMEMADE, src: "/audio/nexus/hum.m4a", seconds: 53, title: "Instruments humming" },
  keys: { ...HOMEMADE, src: "/audio/nexus/keys.m4a", seconds: 59, title: "Typing" },
  chirrup: { ...HOMEMADE, src: "/audio/nexus/chirrup.m4a", seconds: 79, title: "A small robot" },
  drips: { ...HOMEMADE, src: "/audio/nexus/drips.m4a", seconds: 67, title: "Drips in the cave" },
  frogs: { ...HOMEMADE, src: "/audio/nexus/frogs.m4a", seconds: 71, title: "Night frogs" },
  chimes: { ...HOMEMADE, src: "/audio/nexus/chimes.m4a", seconds: 101, title: "Glass chimes" },
  campfire: { ...HOMEMADE, src: "/audio/woods/campfire.m4a", seconds: 45, title: "Campfire" },
  brook: { ...HOMEMADE, src: "/audio/woods/brook.m4a", seconds: 51, title: "The brook under the bridge" },
  boughs: { ...HOMEMADE, src: "/audio/woods/boughs.m4a", seconds: 61, title: "Wind in the high boughs" },
  thrush: { ...HOMEMADE, src: "/audio/woods/thrush.m4a", seconds: 83, title: "A thrush" },
  tawny: { ...HOMEMADE, src: "/audio/woods/tawny.m4a", seconds: 97, title: "A tawny owl" },
  nightsong: { ...HOMEMADE, src: "/audio/woods/nightsong.m4a", seconds: 43, title: "Night insects" },
  hilltop: { ...HOMEMADE, src: "/audio/signal/hilltop.m4a", seconds: 67, title: "Wind on the hill" },
  pigeons: { ...HOMEMADE, src: "/audio/signal/pigeons.m4a", seconds: 89, title: "Pigeons on the roof" },
  belltower: { ...HOMEMADE, src: "/audio/signal/belltower.m4a", seconds: 103, title: "Distant tower bells" },
  pennants: { ...HOMEMADE, src: "/audio/signal/pennants.m4a", seconds: 63, title: "Flags on the tower" },
  lampgear: { ...HOMEMADE, src: "/audio/signal/lampgear.m4a", seconds: 39, title: "The lamp’s clockwork" },
} as const satisfies Record<string, Origin & { src: string; seconds: number; also?: string }>;
export type Layer = keyof typeof NATURE;

export const TOUCHES = {
  page: { src: "/audio/touch/page.m4a", title: "Page turn single", author: UNNAMED, item: 1104, page: `${EFFECTS}page/` },
  latch: { src: "/audio/touch/latch.m4a", title: "Gate latch click", author: UNNAMED, item: 1924, page: `${EFFECTS}garden/` },
} as const satisfies Record<string, Origin & { src: string }>;
export type Touch = keyof typeof TOUCHES;
