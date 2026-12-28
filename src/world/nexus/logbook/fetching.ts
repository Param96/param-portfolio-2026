import { useEffect, useState } from "react";
import { type Entry, type Leaf, type Query } from "@/content/logbook";

export interface Opened { entry: Entry; ties: { slug: string; title: string }[] }
/** Notes read on this visit. */
const known = new Map<string, Opened>();
const asked = new Set<string>();

/** The open note: undefined while it is on its way, null if it could not be had. */
export function useEntry(slug: string | null): Opened | null | undefined {
  const [, redraw] = useState(0), [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    if (!slug || asked.has(slug)) return;
    let gone = false;
    fetch(`/api/logbook/${encodeURIComponent(slug)}`).then(async (response) => {
      if (!response.ok) throw new Error(String(response.status));
      known.set(slug, (await response.json()) as Opened);
      asked.add(slug);
      if (!gone) { setFailed(null); redraw((n) => n + 1); }
    }).catch(() => { if (!gone) setFailed(slug); });
    return () => { gone = true; };
  }, [slug]);
  return slug ? known.get(slug) ?? (failed === slug ? null : undefined) : undefined;
}

/** One page of the logbook, a moment after the last key was pressed. */
export function useLeaf(query: Required<Query>, open: boolean): { leaf: Leaf | null; failed: boolean; waiting: boolean } {
  const { q, category, tag, page } = query, key = new URLSearchParams({ q, category, tag, page: String(page) }).toString();
  const [got, setGot] = useState<{ key: string; leaf: Leaf | null }>({ key: "", leaf: null });
  useEffect(() => {
    if (!open) return;
    const stop = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/logbook?${key}`, { signal: stop.signal }).then(async (response) => {
        if (!response.ok) throw new Error(String(response.status));
        setGot({ key, leaf: (await response.json()) as Leaf });
      }).catch(() => { if (!stop.signal.aborted) setGot({ key, leaf: null }); });
    }, 220);
    return () => { stop.abort(); window.clearTimeout(timer); };
  }, [key, open]);
  const failed = got.key === key && !got.leaf;
  return { leaf: got.leaf, failed, waiting: open && got.key !== key };
}
