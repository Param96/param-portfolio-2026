"use client";

import { useEffect, useState } from "react";

// The first page must be readable before any script runs, so only later
// navigations fade in (globals.css). The fade is short: the page is already there.
let arrived = false;

export default function Template({ children }: { children: React.ReactNode }) {
  const [later] = useState(arrived);
  useEffect(() => {
    arrived = true;
  }, []);

  return <div className={later ? "w-full page-in" : "w-full"}>{children}</div>;
}
