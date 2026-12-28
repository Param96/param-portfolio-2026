"use client";

import { useEffect, useRef } from "react";
import type { Archive } from "@/lib/github/archive";
import Quillion from "../../quillion/Quillion";
import { useQuillion } from "../../quillion/store";

/** Sir Quillion at the archive desk. While this is on the page, his chat can also look things up in GitHub's records and open them. */
export default function Archivist({ archive, onOpen }: { archive: Archive; onOpen: (name: string) => void }) {
  const open = useRef(onOpen);
  useEffect(() => { open.current = onOpen; });
  useEffect(() => {
    useQuillion.setState({ shelves: { archive, open: (name) => open.current(name) } });
    return () => useQuillion.setState({ shelves: null });
  }, [archive]);

  return (
    <div className="a-desk">
      <Quillion className="a-archivist" greeting="Welcome to the Archives, traveller. I dust every one of these. Curious about any of them?" />
      <div className="k-scroll">
        <p className="j-hand">archivist, by appointment to himself</p>
        <h3>The Archive Desk</h3>
        <p className="j-lead">Sir Quillion knows every repository on these shelves: what each one is for, what it is written in, and when it was last touched.</p>
        <p className="a-small">He answers from GitHub’s public records and README files, with help from an AI model. He has not read the code.</p>
      </div>
    </div>
  );
}
