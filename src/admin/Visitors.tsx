"use client";

import { useEffect, useState } from "react";

interface Count { globalActive: number; routes: { research: number; blog: number } }

/** Who is on the site now, asked again every ten seconds while this window is in view. */
export default function Visitors() {
  const [count, setCount] = useState<Count | "unknown" | null>(null);
  useEffect(() => {
    const ask = async () => {
      if (document.hidden) return;
      const answer = await fetch("/api/analytics/live").then((response) => (response.ok ? response.json() : null)).catch(() => null);
      setCount(answer && !answer.error ? answer : "unknown");
    };
    void ask();
    const timer = setInterval(ask, 10_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="d-card d-visitors" aria-labelledby="visitors-heading">
      <h2 id="visitors-heading">On the site now</h2>
      {count === null ? <p>Counting…</p> : count === "unknown" ? <p>The visitor count is not connected here.</p> : (
        <dl><div><dt>Everywhere</dt><dd>{count.globalActive}</dd></div><div><dt>Research</dt><dd>{count.routes.research}</dd></div><div><dt>Blog</dt><dd>{count.routes.blog}</dd></div></dl>
      )}
    </section>
  );
}
