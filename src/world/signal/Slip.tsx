"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FINDS, useOutpost, type Find } from "./finds";

/** A slip of paper at the foot of the scene, for whatever was just found. It hangs from the page itself, so on a phone it lies over the floating buttons. */
export default function Slip() {
  const { card, found, shut } = useOutpost();
  useEffect(() => {
    if (!card) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") shut(); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [card, shut]);
  // Leaving the page leaves nothing open behind.
  useEffect(() => shut, [shut]);
  const thing: { title: string; text: string; go?: { href: string; label: string } } | null = card && card !== "list" ? FINDS[card] : null;
  return createPortal(
    <div role="status">
      {card && (
        <div className="o-slip" key={card}>
          <h2>{thing ? thing.title : "Lost post"}</h2>
          {thing ? <p>{thing.text}</p> : (
            <ul>{(Object.keys(FINDS) as Find[]).map((id) => <li key={id} data-found={found.includes(id) || undefined}>{found.includes(id) ? `${FINDS[id].title}: found` : FINDS[id].hint}</li>)}</ul>
          )}
          {thing?.go && <a href={thing.go.href} onClick={shut}>{thing.go.label}</a>}
          <button type="button" aria-label="Close" onClick={shut}><X aria-hidden="true" /></button>
        </div>
      )}
    </div>,
    document.body,
  );
}
