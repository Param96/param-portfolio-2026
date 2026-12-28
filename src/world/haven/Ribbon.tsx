"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useMounted } from "./useMounted";

/** A silk bookmark along the top of the page, as long as what has been read. Hung from the page body, so nothing scrolls it away. */
export default function Ribbon({ of }: { of: string }) {
  const mark = useRef<HTMLDivElement>(null), mounted = useMounted();
  useEffect(() => {
    if (!mounted) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const page = document.getElementById(of)?.getBoundingClientRect();
      if (page && mark.current) mark.current.style.scale = `${Math.min(1, Math.max(0, (innerHeight * 0.6 - page.top) / page.height))} 1`;
    };
    const ask = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, [of, mounted]);
  return mounted ? createPortal(<div ref={mark} className="h-ribbon" aria-hidden="true" />, document.body) : null;
}
