import Link from "next/link";
import type { ReactNode } from "react";
import { agent, interests, manuscript, notebook, placement, standing } from "@/content/research";
import { Stretch } from "../journey/scenery";
import Reading from "./Reading";
import Workings from "./Workings";

/** Written in the admin area, if anything is. */
export interface Note { title?: string; subtitle?: string; content?: string }
export interface Article { id: string; slug: string; title: string; description?: string }

const ROOMS = [
  { id: "hall", name: "Main Hall", note: "Where you came in" },
  { id: "appointment", name: "Current Internship", note: placement.organisation },
  { id: "archives", name: "Research Archives", note: `${interests.length} interests` },
  { id: "manuscripts", name: "Manuscript Room", note: "One initiative, ongoing" },
  { id: "chamber", name: "Experimental Chamber", note: "One prototype" },
  { id: "observatory", name: "Observatory", note: "How far along it all is" },
];

/** One sign for each interest, cut into its stone. */
const SIGNS = [
  "M24 8V40M10 16L24 8L38 16M10 32L24 40L38 32M10 16V32M38 16V32", "M8 38L18 20L28 30L40 8M40 8H30M40 8V18", "M6 24C14 10 34 10 42 24C34 38 14 38 6 24ZM24 18A6 6 0 1 0 24 30A6 6 0 1 0 24 18", "M10 8H32L38 14V40H10ZM17 24L22 30L32 18", "M24 6L40 12V24C40 34 32 40 24 43C16 40 8 34 8 24V12ZM24 18V30M18 24H30",
];

const Heading = ({ id, over, children, under }: { id: string; over: string; children: ReactNode; under: ReactNode }) => (
  <header className="l-head"><p>{over}</p><h2 id={id}>{children}</h2><div>{under}</div></header>
);

