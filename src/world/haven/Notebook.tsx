"use client";

import Link from "next/link";
import { useState } from "react";
import { dated, type Leaf } from "@/content/stories";

const TO_A_PAGE = 2;

function Entry({ leaf }: { leaf: Leaf }) {
  return (
    <article>
      <p className="h-facts">{leaf.writtenAt && <time dateTime={leaf.writtenAt}>{dated(leaf.writtenAt)}</time>}{leaf.kind && <span>{leaf.kind}</span>}</p>
      {leaf.title && <h3>{leaf.title}</h3>}
      {leaf.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      {leaf.story && <Link href={`/blog/${leaf.story.slug}`}>Goes with “{leaf.story.title}”</Link>}
    </article>
  );
}

/** The Storyteller's Journal: short thoughts from the CMS, two to an opening. With none, its pages are blank and say so. */
export default function Notebook({ leaves }: { leaves: Leaf[] }) {
  const [at, setAt] = useState(0), openings = Math.ceil(leaves.length / TO_A_PAGE), shown = leaves.slice(at * TO_A_PAGE, (at + 1) * TO_A_PAGE);
  return (
    <section id="journal" className="h-journal" aria-labelledby="journal-heading">
      <header className="h-head">
        <h2 id="journal-heading">The Storyteller’s Journal</h2>
        <p>Short thoughts, too small to be a story.</p>
      </header>
      <div className="h-notebook" data-blank={!leaves.length || undefined}>
        <div className="h-leaf">{shown[0] ? <Entry key={shown[0].id} leaf={shown[0]} /> : <p className="h-hand">Nothing is written here yet. The ink is ready.</p>}</div>
        <div className="h-leaf">{shown[1] && <Entry key={shown[1].id} leaf={shown[1]} />}</div>
      </div>
      {openings > 1 && (
        <div className="h-turn">
          <button type="button" className="j-button j-button-plain" disabled={at === 0} onClick={() => setAt(at - 1)}>Newer page</button>
          <p role="status">Page {at + 1} of {openings}</p>
          <button type="button" className="j-button j-button-plain" disabled={at === openings - 1} onClick={() => setAt(at + 1)}>Older page</button>
        </div>
      )}
    </section>
  );
}
