"use client";

import type { ReactNode } from "react";
import { useLivingSystemStore } from "@/lib/store";
import { KEEPER } from "../behaviour/routines";
import { herald, keeper } from "../characters/knights";
import { Person } from "../characters/Person";
import { Blanket } from "../characters/slumber";
import { AFTER_DARK, ASLEEP, LINES, PATH_LINES } from "../home/lines";
import { whenNear } from "../journey/near";
import { usePuppet, type Part } from "../journey/puppet";
import Encounter from "./Encounter";
import { INVITATION } from "./words";

const START = KEEPER.stand.motion(1, 1);
/** His two sets of clothes: armour at his own castle, and the herald's cape when he is visiting. */
const DRESS = {
  keeper: { look: keeper, part: { who: "keeper", routine: KEEPER, start: "stand", as: { reading: "read", interacting: "stand" } } },
  herald: { look: herald, part: { who: "herald", routine: KEEPER, start: "stand", as: { reading: "read", interacting: "stand" } } },
} satisfies Record<string, { look: typeof keeper; part: Part }>;

interface Props {
  as?: keyof typeof DRESS;
  /** His first line at this spot. */
  greeting?: string;
  /** His first line here after dark. */
  late?: string;
  /** Faces left instead of right. */
  flip?: boolean;
  /** Something he remarks on nearby, shown in place of the invitation. */
  saying?: string;
  className?: string;
  children?: ReactNode;
}

/**
 * Sir Quillion, anywhere in the world. Placing him is all a page has to do: the invitation and the chat come with him.
 * The page needs `.world`, its colours (worldColourCss) and journey.css, like everyone else who lives here.
 */
function QuillionDrawn({ as = "herald", greeting = INVITATION, flip = false, late, saying, className = "", children }: Props) {
  const { look, part } = DRESS[as];
  const { root, puppet } = usePuppet(part, `${as} ${className}`);
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const own = as === "keeper" ? LINES.keeper(time) : time === "night" ? ASLEEP.herald.slice(1) : time === "dusk" ? [AFTER_DARK.herald, ...PATH_LINES.herald] : PATH_LINES.herald;

  return (
    <div ref={root} className={`j-person q-knight ${className}`}>
      {children}
      <div className="j-body">
        <svg viewBox="-105 -262 210 282" className={flip ? "w-flip" : undefined} aria-hidden="true">
          <ellipse cx="4" cy="2" rx="52" ry="8" fill="#120d18" opacity=".26" />
          <Person look={look} pose={START} />
          <Blanket colour="cape" trim="gold" />
        </svg>
        <Encounter
          className="j-hello" lines={[greeting, ...own]} saying={saying} late={late}
          onGreet={() => { puppet.current?.attend(true); puppet.current?.actor.enter("salute"); }}
          onRest={() => puppet.current?.attend(false)}
          onHover={() => { if (puppet.current?.actor.state === "stand") puppet.current.actor.enter("wave"); }}
        />
      </div>
    </div>
  );
}

const Quillion = whenNear(QuillionDrawn);
export default Quillion;
