"use client";

import { useState } from "react";

const SPOTS = [[90, 176], [246, 92], [404, 176], [560, 92], [716, 176], [872, 92]] as const;

/** How the parts of the agent follow one another, drawn as a chart of the heavens. One part is explained at a time. */
export default function Workings({ parts }: { parts: readonly { name: string; text: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="l-workings">
      <div className="l-chart">
        <svg viewBox="0 0 962 268" preserveAspectRatio="none" aria-hidden="true">
          <path d="M20 134C200-30 760-30 942 134C760 298 200 298 20 134Z" /><path d="M60 134C240 20 720 20 902 134C720 248 240 248 60 134Z" />
          <path className="l-thread" d={`M${SPOTS.map((spot) => spot.join(" ")).join("L")}`} />
        </svg>
        <ol>
          {parts.map(({ name }, i) => (
            <li key={name} style={{ "--at": `${(SPOTS[i][0] / 962) * 100}%`, "--rise": `${(SPOTS[i][1] / 268) * 100}%` } as React.CSSProperties}>
              <button type="button" aria-pressed={open === i} onClick={() => setOpen(i)}><i aria-hidden="true">{i + 1}</i>{name}</button>
            </li>
          ))}
        </ol>
      </div>
      <p className="l-explained" aria-live="polite"><strong>{parts[open].name}.</strong> {parts[open].text}</p>
    </div>
  );
}
