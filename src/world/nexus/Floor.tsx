"use client";

import { useEffect } from "react";
import { INVESTIGATIONS, investigation } from "@/content/workshop";
import { useLab } from "./lab";
import { Thing } from "./objects";

const ADDRESS = "#experiment-";
/** Five experiments, each a thing on the floor. Touch one and its record opens under it. */
export default function Floor() {
  const chosen = useLab((state) => state.chosen), pick = useLab((state) => state.pick);
  // A link to one experiment opens it, on arrival or later.
  useEffect(() => {
    const follow = () => { const found = location.hash.startsWith(ADDRESS) && investigation(location.hash.slice(ADDRESS.length)); if (found) { pick(found.id); requestAnimationFrame(() => document.getElementById(`experiment-${found.id}`)?.scrollIntoView()); } };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [pick]);
  return (
    <div className="f-floor">
      <div className="f-things" role="group" aria-label="Choose an experiment">
        {INVESTIGATIONS.map(({ id, sign, origin, drawing }) => <button key={id} type="button" aria-pressed={chosen === id} aria-controls={`experiment-${id}`} onClick={() => pick(id)}><Thing of={drawing} /><span className="f-sign"><strong>{sign}</strong><small>{origin}</small></span></button>)}
      </div>
      {INVESTIGATIONS.map(({ id, drawing, title, question, why, origin, approach, tools, observed, worked, failed, learned, status, limits, code, bench }) => (
        <article key={id} id={`experiment-${id}`} className="x-plate f-record" hidden={chosen !== id} aria-labelledby={`${id}-title`}>
          <header><div><p className="x-kind" data-kind={origin}>{origin}</p><h3 id={`${id}-title`}>{title}</h3><p className="f-question">{question}</p></div><Thing of={drawing} /></header>
          <div className="f-pages">
            <div>
              <h4>Why I looked</h4><p>{why}</p>
              <h4>What I did</h4><ol>{approach.map((step) => <li key={step}>{step}</li>)}</ol>
              <h4>Tools</h4><ul className="x-tags">{tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
              <h4>What worked</h4><p>{worked}</p>
            </div>
            <div>
              <h4>What I saw</h4><ul className="f-seen">{observed.map(({ text, proof }) => <li key={text}><span className="f-proof" data-proof={proof}>{proof}</span><span>{text}</span></li>)}</ul>
              <h4>What did not</h4><p>{failed}</p>
            </div>
          </div>
          <p className="f-learned"><strong>What I learned</strong> {learned}</p>
          <footer><p><strong>Where it stands:</strong> {status}</p><p><strong>Limits:</strong> {limits}</p><p className="f-links">{bench && <a href={bench.href} className="j-button">{bench.label}</a>}{code && <a href={code.href} className="b-link" target="_blank" rel="noopener noreferrer">{code.label}</a>}</p></footer>
        </article>
      ))}
    </div>
  );
}
