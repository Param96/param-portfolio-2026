"use client";

import { useRef, useState } from "react";
import { ask, type Steps } from "../../kingdom/ask";
import { isPrivate, type Answer } from "../../kingdom/story";

const TRIES = ["What is the AI Verify Agent?", "Does a bigger network catch more spam?", "What is his phone number?", "What is his favourite food?"] as const;
interface Told { question: string; answer: Answer; steps?: Steps; /** Turned away before anything was searched. */ declined: boolean }

const MODEL = { wrote: "A language model wrote an answer from those passages and nothing else.", "not in the book": "Nothing in the book answers this, so no answer was written.", away: "The model could not be reached, so nothing was written." } as const;
const CHECK = { passed: "Every figure and address in it is in the passages, so it may be spoken.", stopped: "Something in it was not in the passages, so it was thrown away.", "not needed": "Nothing was written, so there was nothing to check." } as const;

function stages({ steps, answer, declined }: Told): { name: string; state: "done" | "stopped" | "skipped"; text: string }[] {
  if (declined) return [{ name: "At the gate", state: "stopped", text: "This is a private matter. It is turned away here, before anything is searched." }, ...["Search the book", "Write", "Check"].map((name) => ({ name, state: "skipped" as const, text: "Never reached." }))];
  const spoken = { name: "Speak", state: "done" as const, text: answer.trouble ? (answer.facts.length ? "He read this from the book itself, with no model:" : "He said that he did not know:") : "He said:" };
  if (!steps && !answer.trouble) return [...["Search the book", "Write", "Check"].map((name) => ({ name, state: "skipped" as const, text: "Not needed. He knew this one by heart." })), spoken];
  const open = steps?.found.filter(({ how }) => how === "Always open here").length ?? 0, count = (steps?.found.length ?? 0) - open, matched = count === 1 ? "1 passage" : `${count} passages`;
  const lost = { state: "stopped" as const, text: "The server could not be reached, or it is busy." };
  return [
    { name: "At the gate", state: "done", text: "Not a private question, so it may pass." },
    steps ? { name: "Search the book", state: "done", text: `${matched} matched the words.${open ? ` ${open} more ${open === 1 ? "is" : "are"} always open on this page.` : ""}` } : { name: "Search the book", ...lost },
    steps ? { name: "Write", state: steps.model === "wrote" ? "done" : "stopped", text: MODEL[steps.model] } : { name: "Write", state: "skipped", text: "Never reached." },
    steps ? { name: "Check", state: steps.check === "not needed" ? "skipped" : steps.check === "passed" ? "done" : "stopped", text: CHECK[steps.check] } : { name: "Check", state: "skipped", text: "Never reached." },
    spoken,
  ];
}

/** Sir Quillion's own way to an answer, one step at a time. It is the same assistant that answers in his chat. */
export default function Pipeline() {
  const [text, setText] = useState(""), [told, setTold] = useState<Told | null>(null), [waiting, setWaiting] = useState(""), turn = useRef(0);
  const put = async (said: string) => {
    const question = said.trim();
    if (!question || waiting) return;
    const mine = ++turn.current, declined = isPrivate(question);
    let steps: Steps | undefined;
    setText(""); setWaiting(question);
    const answer = await ask(question, [], { page: "lab", onSteps: (found) => { steps = found; } });
    if (mine === turn.current) { setTold({ question, answer, steps, declined }); setWaiting(""); }
  };
  return (
    <article id="pipeline" className="x-plate a-plate" aria-labelledby="pipeline-heading">
      <header><p className="x-kind" data-kind="Working parts">Working on this site</p><h3 id="pipeline-heading">How Sir Quillion finds an answer</h3><p>Ask him something, and see each step he really took.</p></header>
      <form className="a-ask" onSubmit={(event) => { event.preventDefault(); void put(text); }}><label className="b-write">Your question<input value={text} maxLength={200} onChange={(event) => setText(event.target.value)} /></label><button type="submit" className="j-button" disabled={!text.trim() || !!waiting}>Ask</button></form>
      <div className="b-tries" role="group" aria-label="Questions to try">{TRIES.map((line) => <button key={line} type="button" disabled={!!waiting} onClick={() => void put(line)}>{line}</button>)}</div>
      <div role="status" className="a-trace">
        {waiting ? <p className="b-wait">He is looking up “{waiting}”</p> : !told ? <p className="a-small">Nothing asked yet. The third one is worth a try.</p> : (
          <>
            <p className="a-line">“{told.question}”</p>
            <ol className="a-steps">{stages(told).map(({ name, state, text }) => (
              <li key={name} data-state={state}><strong>{name}</strong><span>{text}</span>
                {name === "Search the book" && told.steps && <details><summary>See the passages</summary><ul>{told.steps.found.map(({ about, opening, how, words }) => <li key={opening}><em>{about} · {how.toLowerCase()}{words.length > 0 && ` · ${words.join(", ")}`}</em>{opening}</li>)}</ul></details>}
                {name === "Speak" && <blockquote><p>{told.answer.remark}</p>{told.answer.facts.map(({ title, text }) => <p key={text}>{title && <strong>{title}{/[.?!]$/.test(title) ? " " : ". "}</strong>}{text}</p>)}</blockquote>}
              </li>
            ))}</ol>
            {told.declined && <blockquote><p>{told.answer.remark}</p></blockquote>}
          </>
        )}
      </div>
      <dl className="a-may"><div><dt>He may</dt><dd>Read the facts written for this site, and Param’s public GitHub records.</dd></div><div><dt>He may not</dt><dd>Browse the web, change anything, or answer private questions.</dd></div><div><dt>What you ask</dt><dd>It is sent to this site’s server, and to Google’s Gemini when it is in reach. This page does not keep it.</dd></div></dl>
    </article>
  );
}
