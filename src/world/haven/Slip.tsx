"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { FINDINGS, useHaven, type Finding } from "./findings";

/** A slip of paper at the foot of the scene, for whatever was just found. It hangs from the page itself, so on a phone it lies over the floating buttons. */
export default function Slip() {
  const { card, found, shut } = useHaven();
  useEffect(() => {
    if (!card) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") shut(); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [card, shut]);
  // Leaving the page leaves nothing open behind.
  useEffect(() => shut, [shut]);
  const thing: { title: string; text: string; go?: { href: string; label: string } } | null = card && card !== "list" ? FINDINGS[card] : null;
  return createPortal(
    <div role="status">
      {card && (
        <div className="h-slip" key={card}>
          <h2>{thing ? thing.title : "Lost, found and still hiding"}</h2>
          {thing ? <p>{thing.text}</p> : (
            <ul>{(Object.keys(FINDINGS) as Finding[]).map((id) => <li key={id} data-found={found.includes(id) || undefined}>{found.includes(id) ? `${FINDINGS[id].title}: found` : FINDINGS[id].hint}</li>)}</ul>
          )}
          {thing?.go && <Link href={thing.go.href}>{thing.go.label}</Link>}
          <button type="button" aria-label="Close" onClick={shut}><X aria-hidden="true" /></button>
        </div>
      )}
    </div>,
    document.body,
  );
}
