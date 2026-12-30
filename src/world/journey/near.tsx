"use client";

import { createContext, startTransition, useContext, useEffect, useState, type ComponentType, type RefObject } from "react";

/** Whether this part of the path is close enough for its residents to be drawn. Always so, unless a part says otherwise. */
export const Near = createContext(true);

/** True from the moment `ref` is within a screen or two of being seen. */
export function useNear(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      // In small steps, so that a tap or a scroll goes first.
      startTransition(() => setNear(true));
    }, { rootMargin: "1200px 0px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return near;
}

/**
 * For whoever only decorates the path: people, animals, grass. Their drawings are most of the page, so further down they are
 * left out of it until the visitor is near. Never for anything with words that matter, or that takes up room in the layout.
 */
export function whenNear<Props extends object>(Resident: ComponentType<Props>) {
  return function Awaited(props: Props) { return useContext(Near) ? <Resident {...props} /> : null; };
}
