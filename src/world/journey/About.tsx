"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { useLivingSystemStore } from "@/lib/store";
import SITE from "../../../content/site.json";
import Inhabitant from "./Inhabitant";
import { Light } from "../environment/lights";
import Creature, { Burrow } from "./Creature";
import { Painted, SmallLife, Stretch, Track } from "./scenery";

export default function About() {
  const toggleTerminal = useLivingSystemStore((state) => state.toggleTerminal);
  const frame = useRef<HTMLDivElement>(null);
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    frame.current?.style.setProperty("--tx", (((event.clientX - box.left) / box.width - 0.5) * 7).toFixed(2));
    frame.current?.style.setProperty("--ty", (((event.clientY - box.top) / box.height - 0.5) * -7).toFixed(2));
  };
  const settle = () => { frame.current?.style.setProperty("--tx", "0"); frame.current?.style.setProperty("--ty", "0"); };

  return (
    <Stretch id="about" labelledBy="about-heading" className="j-about">
      <Track d="M50 0C50 14 40 18 38 34C35 62 52 66 50 100" />
      <SmallLife seed={1} />
      <Painted name="blossom" className="j-about-tree" />
      <Light kind="post" x="calc(50% + 60px)" y="84px" after={0.3} className="n-wide" />
      <Light kind="mushrooms" x="calc(50% + 600px)" y="calc(100% - 26px)" after={1.4} className="n-wide" />
      <div className="j-wrap">
        <div className="j-portrait" onPointerMove={tilt} onPointerLeave={settle}>
          <div ref={frame} className="j-frame">
            <Image src="/founder-portrait.webp" alt="Param Patel outside IIT Delhi" fill sizes="(max-width: 900px) 80vw, 400px" />
          </div>
          <Inhabitant who="host" />
          <Burrow className="j-warren" /><Creature kind="rabbit" home={[0.75, 0.02]} roam={[-1.1, 0.05]} />
        </div>
        <div className="j-notebook">
          <p className="j-hand">
            About the builder{" "}
            <button type="button" className="j-apple" aria-label="Open the Root Terminal" title="Initialize Neural Link" onClick={toggleTerminal}>🍎</button>
          </p>
          <h2 id="about-heading">{SITE.about.title}</h2>
          <p className="j-lead">{SITE.about.lead}</p>
          <h3 className="j-hand">what I keep coming back to</h3>
          <ul className="j-labels">{SITE.about.focus.map((item) => <li key={item}>{item}</li>)}</ul>
          <blockquote className="j-hand">“{SITE.about.quote}”</blockquote>
        </div>
      </div>
    </Stretch>
  );
}
