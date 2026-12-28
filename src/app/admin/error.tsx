"use client";

/** Shown when the database cannot be reached. The public site does not depend on it from one visit to the next. */
export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main style={{ maxWidth: 560, margin: "18vh auto", padding: 24, font: "16px/1.6 system-ui, sans-serif", color: "#1b2420" }}>
      <h1 style={{ fontSize: 26, fontWeight: 600 }}>This page could not be opened just now</h1>
      <p style={{ margin: "10px 0 18px" }}>The CMS database may be waking up or out of reach. Nothing has been lost, and visitors still see the site.</p>
      <button type="button" onClick={reset} style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, background: "#1f5c43", color: "#fff", fontWeight: 600 }}>Try again</button>
    </main>
  );
}