/** The rooms under the nave. All of it comes from content/research.ts. */
export default function Halls({ articles, notes }: { articles: Article[]; notes: Note[] }) {
  const part = (heading: string) => notebook.passages.find((passage) => passage.heading === heading)!;
  const of = (heading: string) => manuscript.passages.find((passage) => passage.heading === heading)!.text!;
  return (
    <div className="l-halls">
      <nav id="index" className="l-index" aria-label="Rooms of the library">
        <ul>{ROOMS.map(({ id, name, note }) => <li key={id}><a href={`#${id}`}><strong>{name}</strong><span>{note}</span></a></li>)}</ul>
      </nav>

      <Stretch id="appointment" labelledBy="appointment-heading" className="l-room l-appointment">
        <article className="l-charter" aria-labelledby="appointment-heading">
          <p className="l-now">Now</p>
          <p className="l-hand">My current internship</p>
          <h2 id="appointment-heading">{placement.title}</h2>
          <p className="l-house">{placement.organisation}</p>
          <p className="l-status">{placement.tenure}</p>
          <p className="l-lead">{placement.summary}</p>
          <h3>What the role covers</h3>
          <ul>{placement.duties.map((duty) => <li key={duty}>{duty}</li>)}</ul>
        </article>
      </Stretch>
      <div className="l-ledge" aria-hidden="true" />

      <Stretch id="archives" labelledBy="archives-heading" className="l-room">
        <Heading id="archives-heading" over="Research Archives" under={<p>My research interests. An interest is a direction, not a finished result, so each one says where it shows in real work so far.</p>}>What I am curious about</Heading>
        <ul className="l-stones">
          {interests.map(({ title, shows }, i) => (
            <li key={title}>
              <svg viewBox="0 0 48 48" aria-hidden="true"><path d={SIGNS[i % SIGNS.length]} /></svg>
              <h3>{title}</h3>
              {shows.length > 0 && <div><p>Where it shows so far</p><ul>{shows.map(({ name, how, href }) => <li key={name}>{href.startsWith("/") ? <Link href={href}>{name}</Link> : <a href={href}>{name}</a>}: {how}</li>)}</ul></div>}
            </li>
          ))}
        </ul>
      </Stretch>
      <div className="l-ledge" aria-hidden="true" />

      <Stretch id="manuscripts" labelledBy="manuscripts-heading" className="l-room">
        <Heading id="manuscripts-heading" over="Manuscript Room" under={<p>An ongoing investigation. This is work in progress, written down as it stands today.</p>}>{manuscript.title}</Heading>
        <article className="l-manuscript" aria-labelledby="manuscripts-heading">
          <div>
            <p className="l-status">{manuscript.status}</p>
            <p className="l-first">{of("What we do")}</p>
            <h3>Aim</h3><p>{of("Aim")}</p>
            <h3>Problem</h3><p>{of("Problem")}</p>
          </div>
          <div>
            <p className="l-seal">Backed by<strong>CERT-In</strong></p>
            <h3>My role</h3><p>{of("My role")}</p>
            <h3>What we found and fixed</h3><p>{of("What we found and fixed")}</p>
            <h3>Approach</h3><p>{of("Approach")}</p>
            <p className="l-margin"><strong>Not written yet.</strong> {manuscript.unwritten}</p>
            <Reading volume={manuscript}>Read the whole manuscript</Reading>
          </div>
        </article>
        {notes.map(({ title, subtitle, content }) => <section key={title} className="l-letter"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{content && <p>{content}</p>}</section>)}
        {articles.length > 0 && (
          <section className="l-letter"><h3>Research articles</h3><ul>{articles.map(({ id, slug, title, description }) => <li key={id}><Link href={`/research/${slug}`}>{title}</Link>{description && <p>{description}</p>}</li>)}</ul></section>
        )}
      </Stretch>
      <div className="l-ledge" aria-hidden="true" />

      <Stretch id="chamber" labelledBy="chamber-heading" className="l-room">
        <Heading id="chamber-heading" over="Experimental Chamber" under={<p>A separate technical project, which I developed to help the initiative check its records.</p>}>{agent.title}</Heading>
        <div className="l-bench">
          <article className="l-notebook" aria-labelledby="chamber-heading">
            <p className="l-status">{agent.status}</p>
            <p className="l-lead">An AI-powered educational data verification system.</p>
            <h3>Problem</h3><p>{part("Problem").text}</p>
            <h3>My part</h3><p>{part("My part").text}</p>
            <h3>Built with</h3><ul className="l-tools">{agent.techStack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            <div className="l-doors"><Reading volume={notebook}>Read the full notes</Reading><a href={agent.githubUrl} target="_blank" rel="noopener noreferrer">See the code on GitHub</a></div>
          </article>
          <div>
            <section className="l-scroll"><h3>How a record is checked</h3><ol>{agent.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
            <aside className="l-pinned"><h3>Known limitations</h3><p>{part("Known limitations").text}</p></aside>
          </div>
        </div>
        <figure className="l-figure">
          <figcaption><h3>The workings, part by part</h3><p>A drawing of how the parts follow one another. It is a picture, not a running system. {agent.inside!.source}</p></figcaption>
          <Workings parts={agent.inside!.parts} />
        </figure>
      </Stretch>
      <div className="l-ledge" aria-hidden="true" />

      <Stretch id="observatory" labelledBy="observatory-heading" className="l-room l-dome">
        <Heading id="observatory-heading" over="Observatory" under={<p>Everything in the library, sorted by how far along it is.</p>}>What is known, and what is not</Heading>
        <ol className="l-sky">
          {standing.map(({ kind, means, holds, href }) => (
            <li key={kind} data-empty={holds.length === 0 || undefined}>
              <h3>{kind}</h3><p>{means}</p>
              {holds.length ? <ul>{holds.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="l-hand">Nothing here yet. This star is waiting.</p>}
              {href && <a href={href}>Go there<span className="sr-only">: {kind}</span></a>}
            </li>
          ))}
        </ol>
      </Stretch>
    </div>
  );
}
