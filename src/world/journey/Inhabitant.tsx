"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { BINDER, BUILDER, FAREWELL, GUARD, GUIDE, HOST, LIBRARIAN, MESSENGER, NOTETAKER, OPERATOR, PATROL, READER, RESEARCHER, RESTER, TELLER } from "../behaviour/routines";
import { archer, builder, experimenter, explorer, inventor, librarian, messenger, param, researcher, storyteller } from "../characters/cast";
import { Bow } from "../castle/archery/pieces";
import { guard, patroller, rester } from "../characters/knights";
import { Person, type Look } from "../characters/Person";
import { Blanket } from "../characters/slumber";
import { HABITS, type Habits } from "../behaviour/day";
import type { Colour } from "../colours";
import { AFTER_DARK, ASLEEP, PATH_LINES } from "../home/lines";
import { whenNear } from "./near";
import { usePuppet, type Part as Puppetry } from "./puppet";

interface Part extends Puppetry { look: Look; name: string; lines: readonly string[]; blanket: [Colour, Colour] }

const PARTS = {
  host: { who: "host", look: param, routine: HOST, start: "stand", as: { interacting: "present" }, name: "Param", lines: PATH_LINES.host, blanket: ["dress", "gold"] },
  guide: { who: "guide", look: explorer, routine: GUIDE, start: "idle", as: { interacting: "wave" }, name: "the Explorer", lines: PATH_LINES.guide, blanket: ["scarf", "roll"] },
  scholar: { who: "scholar", look: param, routine: READER, start: "read", name: "the reader", lines: PATH_LINES.scholar, blanket: ["dress", "gold"] },
  builder: { who: "builder", look: builder, routine: BUILDER, start: "hammer", name: "the Builder", lines: PATH_LINES.builder, blanket: ["denim", "bandana"] },
  researcher: { who: "researcher", look: researcher, routine: RESEARCHER, start: "write", as: { reading: "think" }, name: "the Researcher", lines: PATH_LINES.researcher, blanket: ["cape", "cardigan"] },
  cheer: { who: "cheer", look: explorer, routine: GUIDE, start: "idle", as: { interacting: "wave" }, name: "the Explorer", lines: PATH_LINES.cheer, blanket: ["scarf", "roll"] },
  messenger: { who: "messenger", look: messenger, routine: MESSENGER, start: "carry", as: { reading: "check" }, name: "the Messenger", lines: PATH_LINES.messenger, blanket: ["uniform", "page"] },
  // The two on duty sleep indoors, behind the marks with these names in kingdom/Kingdom.tsx.
  gate: { who: "gate", look: guard, routine: GUARD, start: "stand", as: { interacting: "glance" }, door: { at: "gate", bunk: "west" }, name: "Dame Rosalind at the gate", lines: PATH_LINES.gate, blanket: ["scarf", "gold"] },
  patrol: { who: "patrol", look: patroller, routine: PATROL, start: "idle", as: { interacting: "lookout" }, door: { at: "gate", bunk: "east" }, name: "Sir Pottle on patrol", lines: PATH_LINES.patrol, blanket: ["denim", "page"] },
  sleeper: { who: "sleeper", look: rester, routine: RESTER, start: "nap", as: { waking: "peek" }, name: "Sir Dunstan, off duty", lines: PATH_LINES.sleeper, blanket: ["coat", "bronze"] },
  // In the inventor's castle, on the Projects page.
  inventor: { who: "inventor", look: inventor, routine: RESEARCHER, start: "write", as: { reading: "think" }, name: "the Inventor", lines: PATH_LINES.inventor, blanket: ["dress", "gold"] },
  smith: { who: "smith", look: builder, routine: BUILDER, start: "hammer", name: "the Builder, at the forge", lines: PATH_LINES.smith, blanket: ["denim", "bandana"] },
  binder: { who: "binder", look: builder, routine: BINDER, start: "inspect", name: "the Builder, at the résumé desk", lines: PATH_LINES.binder, blanket: ["denim", "bandana"] },
  sentry: { who: "sentry", look: patroller, routine: GUARD, start: "stand", as: { interacting: "glance" }, name: "the knight at the workshop door", lines: PATH_LINES.sentry, blanket: ["denim", "page"] },
  archer: { who: "archer", look: { ...archer, propOver: <Bow /> }, routine: GUARD, start: "stand", as: { interacting: "glance" }, name: "Wren the archer", lines: PATH_LINES.archer, blanket: ["coat", "gold"] },
  porter: { who: "porter", look: guard, routine: FAREWELL, start: "stand", as: { interacting: "wave" }, name: "the knight seeing you off", lines: PATH_LINES.porter, blanket: ["scarf", "gold"] },
  // In the Ancient Library, on the Research page.
  librarian: { who: "librarian", look: librarian, routine: LIBRARIAN, start: "stand", as: { reading: "search", interacting: "point" }, name: "the Librarian", lines: PATH_LINES.librarian, blanket: ["uniform", "gold"] },
  seeker: { who: "seeker", look: researcher, routine: READER, start: "read", name: "the Researcher, reading", lines: PATH_LINES.seeker, blanket: ["cape", "cardigan"] },
  // In the Nexus, on the AI Lab page.
  experimenter: { who: "experimenter", look: experimenter, routine: RESEARCHER, start: "write", as: { reading: "think" }, name: "the Researcher, at the lab desk", lines: PATH_LINES.experimenter, blanket: ["dress", "gold"] },
  notetaker: { who: "notetaker", look: experimenter, routine: NOTETAKER, start: "write", as: { reading: "examine", walking: "glance" }, name: "the Researcher, at the logbook", lines: PATH_LINES.notetaker, blanket: ["dress", "gold"] },
  tester: { who: "tester", look: experimenter, routine: OPERATOR, start: "operate", as: { reading: "check" }, name: "the Researcher, at the testing stations", lines: PATH_LINES.tester, blanket: ["dress", "gold"] },
  stargazer: { who: "stargazer", look: experimenter, routine: READER, start: "read", name: "the Researcher, off duty", lines: PATH_LINES.stargazer, blanket: ["dress", "gold"] },
  // In the Storyteller's Haven, on the Blog page.
  storyteller: { who: "storyteller", look: storyteller, routine: TELLER, start: "read", as: { interacting: "tell" }, name: "the Storyteller", lines: PATH_LINES.storyteller, blanket: ["coat", "gold"] },
  parting: { who: "parting", look: storyteller, routine: TELLER, start: "read", as: { interacting: "tell" }, name: "the Storyteller, by the last fire", lines: PATH_LINES.parting, blanket: ["coat", "gold"] },
  // At the outpost, on the Contact page. The Messenger is the one from the homepage's post office.
  courier: { who: "messenger", look: messenger, routine: MESSENGER, start: "carry", as: { reading: "check" }, name: "the Messenger", lines: PATH_LINES.courier, blanket: ["uniform", "page"] },
  signaller: { who: "signaller", look: patroller, routine: GUARD, start: "stand", as: { interacting: "glance" }, name: "the knight who keeps the lamp", lines: PATH_LINES.signaller, blanket: ["denim", "page"] },
} satisfies Record<string, Part>;

