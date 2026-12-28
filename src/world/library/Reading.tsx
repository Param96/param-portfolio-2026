"use client";

import { X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import type { Volume } from "@/content/research";

/** Opens one record in full, on a page made for reading. Escape, the button and a click outside all close it. */
export default function Reading({ volume, children }: { volume: Volume; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Without this the browser focuses the scrolling page itself.
  const open = () => { dialog.current?.showModal(); dialog.current?.querySelector("button")?.focus(); };
  const close = () => dialog.current?.close();
  const id = `reading-${volume.id}`;
  return (
    <>
      <button type="button" className="j-button l-open" aria-haspopup="dialog" onClick={open}>{children}</button>
      <dialog ref={dialog} className="l-reading" aria-labelledby={id} onClick={(event) => { if (event.target === dialog.current) close(); }}>
        <div className="l-vellum">
          <button type="button" className="l-close" onClick={close}>Close<X aria-hidden="true" /></button>
          <p className="l-status">{volume.status}</p>
          <h3 id={id}>{volume.title}</h3>
          {volume.passages.map(({ heading, text, list, terms }) => (
            <section key={heading}>
              <h4>{heading}</h4>
              {text && <p>{text}</p>}
              {list && <ol>{list.map((item) => <li key={item}>{item}</li>)}</ol>}
              {terms && <dl>{terms.map((term) => <div key={term.name}><dt>{term.name}</dt><dd>{term.text}</dd></div>)}</dl>}
            </section>
          ))}
          <p className="l-margin"><strong>Not written yet.</strong> {volume.unwritten}</p>
          <h4>See also</h4>
          <ul>{volume.references.map(({ label, href }) => <li key={href}><a href={href} onClick={href.startsWith("#") ? close : undefined} {...(/^[#/]/.test(href) ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{label}</a></li>)}</ul>
        </div>
      </dialog>
    </>
  );
}
