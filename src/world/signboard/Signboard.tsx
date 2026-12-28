"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchScene } from "@/lib/arrival";
import "./signboard.css";

const PLACES = [["Home", "/"], ["Projects", "/projects"], ["Research", "/research"], ["AI Lab", "/ai-lab"], ["Blog", "/blog"], ["Contact", "/contact"]] as const;

/** The site's emblem, a lotus of six petals. */
const Lotus = () => (
  <svg className="sb-lotus" viewBox="0 0 32 32" aria-hidden="true">
    {[0, 60, 120, 180, 240, 300].map((turn) => <path key={turn} d="M16 16C12 8 16 2 16 2S20 8 16 16Z" transform={`rotate(${turn} 16 16)`} />)}
    <circle cx="16" cy="16" r="2" />
  </svg>
);

/** Hangs from the name of the place you are in. Its flame is lit from dusk. */
const Lantern = () => (
  <svg className="sb-lantern" viewBox="0 0 16 26" aria-hidden="true">
    <path d="M8 0V6M4 9Q8 3 12 9" /><path className="sb-glass" d="M3 9H13L12 21H4Z" /><path className="sb-flame" d="M8 12C10.5 15 10 19 8 19S5.5 15 8 12Z" /><path d="M2.5 9H13.5M3.5 21H12.5" />
  </svg>
);

/** Fetches a page, and the painting behind it, when it is about to be wanted. */
function Place({ name, href, here, onGo }: { name: string; href: string; here?: "page" | "true"; onGo?: () => void }) {
  const [wanted, setWanted] = useState(false);
  const want = () => { if (!wanted) fetchScene(href); setWanted(true); };
  return (
    <li>
      <Link href={href} prefetch={wanted ? null : false} aria-current={here} onPointerEnter={want} onFocus={want} onTouchStart={want} onClick={onGo}>
        <span>{name}</span>{here && <Lantern />}
      </Link>
    </li>
  );
}

/** The six places, with the one you are in marked: an article still belongs to its page. */
const Places = ({ path, onGo }: { path: string; onGo?: () => void }) => (
  <ul>{PLACES.map(([name, href]) => <Place key={href} name={name} href={href} here={path === href ? "page" : href !== "/" && path.startsWith(`${href}/`) ? "true" : undefined} onGo={onGo} />)}</ul>
);

/** The carved signboard over every page: the site's main navigation. On small screens it folds up behind one button. */
export default function Signboard() {
  const path = usePathname() ?? "/";
  const [thin, setThin] = useState(false);
  const fold = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const look = () => setThin(window.scrollY > 90);
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, []);
  // Turned to a wide screen, the board has room again.
  useEffect(() => {
    const wide = matchMedia("(min-width: 900px)");
    const unfold = () => { if (wide.matches) fold.current?.close(); };
    wide.addEventListener("change", unfold);
    return () => wide.removeEventListener("change", unfold);
  }, []);
  const shut = () => fold.current?.close();

  // The other places are fetched ahead, so going there is immediate: once this page has settled where there is a mouse,
  // and when the menu is opened on a phone. Never for someone saving data or on a very slow connection.
  const router = useRouter();
  const ahead = useRef(false);
  const fetchAhead = useCallback(() => {
    const line = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (ahead.current || line?.saveData || /2g/.test(line?.effectiveType ?? "")) return;
    ahead.current = true;
    for (const [, href] of PLACES) if (href !== location.pathname) router.prefetch(href);
  }, [router]);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (min-width: 900px)").matches) return;
    let timer = 0;
    const settle = () => { timer = window.setTimeout(fetchAhead, 2500); };
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    return () => { window.clearTimeout(timer); window.removeEventListener("load", settle); };
  }, [fetchAhead]);

  return (
    <header className="sb-hang" data-thin={thin || undefined} data-home={path === "/" || undefined}>
      <div className="sb-board">
        <Link href="/" className="sb-name" prefetch={false} aria-label="Param Patel, home"><Lotus /><span>Param Patel</span></Link>
        <nav className="sb-places" aria-label="Main"><Places path={path} /></nav>
        <button type="button" className="sb-open" aria-haspopup="dialog" onClick={() => { fetchAhead(); fold.current?.showModal(); }}><Lotus />Menu</button>
      </div>
      <dialog ref={fold} className="sb-fold" aria-label="Menu" onClick={(event) => { if (event.target === event.currentTarget) shut(); }}>
        <div className="sb-leaf">
          <button type="button" className="sb-shut" aria-label="Close menu" onClick={shut}><X aria-hidden="true" /></button>
          <nav aria-label="Main"><Places path={path} onGo={shut} /></nav>
        </div>
      </dialog>
    </header>
  );
}
