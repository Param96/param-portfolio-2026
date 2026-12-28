import type { WorldTime } from "../palette";
import type { Discovery } from "../store";

const istTime = () => new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date());

/** What everyone says. Fiction about the meadow only; no claims about work. */
export const LINES: Record<Discovery, (time: WorldTime) => string[]> = {
  reader: (time) =>
    time === "night"
      ? ["(asleep, one finger still in the page)", "(mumbles something about chapter nine)", "Mm. Shh. The dog's asleep."]
      : ["Oh! Hello. I was just at the good part.", "I thought this was a book of answers. It's mostly questions.", "Sit anywhere. The dog has opinions about where."],
  explorer: (time) => time === "night" ? ["(snoring, in a north-easterly direction)", "Five more miles. Minutes. Miles.", "(hugs the backpack tighter)"] : ["This bridge is new. Or I am.", "I've crossed it forty times. The river's never the same one.", "If something looks like it wants to be clicked, it probably does."],
  researcher: (time) =>
    time === "night"
      ? ["(asleep, pencil at the ready)", "Wake me if it blooms.", "(takes a very small note without waking)"]
      : ["Shh. It's about to bloom.", "First rule: check the source. Even with flowers.", "Observation twelve: visitor appears friendly."],
  dog: (time) => (time === "night" ? ["(one ear goes up, then down)", "(a very small wag)", "(dreaming about the squirrel)"] : ["(thump, thump, thump)", "(this is the best day so far)", "(accepts)"]),
  hut: () => [`The light's on. It's ${istTime()} in India, where Param lives.`, "Nobody answers, but the kettle does.", `Still ${istTime()} in there.`],
  fieldbook: (time) =>
    time === "night"
      ? ["Observation twelve: the visitor reads by lantern light. Promising.", "The flower opened at last. I had looked away to write this down.", "The owl disputes everything on this page."]
      : ["The lantern is older than the table. The table is older than the path.", "The tree dropped an apple on my notes. I am calling it peer review.", "I drew the same map three times. I am following the mistakes."],
  lantern: (time) => (time === "dusk" || time === "night" ? ["The moths have been told.", "Darker, but the stars are pleased."] : ["In daylight, too. Very well.", "Resting until evening."]),
  keeper: (time) =>
    time === "night"
      ? ["I was not asleep. I was reading with my eyelids.", "The castle is asleep. The story is not.", "Mind the spirits. They are shy, and they were here first."]
      : ["This is a feather, and also my entire filing system.", "I fought a dragon once. It was a goose. The records are clear.", "Ask me a chapter. I have been rehearsing."],
  bough: (time) => (time === "night" ? ["Who?", "Whom.", "(turns its head further than seems necessary)"] : ["(four notes, slightly flat)", "(it knows a better song, but not for free)", "(tilts its head at you)"]),
};

/** Sir Quillion, by the welcome sign. The first line greets every arrival; the rest are for those who ask. */
export const WELCOME = [
  "Ah, a traveller! Welcome to the kingdom of Param Patel. Curious about the mind behind it?",
  "Follow the path. Everything is on it, and nothing is locked.",
  "My castle is just past the notebook, but I will gladly answer here.",
  "The lantern is always lit. So is the welcome.",
] as const;

