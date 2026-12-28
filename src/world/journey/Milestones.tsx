import { roles, type Role, type RoleKind } from "@/content/profile";
import { Light } from "../environment/lights";
import Haunt from "../kingdom/Haunt";
import Inhabitant from "./Inhabitant";
import { Painted, Signboard, SmallLife, Stretch, Track, type Painting } from "./scenery";

/** Where each chapter happened. A new role falls back to the building for its kind. */
const PLACE: Record<string, Painting> = { "daten-and-wissen": "cabin", "cybersecurity-research": "tower", "e-cell": "stall", meraki: "stand", aspire: "lookout", yiic: "tent" };
const PLACE_FOR: Record<RoleKind, Painting> = { Research: "tower", Leadership: "stand", Programme: "lookout", Internship: "tent" };

const BEND = { left: "M50 0C50 20 27 22 27 50S50 80 50 100", right: "M50 0C50 20 73 22 73 50S50 80 50 100" };

function Milestone({ role, side, i }: { role: Role; side: "left" | "right"; i: number }) {
  return (
    <li className={`j-milestone j-from-${side}`}>
      <Track d={BEND[side]} />
      <Painted name={side === "left" ? "alder" : "blossom"} className="j-companion" />
      <Painted name={PLACE[role.id] ?? PLACE_FOR[role.kind]} className="j-place" />
      <Light kind="post" x={side === "left" ? "calc(50% + 58px)" : "calc(50% - 58px)"} y="34px" after={0.4 + i * 0.35} flip={side === "right"} />
      {role.id === "aspire" && <Light kind="crystal" x="calc(50% - 150px)" y="calc(100% - 40px)" width={52} after={1.5} className="n-wide" />}
      <article className={`j-note j-note-${role.kind.toLowerCase()}`}>
        <p className="j-kind">{role.kind}</p>
        <h3>{role.title}</h3>
        <p className="j-where">{role.organisation}</p>
        <p className="j-when">{role.tenure}</p>
        <p>{role.summary}</p>
        {role.duties && <ul className="j-leaves" aria-label="Responsibilities">{role.duties.map((item) => <li key={item}>{item}</li>)}</ul>}
        {role.focus && <ul className="j-labels" aria-label="Focus">{role.focus.map((item) => <li key={item}>{item}</li>)}</ul>}
      </article>
    </li>
  );
}

export default function Milestones() {
  return (
    <Stretch id="experience" labelledBy="experience-heading" className="j-experience">
      <SmallLife seed={3} petals={5} />
      <div className="n-lookout"><Painted name="watchtower" /><Haunt who="hoot" /></div>
      <header className="j-head">
        <Track d="M50 0V100" />
        <Signboard id="experience-heading" kicker="the path so far">Experience &amp; Leadership</Signboard>
        <Inhabitant who="guide" stroll={150} className="j-guide" />
      </header>
      <ol className="j-milestones">
        {roles.map((role, i) => <Milestone key={role.id} role={role} i={i} side={i % 2 ? "right" : "left"} />)}
      </ol>
    </Stretch>
  );
}
