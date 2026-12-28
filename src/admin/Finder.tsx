"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Listed } from "@/lib/cms/overview";

/** Finds anything by its name, kind or standing. */
export default function Finder({ all }: { all: Listed[] }) {
  const [words, setWords] = useState(""), asked = words.toLowerCase().split(/\s+/).filter(Boolean);
  const found = asked.length ? all.filter(({ name, of, status }) => { const held = `${name} ${of} ${status}`.toLowerCase(); return asked.every((word) => held.includes(word)); }) : [];
  return (
    <search className="d-finder">
      <label className="d-search"><Search aria-hidden="true" /><span className="sr-only">Search all content</span><input type="search" value={words} placeholder="Search all content" autoComplete="off" onChange={(event) => setWords(event.target.value)} /></label>
      {asked.length > 0 && <div className="d-found"><p role="status">{found.length === 1 ? "1 match" : `${found.length} matches`}</p>{found.length > 0 && <ul>{found.slice(0, 12).map(({ href, name, of, status, tone }) => <li key={href}><Link href={href}><strong>{name}</strong><span>{of}</span><span className="d-status" data-tone={tone}>{status}</span></Link></li>)}</ul>}</div>}
    </search>
  );
}
