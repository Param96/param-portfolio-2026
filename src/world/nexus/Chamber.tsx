"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { EXPERIMENTS, experiment, type ExperimentId } from "@/content/laboratory";
import { useOnScreen } from "../journey/scenery";

const loading = () => <p className="b-wait" role="status">Setting up the bench…</p>;
/** Each experiment is fetched only when it is put on the bench. */
const BENCH = {
  network: dynamic(() => import("./bench/Network"), { ssr: false, loading }),
  tokens: dynamic(() => import("./bench/Tokens"), { ssr: false, loading }),
  sentiment: dynamic(() => import("./bench/Sentiment"), { ssr: false, loading }),
  embeddings: dynamic(() => import("./bench/Embeddings"), { ssr: false, loading }),
  overfitting: dynamic(() => import("./bench/Overfitting"), { ssr: false, loading }),
  agent: dynamic(() => import("./bench/Agent"), { ssr: false, loading }),
};
const SIGNS: Record<ExperimentId, string> = {
  network: "M8 11A4 4 0 1 0 8 19A4 4 0 1 0 8 11M8 29A4 4 0 1 0 8 37A4 4 0 1 0 8 29M24 4A4 4 0 1 0 24 12A4 4 0 1 0 24 4M24 20A4 4 0 1 0 24 28A4 4 0 1 0 24 20M24 36A4 4 0 1 0 24 44A4 4 0 1 0 24 36M40 20A4 4 0 1 0 40 28A4 4 0 1 0 40 20M12 13L20 9M12 17L20 22M12 31L20 26M12 35L20 39M28 10L37 21M28 24H36M28 38L37 27",
  tokens: "M5 15H16V33H5ZM20 15H28V33H20ZM32 15H43V33H32ZM9 24H12M24 21V27M36 24H39",
  sentiment: "M24 6A18 18 0 1 0 24 42A18 18 0 1 0 24 6M17 18V21M31 18V21M15 28C19 35 29 35 33 28",
  embeddings: "M8 40V8M8 40H42M16 30A3 3 0 1 0 16 30.1M22 25A3 3 0 1 0 22 25.1M36 12A3 3 0 1 0 36 12.1M30 16A3 3 0 1 0 30 16.1M37 32A3 3 0 1 0 37 32.1",
  overfitting: "M5 34C9 34 9 12 14 12C19 12 17 36 23 36C29 36 27 10 33 10C38 10 38 26 43 26M14 20V20.1M23 27V27.1M33 19V19.1",
  agent: "M24 7A5 5 0 1 0 24 17A5 5 0 1 0 24 7M10 30A5 5 0 1 0 10 40A5 5 0 1 0 10 30M38 30A5 5 0 1 0 38 40A5 5 0 1 0 38 30M21 17L12 30M27 17L36 30M16 35H32",
};

/** Six small demonstrations of how AI works, one on the bench at a time. Not on any page at present: the AI Lab now holds Param's own experiments (Floor.tsx). */
export default function Chamber() {
  const [bench, pick] = useState<ExperimentId>("network");
  const [ref, near] = useOnScreen<HTMLDivElement>();
  const [ready, setReady] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Once fetched, it stays.
  useEffect(() => { if (near) setReady(true); }, [near]);
  const { title, ask, about, kind, honest } = experiment(bench), Bench = BENCH[bench];
  return (
    <div ref={ref}>
      <div className="x-stations" role="group" aria-label="Choose an experiment">
        {EXPERIMENTS.map(({ id, sign }) => <button key={id} type="button" aria-pressed={bench === id} onClick={() => pick(id)}><svg viewBox="0 0 48 48" aria-hidden="true"><path d={SIGNS[id]} /></svg><span>{sign}</span></button>)}
      </div>
      <article className="x-plate x-table" aria-labelledby="bench-heading" id="bench">
        <header>
          <div><p className="x-kind" data-kind={kind}>{kind}</p><h3 id="bench-heading">{title}</h3><p className="x-ask">{ask}</p></div>
          <p>{about}</p>
        </header>
        {ready ? <Bench key={bench} /> : loading()}
        <footer><p><strong>How real is this?</strong> {honest} What you type or draw stays in this page and is never sent or saved.</p></footer>
      </article>
    </div>
  );
}