/** The people further along the path. Same rule: meadow fiction, no claims about work. */
export const PATH_LINES = {
  host: ["You found the path! Most people just follow the dog.", "The notebook says it better than I do.", "Mind the third stepping stone. It wobbles."],
  guide: ["Every building here was a field once.", "Long way round is still a way.", "I drew a map of this. Then the meadow moved."],
  scholar: ["This chapter has homework in it.", "I read the last page first. It said to go back.", "School's out. The books aren't."],
  builder: ["If it wobbles, it's a prototype.", "Measure twice, then find the pencil.", "Nearly done. It's always nearly done."],
  researcher: ["Two sources, or it's gossip.", "The telescope's for the small print.", "Interesting. That usually means more work."],
  cheer: ["We ran out of bunting. Twice.", "I only came for the cake.", "Up a bit on the left!"],
  messenger: ["One letter left. It has your name on it.", "Rain, wind, geese. The post goes out.", "Write small. I walk everywhere."],
  gate: ["The gate is open. I stand here for the look of it.", "Nobody has ever stormed us. They mostly ask for directions.", "Sir Quillion knows the story. I know who has muddy boots."],
  patrol: ["I see everything! From here, to about here.", "All quiet. I walked into a post, but it was a quiet post.", "Eleven laps. Or one, eleven times."],
  sleeper: ["I am not asleep. I am guarding this tree.", "The hedgehog has the next watch.", "Five more minutes. Knightly minutes."],
  inventor: ["It flew once. Sideways, but once.", "This is version nine. Version eight is in the hedge.", "The drawing is finished. The bird has questions."],
  smith: ["Hot work. Stand on the breezy side.", "He draws it, I dent it, then we both squint at it.", "If it squeaks, it's thinking."],
  binder: ["Built that desk myself. The wobble is a feature.", "One page, no loose screws. I checked.", "I offered to add hinges. They said paper folds already.", "Take a copy. I have a whole drawer, and the drawer nearly shuts.", "Measured the scroll twice. Still scroll-shaped."],
  sentry: ["Halt! Kidding. The door is always open.", "I guard the inventions. Mostly from the cat.", "Please don't feed the clockwork."],
  archer: ["Care for a shot? The target bears no grudges.", "Three arrows, one round, no refunds.", "The trick is to aim. People forget that part."],
  porter: ["Safe travels! Mind the third flagstone.", "Leaving already? The cat will be inconsolable.", "Take the path. The path knows."],
  librarian: ["Welcome, dear. Whisper, or the atlases wake.", "Everything here is in order. Which order is a longer story.", "That shelf moved on Tuesday. I am pretending not to notice.", "No fines. Just disappointed looks."],
  seeker: ["This page answers a question I haven't asked yet.", "The footnotes have footnotes.", "Somebody wrote 'check this' in the margin. In 1412."],
  experimenter: ["Mind the cables. Some of them are roots.", "Change one thing. Look again. Repeat.", "The fish have seen every version of this.", "An idea is only a guess until you test it."],
  notetaker: ["Pick any note. They do not mind.", "The strings show what leads to what.", "I write things down so I can be wrong later.", "The robot files these by mood."],
  tester: ["Change one thing. Only one.", "It aced the practice paper. Now for the real one.", "A perfect score makes me nervous.", "Same points for both. That is the whole trick."],
  stargazer: ["The best ideas arrive on the way out.", "Same time tomorrow?", "I am off duty. The stars are not.", "Leave the door open for the frog."],
  storyteller: ["Ah, you found the fire. Sit. There is a log with your name on it.", "Every story here began as a thought that would not sit still.", "The fox has heard this one. It keeps coming back.", "Take the big book first. It is the newest, or the favourite."],
  parting: ["Leaving? Take a story with you. They weigh nothing.", "The path is lit. The fire will keep.", "Come back when you have one of your own."],
  courier: ["Got something to send? I have been stretching.", "Write as much as you like. I have a big bag.", "Every letter gets there. Some of them get there damp.", "The apple tree and I have an understanding. Mostly."],
  signaller: ["One flash means hello. Two means the kettle is on.", "Light the lamp, if you like. It enjoys the attention.", "The next tower always answers. Eventually."],
  herald: ["Hear ye! It says here: mind the cogs.", "Every room below keeps its own record. I dust them on Tuesdays.", "I came for the ribbon cutting. I stayed for the scones."],
} as const;

/** What they say first as the sun goes down. */
export const AFTER_DARK: Record<keyof typeof PATH_LINES, string> = {
  host: "Still walking? Good. It's quieter now.",
  guide: "Follow the fireflies. They mostly know.",
  scholar: "Last chapter. This time I mean it.",
  builder: "I can hear the glue drying.",
  researcher: "Clear sky. I'll dream about it.",
  cheer: "The bunting looks better by lantern.",
  messenger: "Last post has gone. So have my feet.",
  gate: "Torches lit, gate watched, soup finished.",
  patrol: "One last lap, then the good bunk.",
  sleeper: "Evening watch? I am watching it. Eyes shut, for focus.",
  inventor: "One more cog. Then bed. Then one more cog.",
  smith: "Banking the fire. It sulks if I just leave.",
  binder: "Last scroll of the day. Mind the varnish.",
  sentry: "My watch begins. The owl has agreed to share it.",
  archer: "Last arrows of the day. The target is yawning.",
  porter: "Take a lantern. Bring it back whenever.",
  librarian: "Closing the west shelves. The east ones close themselves.",
  seeker: "One more page. The candle agrees.",
  experimenter: "Saving my notes. Twice, to be safe.",
  notetaker: "One last note, then the lamp.",
  tester: "Machines off. Kettle on.",
  stargazer: "The sky is loading.",
  storyteller: "The lanterns are lit. Now it can be told properly.",
  parting: "Mind the roots. They like company after dark.",
  courier: "One more round, then boots off.",
  signaller: "Lamp is lit. That is my whole evening planned.",
  herald: "The last line of the day: lamps lit, all well.",
};

