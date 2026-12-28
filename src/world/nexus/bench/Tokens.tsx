"use client";

import { useState } from "react";
import { cut, JOINS } from "./pieces";

const TRIES = ["The robot is learning to read.", "Unbelievable! Understanding misunderstandings.", "supercalifragilistic", "2 + 2 = 4"];
/** A space at the front of a token is part of it, so it is drawn. */
const seen = (text: string) => text.replace(/ /g, "␣").replace(/\n/g, "↵");

/** Cuts a sentence with a real byte-pair tokenizer. What is typed stays on this page. */
export default function Tokens() {
  const [text, setText] = useState(TRIES[0]);
  const [joins, setJoins] = useState(JOINS.length);
  const tokens = cut(text, joins), strange = tokens.some(({ id }) => id === undefined);
  return (
    <div className="b-stack">
      <label className="b-write">Your sentence<textarea rows={2} maxLength={240} value={text} onChange={(event) => setText(event.target.value)} /></label>
      <div className="b-tries">{TRIES.map((line) => <button key={line} type="button" onClick={() => setText(line)}>{line}</button>)}</div>
      <div className="b-screen">
        <p>What the model reads</p>
        <ol className="b-tokens" aria-label="Tokens">{tokens.map(({ text: piece, id }, i) => <li key={i} data-odd={id === undefined || undefined}><span>{seen(piece)}</span><small>{id ?? "new"}</small></li>)}</ol>
        <dl className="b-counts" role="status"><div><dt>Tokens</dt><dd>{tokens.length}</dd></div><div><dt>Characters</dt><dd>{[...text].length}</dd></div><div><dt>Characters in each token</dt><dd>{tokens.length ? ([...text].length / tokens.length).toFixed(1) : "0"}</dd></div></dl>
      </div>
      <label className="b-slide">Pieces it has learned to join <output>{joins} of {JOINS.length}</output><input type="range" min="0" max={JOINS.length} value={joins} onChange={(event) => setJoins(Number(event.target.value))} /></label>
      <p>{joins === 0 ? "It knows only single characters, so every character is a token." : `The last piece it learned was “${seen(JOINS[joins - 1].join(""))}”, made by joining “${seen(JOINS[joins - 1][0])}” and “${seen(JOINS[joins - 1][1])}”.`} Slide it to zero and back to watch letters gather into words. The ␣ is a space, and it belongs to the token.</p>
      {strange && <p className="b-aside">Tokens marked “new” hold characters that were not in the passage it learned from. Large models start from bytes, so nothing is ever new to them.</p>}
    </div>
  );
}
