"use client";

import posthog from "@/lib/track";
import { ExternalLink, Github, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Repository } from "@/lib/github/archive";
import { Counts } from "./pieces";
import { shelfNames, written } from "./stacks";

const SOURCES = { github: "From its description on GitHub.", readme: "From the opening of its README.", site: "Written for this site, after reading what is in it." };

/** One repository, taken down and opened. */
export default function Folio({ repository, byHandAsOf, onClose }: { repository: Repository; byHandAsOf: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
    dialog.current?.querySelector("button")?.focus();
  }, []);
  const { name, url, description, describedBy, languages, topics, demo, readme, isFork, forkedFrom, archived, byHandAt, project } = repository;
  // The description is not said twice when it is the README's own first words.
  const paragraphs = readme ? readme.paragraphs.slice(describedBy === "readme" ? 1 : 0) : [];

  return (
    // Escape is built in; this adds a click outside the pages. Keyboard users have the Close button.
    <dialog ref={dialog} className="a-folio" aria-labelledby="folio-name" onClose={onClose} onClick={(event) => { if (event.target === dialog.current) dialog.current.close(); }}>
      <div className="a-pages">
        <button type="button" className="a-close" onClick={() => dialog.current?.close()}>Close<X aria-hidden="true" /></button>
        <p className="a-filed">{[repository.featured && "Featured", ...shelfNames(repository)].filter(Boolean).join(" · ")}</p>
        <h3 id="folio-name">{name}</h3>
        {(isFork || archived) && <p className="a-fork">{isFork && <>A fork of <strong>{forkedFrom ?? "somebody else’s repository"}</strong>, so most of it is other people’s work. </>}{archived && "Archived: no longer being changed."}</p>}
        <p className="a-about">{description ?? "It has no description on GitHub."}</p>
        {describedBy && <p className="a-small">{SOURCES[describedBy]}</p>}
        <Counts repository={repository} />

        <dl>
          <div><dt>Created</dt><dd>{written(repository.createdAt)}</dd></div>
          <div><dt>Last push</dt><dd>{written(repository.pushedAt)}</dd></div>
          {byHandAt && <div><dt>Last change not made by a bot</dt><dd>{written(byHandAt)}<small>Checked on {written(byHandAsOf)}</small></dd></div>}
          <div><dt>Languages</dt><dd>{languages.length ? languages.join(", ") : "None that GitHub recognises"}</dd></div>
          <div><dt>Topics</dt><dd>{topics.length ? topics.join(", ") : "None set on GitHub"}</dd></div>
        </dl>

        {paragraphs.length > 0 && <><h4>From the README</h4><blockquote>{paragraphs.map((text) => <p key={text}>{text}</p>)}</blockquote></>}
        {readme && readme.sections.length > 0 && <><h4>The README also covers</h4><ul className="j-labels">{readme.sections.map((section) => <li key={section}>{section}</li>)}</ul></>}
        {isFork && <p className="a-small">Its README belongs to the original authors, so it is not quoted here.</p>}
        {project && <p className="a-room">This one has a room in the castle, where its parts were checked against the code. <a href={`#${project}`} onClick={() => dialog.current?.close()}>Go to its room</a></p>}

        <div className="c-links">
          <a className="j-button" href={url} target="_blank" rel="noopener noreferrer" onClick={() => posthog.capture("system_access_github", { project: name })}>View on GitHub<span className="sr-only">: {name}</span><Github aria-hidden="true" /></a>
          {demo && <a className="j-button j-button-plain" href={demo} target="_blank" rel="noopener noreferrer" onClick={() => posthog.capture("system_access_production", { project: name })}>Open the live demo<span className="sr-only">: {name}</span><ExternalLink aria-hidden="true" /></a>}
        </div>
      </div>
    </dialog>
  );
}