interface Props {
  who: keyof typeof PARTS;
  /** Faces left instead of right. */
  flip?: boolean;
  /** Walks this many drawing units back and forth, resting at each end. */
  stroll?: number;
  /** Something overheard, shown instead of an answer to the visitor. */
  saying?: string;
  className?: string;
}

/** One of the meadow's people, somewhere along the path. Say hello and they answer. Sir Quillion has a component of his own (quillion/Quillion.tsx). */
function InhabitantDrawn({ who, flip = false, stroll = 0, saying, className = "" }: Props) {
  const part: Part = PARTS[who];
  const { look, routine, start, name, lines, blanket } = part;
  const { root, puppet } = usePuppet(part, className, stroll);
  const night = useLivingSystemStore((state) => state.timeOfDayTheme === "night");
  const onWatch = !!(HABITS[part.who] as Habits).night;
  const asleep = night && !onWatch;
  const greeted = useRef(0);
  const [answer, setAnswer] = useState<string | null>(null);

  useEffect(() => {
    if (!answer) return;
    const timer = window.setTimeout(() => setAnswer(null), 5200);
    return () => window.clearTimeout(timer);
  }, [answer]);

  const greet = () => {
    const sleeping = puppet.current?.asleep() || (night && onWatch);
    const said = sleeping ? ASLEEP[who] : useLivingSystemStore.getState().timeOfDayTheme === "dusk" ? [AFTER_DARK[who], ...lines] : lines;
    setAnswer(said[greeted.current % said.length]);
    greeted.current += 1;
    puppet.current?.actor.enter(puppet.current.drowsy() ? "stir" : "wave");
  };
  const words = answer ?? saying;

  return (
    <div ref={root} className={`j-person ${className}`} style={{ "--stroll": stroll } as CSSProperties}>
      <div className="j-body">
        <svg viewBox="-105 -262 210 282" className={flip ? "w-flip" : undefined} aria-hidden="true">
          <ellipse cx="4" cy="2" rx="46" ry="7" fill="#120d18" opacity=".26" />
          <Person look={look} pose={routine[start].motion(1, 1)} />
          <Blanket colour={blanket[0]} trim={blanket[1]} />
        </svg>
        <button type="button" className="j-hello" aria-label={asleep ? `${name}, asleep` : `Say hello to ${name}`} onClick={greet} onPointerEnter={(event) => { if (event.pointerType === "mouse" && !puppet.current?.drowsy()) puppet.current?.actor.enter("wave"); }} />
        {words && <span key={words} className="j-speech" aria-hidden="true">{words}</span>}
      </div>
      <span className="sr-only" aria-live="polite">{answer}</span>
    </div>
  );
}

const Inhabitant = whenNear(InhabitantDrawn);
export default Inhabitant;
