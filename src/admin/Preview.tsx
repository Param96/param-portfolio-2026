"use client";

import type { Project } from "@/content/projects";
import { gather, headings, toRead } from "@/content/stories";
import { readWriting } from "@/content/writing";
import type { Entry } from "@/lib/cms/kinds";
import { Drawing, Record } from "@/world/castle/Hall";
import Notebook from "@/world/haven/Notebook";
import Prose from "@/world/haven/Prose";
import Content from "@/world/nexus/logbook/Content";
import Album from "@/world/haven/Album";
import { lay, type Collection } from "@/content/travels";
import "@/world/world.css";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/haven/haven.css";
import "@/world/library/reading.css";
import "@/world/nexus/nexus.css";
import "@/world/nexus/machines.css";

const text = (value: unknown) => (typeof value === "string" ? value : "");
const list = (value: unknown) => (Array.isArray(value) ? value : []);
const read = (value: unknown) => readWriting(text(value));

/** The entry drawn with the same pieces as the real page. */
export default function Preview({ kind, entry }: { kind: string; entry: Entry }) {
  const title = text(entry.title) || "Untitled";
  if (kind === "journal") return <Notebook leaves={gather([{ ...entry, _id: "preview", body: text(entry.body) || "Nothing written yet." }])} />;
  if (kind === "projects") {
    const details = list(entry.details).filter((row) => row.label && row.text), inside = entry.inside as Project["inside"] | undefined, parts = list(inside?.parts).filter((part) => part.name);
    const project = { ...entry, title, slug: "preview", details, steps: list(entry.steps).filter(Boolean), techStack: list(entry.techStack) } as unknown as Project;
    return <div className="c-storey d-storey"><Record project={project} />{parts.length > 0 && <Drawing title={title} inside={{ source: text(inside?.source), parts }} />}</div>;
  }
  if (kind === "travels") {
    const [journey] = lay([{ ...entry, title, destination: text(entry.destination) || "Somewhere", country: text(entry.country), intro: text(entry.intro), pages: list(entry.pages) } as unknown as Collection]);
    return journey ? <article className="h-page d-sheet"><Album journey={journey} heading="h2" /></article> : <p className="d-blank">Add a photograph to see the page.</p>;
  }
  if (kind === "notes") return <article className="x-open x-leaf d-leaf"><h3>{title}</h3><p className="x-scrawl">{text(entry.body)}</p><div className="x-content"><Content blocks={read(entry.text) as never} /></div></article>;
  const blocks = toRead(read(entry.text), title), cover = (entry.cover as { src?: string; alt?: string } | undefined)?.src;
  return (
    <article className="h-page d-sheet">
      <header>
        <h1>{title}</h1>
        {text(entry.summary ?? entry.description) && <p className="h-summary">{text(entry.summary ?? entry.description)}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element -- It may not be on the site yet. */}
        {cover && <img src={cover} alt="" />}
      </header>
      <Prose blocks={blocks} titles={headings(blocks)} />
    </article>
  );
}
