import type { ReactNode } from "react";
import { board, pad, type Filed } from "@/content/logbook";
import { INVESTIGATIONS, machine } from "@/content/workshop";
import Workshop from "./agents/Workshop";
import Floor from "./Floor";
import Logbook from "./logbook/Logbook";
import Near from "./Near";
import Portal from "./Portal";
import Workbench from "./Workbench";

const ROOMS = [
  { id: "nexus", name: "Knowledge Pool", note: "Where you came in" },
  { id: "floor", name: "Experimentation Floor", note: `${INVESTIGATIONS.length} things I tried` },
  { id: "reactor", name: "Experiment Reactor", note: "Re-run one yourself" },
  { id: "observatory", name: "Model Observatory", note: "Results I recorded" },
  { id: "agents", name: "Agent Workshop", note: "Look inside two of them" },
  { id: "workbench", name: "Researcher’s Workbench", note: "What I am exploring" },
  { id: "logbook", name: "Experimental Logbook", note: "Notes to myself" },
  { id: "portal", name: "Departure Portal", note: "The way out" },
];
const Heading = ({ id, over, children, under }: { id: string; over: string; children: ReactNode; under: string }) => (
  <header className="x-head"><p>{over}</p><h2 id={id}>{children}</h2><p>{under}</p></header>
);

const Honest = ({ of }: { of: Parameters<typeof machine>[0] }) => <p className="m-honest"><span className="x-kind" data-kind={machine(of).kind}>{machine(of).kind}</span> <strong>How real is this?</strong> {machine(of).honest} </p>;

const Seam = () => <div className="x-seam" aria-hidden="true" />;

/** The rooms under the pool: what Param tried, the means to try some of it again, and what is still open. */
export default function Laboratory({ log }: { log: Filed[] }) {
  return (
    <div id="laboratory" className="x-lab">
      <div className="x-roots" aria-hidden="true" />
      <nav className="x-rooms" aria-label="Rooms of the laboratory">
        <ul>{ROOMS.map(({ id, name, note }) => <li key={id}><a href={`#${id}`}><strong>{name}</strong><span>{note}</span></a></li>)}</ul>
      </nav>
      <section id="floor" className="x-room x-wide" aria-labelledby="floor-heading">
        <Heading id="floor-heading" over="Pick something up" under="Five things I wanted to know, what I did about them, and what is still untested.">The Experimentation Floor</Heading>
        <Floor />
      </section>
      <Seam />
      <section id="reactor" className="x-room x-wide" aria-labelledby="reactor-heading">
        <Heading id="reactor-heading" over="Mind the steam" under="A classifier of mine once scored 100%. Run it again here, spoil some of the labels, and see what that score was worth.">{machine("reactor").title}</Heading>
        <Near machine="reactor" />
        <Honest of="reactor" />
      </section>
      <Seam />
      <section id="observatory" className="x-room x-wide" aria-labelledby="observatory-heading">
        <Heading id="observatory-heading" over="Two stations, one test" under="A score means little until you know what a guess would get. Put two of my recorded runs side by side.">{machine("observatory").title}</Heading>
        <Near machine="observatory" />
        <Honest of="observatory" />
      </section>
      <Seam />
      <section id="agents" className="x-room x-wide" aria-labelledby="agents-heading">
        <Heading id="agents-heading" over="The lids are off" under="One of these answers questions on this site. The other shows how far my first try at teamwork got.">{machine("agents").title}</Heading>
        <Workshop />
        <Honest of="agents" />
      </section>
      <Seam />
      <section id="workbench" className="x-room" aria-labelledby="workbench-heading">
        <Heading id="workbench-heading" over="The tea is still warm" under="What I am exploring now, and what I have not finished.">The Researcher’s Workbench</Heading>
        <Workbench />
      </section>
      <Seam />
      <section id="logbook" className="x-room x-wide" aria-labelledby="logbook-heading">
        <Heading id="logbook-heading" over="From the researcher’s desk" under="Observations, comparisons, failed attempts and questions, in my own words.">The Experimental Logbook</Heading>
        <Logbook board={board(log)} pad={pad(log)} total={log.length} />
      </section>
      <Seam />
      <section id="portal" className="x-room x-last" aria-labelledby="portal-heading">
        <Heading id="portal-heading" over="The Departure Portal" under="Intelligence grows through curiosity. There is always another question waiting to be explored.">The Experiment Never Ends</Heading>
        <Portal />
      </section>
    </div>
  );
}
