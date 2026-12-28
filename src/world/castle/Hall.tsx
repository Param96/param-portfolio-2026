"use client";

import Image from "next/image";
import posthog from "@/lib/track";
import { ChevronDown, ExternalLink, Github } from "lucide-react";
import type { CSSProperties } from "react";
import type { Project } from "@/content/projects";
import { Lantern } from "../environment/props";
import Artefact, { SHOWS } from "../journey/Artefact";
import { Painted, Signboard, Stretch } from "../journey/scenery";
import { ROOMS, SPARE_ROOM } from "./rooms";

/** What stands in the room: a model of the idea, a real screenshot, or a name over a door. */
function Exhibit({ project }: { project: Project }) {
  const { painting } = ROOMS[project.slug] ?? SPARE_ROOM;
  return (
    <div className={`c-room c-room-${painting}`}>
      <Painted name={painting} />
      {SHOWS[project.slug] && <><Artefact slug={project.slug} title={project.title} /><p className="c-label">An impression: {SHOWS[project.slug]}.</p></>}
      {project.image && <div className="c-canvas"><Image fill src={project.image.src} alt={project.image.alt} sizes="(max-width: 899px) 88vw, 480px" /></div>}
      {painting === "shopfront" && <p className="c-board" aria-hidden="true">{project.title}</p>}
    </div>
  );
}

/** The record pinned beside it. Everything here comes from content/projects.ts. */
export function Record({ project }: { project: Project }) {
  const { slug, title, category, status, summary, details, steps, techStack, githubUrl, liveUrl } = project;
  return (
    <article className="c-record" aria-labelledby={`${slug}-name`}>
      <p className="c-status" data-status={status}><strong>{status}</strong><span>{category}</span></p>
      <h3 id={`${slug}-name`}>{title}</h3>
      <p className="c-summary">{summary}</p>
      <dl>{details.map(({ label, text }) => <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}</dl>
      {steps.length > 0 && <><h4>How it works</h4><ol className="c-steps">{steps.map((step) => <li key={step}>{step}</li>)}</ol></>}
      <h4>Built with</h4>
      <ul className="j-labels">{techStack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
      {(liveUrl || githubUrl) && (
        <div className="c-links">
          {liveUrl && <a className="j-button" href={liveUrl} target="_blank" rel="noopener noreferrer" onClick={() => posthog.capture("system_access_production", { project: title })}>Open the site<span className="sr-only">: {title}</span><ExternalLink aria-hidden="true" /></a>}
          {githubUrl && <a className="j-button j-button-plain" href={githubUrl} target="_blank" rel="noopener noreferrer" onClick={() => posthog.capture("system_access_github", { project: title })}>View the code<span className="sr-only">: {title}</span><Github aria-hidden="true" /></a>}
        </div>
      )}
    </article>
  );
}

/** The drawing kept in the beam below each room: the invention taken apart. A real <details>, so it opens without JavaScript. */
export function Drawing({ title, inside }: { title: string; inside: NonNullable<Project["inside"]> }) {
  return (
    <details className="c-drawer">
      <summary>Look inside {title}<ChevronDown aria-hidden="true" /></summary>
      <div className="c-drawing">
        <h4>{title}, part by part</h4>
        <ol>{inside.parts.map(({ name, text }) => <li key={name}><strong>{name}</strong><p>{text}</p></li>)}</ol>
        <p className="c-source">{inside.source}</p>
      </div>
    </details>
  );
}

/** The castle, cut away so that every invention has a storey of its own. */
export default function Hall({ projects }: { projects: Project[] }) {
  // Featured first, and otherwise in the order of content/projects.ts.
  const rooms = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <Stretch id="inventions" labelledBy="inventions-heading" className="c-hall">
      <div className="c-porch">
        <Signboard id="inventions-heading" kicker="mind the cogs">The Hall of Inventions</Signboard>
      </div>
      <div className="c-floor" aria-hidden="true" />
      <ol className="c-storeys">
        {rooms.map((project, index) => {
          const { name, tint } = ROOMS[project.slug] ?? SPARE_ROOM;
          return (
            <li key={project.slug} id={project.slug} className="c-storey" data-side={index % 2 ? "right" : "left"} style={{ "--tint": tint } as CSSProperties}>
              <div className="c-bay">
                <p className="c-plate">{name}</p>
                <svg className="c-lantern" viewBox="-30 0 60 110" aria-hidden="true"><Lantern /></svg>
                <Exhibit project={project} />
                <Record project={project} />
              </div>
              <div className="c-floor" aria-hidden="true" />
              {project.inside && <Drawing title={project.title} inside={project.inside} />}
            </li>
          );
        })}
      </ol>
    </Stretch>
  );
}
