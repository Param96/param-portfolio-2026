"use client";

import { useState } from "react";
import { feel, TRIES } from "./mood";

/** A word list and a few rules, shown working. It says so, and gives no confidence it does not have. */
export default function Sentiment() {
  const [text, setText] = useState<string>(TRIES[0]);
  const { words, total, verdict } = feel(text), found = words.filter(({ why }) => why);
  return (
    <div className="b-stack">
      <label className="b-write">Your sentence<textarea rows={2} maxLength={240} value={text} onChange={(event) => setText(event.target.value)} /></label>
      <div className="b-tries">{TRIES.map((line) => <button key={line} type="button" onClick={() => setText(line)}>{line}</button>)}</div>
      <div className="b-screen">
        <p>What the rules noticed</p>
        <p className="b-words">{words.map(({ text: word, score, part }, i) => <span key={i} data-mood={score > 0 ? "up" : score < 0 ? "down" : part}>{word}</span>)}</p>
        <div className="b-scale" aria-hidden="true"><i style={{ left: `${50 + Math.max(-48, Math.min(48, total * 6))}%` }} /></div>
        <p className="b-verdict" role="status" data-mood={verdict}><strong>{text.trim() ? verdict : "Waiting for words"}</strong><span>Score {total > 0 ? "+" : ""}{total}. Positive from +1, negative from −1.</span></p>
      </div>
      {found.length > 0 ? <ul className="b-why">{found.map(({ text: word, score, why }, i) => <li key={i}><strong>{word}</strong>{score !== 0 && <b>{score > 0 ? "+" : ""}{score}</b>}<span>{why}</span></li>)}</ul> : <p>None of these words are on its list, so it has nothing to say. That is not the same as knowing the sentence is neutral.</p>}
      <p className="b-aside">Now try “Oh great, it broke again.” A person hears the sigh. A word list hears “great”.</p>
    </div>
  );
}