/** What you hear if you speak to them at night. They do not get up. */
export const ASLEEP: Record<keyof typeof PATH_LINES, readonly string[]> = {
  host: ["(asleep. The notebook is still open)", "Mm. Mind the third stone."],
  guide: ["(snoring, in a north-easterly direction)", "Left at the big tree. Zzz."],
  scholar: ["(asleep, one finger still in the page)", "Is there homework in this dream?"],
  builder: ["(asleep, still holding the hammer)", "Measure twice. Zzz. Once."],
  researcher: ["(asleep, pencil at the ready)", "Needs a second source. Zzz."],
  cheer: ["(asleep, dreaming of bunting)", "Up a bit. On the left. Zzz."],
  messenger: ["(asleep against the last letter)", "No geese. Please, no geese."],
  gate: ["(from the guard room: disciplined snoring)", "(a muffled 'who goes there', then nothing)"],
  patrol: ["(from the guard room: a helmet, echoing)", "(a clank. Somebody has turned over)"],
  sleeper: ["(finally asleep on purpose)", "(snores like a drawbridge)"],
  inventor: ["(asleep, with a cog for a pillow)", "Left wing first. Zzz. No, my left."],
  smith: ["(asleep, and warm on one side)", "Not that hammer. Zzz."],
  binder: ["(asleep, using a rolled-up plan as a pillow)", "Sand it first. Zzz."],
  sentry: ["All quiet. The clock is the loudest thing here.", "Lamps lit, doors open, cat accounted for."],
  archer: ["(asleep in the hay, bow and all)", "Bullseye. Zzz. Again."],
  porter: ["(asleep, one hand still raised)", "Safe travels. Zzz. Safe dreams."],
  librarian: ["(asleep, one finger to their lips)", "Returned. Zzz. Overdue. Zzz."],
  seeker: ["(asleep, face down in chapter six)", "Cite that. Zzz."],
  experimenter: ["(asleep, one hand on the keyboard)", "Just one more run. Zzz."],
  notetaker: ["(asleep, still holding a pin)", "File that under tomorrow. Zzz."],
  tester: ["(asleep, one hand on a dial)", "Mm. Hold that one back for testing."],
  stargazer: ["(asleep, with a star map for a blanket)", "Mm. Leave the stars on."],
  storyteller: ["The good ones come out after dark. Stories, too.", "Hush now. The owl is about to correct me.", "I never sleep before the last page."],
  parting: ["One more chapter, then home. It is always one more.", "The night is only the forest with its eyes shut."],
  courier: ["(asleep, hugging the letter bag)", "Next hill. Zzz. Mind the goat."],
  signaller: ["Lamp turning, hills quiet, tea lukewarm.", "The far tower blinked. I blinked back."],
  herald: ["(asleep, scroll tucked under his chin)", "Hear ye. Zzz. Hear me."],
};

/** Overheard under the skill tree. */
export const TREE_TALK = [
  ["Do you ever wonder what it's learning up there?", "Same as us. Slowly."],
  ["That branch looks new.", "Everything here is always growing."],
  ["I heard it dreams in code.", "Don't we all, some nights."],
  ["Which fruit is yours?", "Still figuring that out."],
  ["The nest wasn't there yesterday.", "Things build quietly here."],
  ["Do the leaves ever stop falling?", "Only long enough to grow back."],
  ["I think it's listening.", "Trees usually are."],
  ["Are we the visitors, or is it?", "Depends on the day."],
  ["One tree, nine branches.", "Sounds like a good system."],
  ["Where does this path go?", "Wherever we keep walking."],
] as const;
