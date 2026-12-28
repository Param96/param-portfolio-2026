"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { SECRETS, useLab, type Secret } from "./lab";

/** A slip of paper at the foot of the scene. It says what was touched, and stays until it is closed or the
 * scene is out of sight. It hangs from the page itself, so that on a phone it lies over the floating buttons, not under. */
export default function Slip() {
  const { card, found, shut, pick, find } = useLab();
  useEffect(() => {
    if (!card) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") shut(); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [card, shut]);
  // Leaving the page leaves nothing open behind.
  useEffect(() => shut, [shut]);
  return createPortal(
    <div role="status">
      {card && (
        <div className="x-slip" key={card.title}>
          <h2>{card.title}</h2>
          {card.formula && <p className="x-formula">{card.formula}</p>}
          <p>{card.text}</p>
          {card.list && <ul className="x-report">{card.list.map((line) => <li key={line}>{line}</li>)}</ul>}
          {card.notebook && <ul>{(Object.keys(SECRETS) as Secret[]).map((id) => <li key={id} data-found={found.includes(id) || undefined}>{found.includes(id) ? `${SECRETS[id].title}: found` : SECRETS[id].hint}</li>)}</ul>}
          {card.notebook && <button type="button" className="x-stuck" onClick={() => find("formula")}>Peel the stuck pages apart</button>}
          {card.go && <a href={card.go.href} onClick={() => { if (card.go!.investigation) pick(card.go!.investigation); shut(); }}>{card.go.label}</a>}
          <button type="button" className="x-shut" aria-label="Close" onClick={shut}><X aria-hidden="true" /></button>
        </div>
      )}
    </div>,
    document.body,
  );
}
