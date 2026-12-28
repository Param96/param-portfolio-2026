"use client";

import { useEffect } from "react";
import LostPath, { WayHome } from "@/world/plain/LostPath";

/** Shown in place of a page that broke. The menu and footer around it still work. */
export default function PageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <LostPath title="The path has crumbled." saying="Mind the gap. I nearly didn’t.">
      <p>Something on this page broke. It isn’t anything you did, and trying again may be enough.</p>
      <div className="y-ways"><button type="button" className="j-button" onClick={() => retry()}>Try again</button><WayHome /></div>
    </LostPath>
  );
}
