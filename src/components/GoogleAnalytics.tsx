"use client";

import { useEffect } from "react";

const GA_MEASUREMENT_ID = "G-4FE50W7LXW";
/** How long someone may look at the page without touching it before their visit is counted. */
const PATIENCE_MS = 8000;
const SIGNS = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart"] as const;

let asked = false;

function load() {
  if (asked) return;
  asked = true;
  const layer = ((window as unknown as { dataLayer?: unknown[] }).dataLayer ??= []);
  // Google's script only understands the arguments object itself, not an array.
  function gtag(..._: unknown[]) { layer.push(arguments); }
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}

/** Google's script is larger than the rest of the page's, so it waits for the visitor's first move, or a few seconds. */
export default function GoogleAnalytics() {
  useEffect(() => {
    if (asked) return;
    const stop = () => { window.clearTimeout(timer); for (const sign of SIGNS) window.removeEventListener(sign, begin); };
    const begin = () => { stop(); load(); };
    const timer = window.setTimeout(begin, PATIENCE_MS);
    for (const sign of SIGNS) window.addEventListener(sign, begin, { passive: true });
    return stop;
  }, []);
  return null;
}
