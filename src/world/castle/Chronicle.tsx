"use client";

import { useState } from "react";
import { v } from "../colours";
import { Light } from "../environment/lights";
import Inhabitant from "../journey/Inhabitant";
import { Painted, Stretch } from "../journey/scenery";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The résumé, unrolled over the desk. A picture of a document: its lines are strokes, not words. */
const Scroll = () => (
  <svg className="c-chronicle" viewBox="-92 -236 184 244" aria-hidden="true">
    <g className="c-unrolls">
      <path d="M-68-216H68L70-14H-70Z" fill="#fdf5e2" {...line} />
      <path d="M-60-216L-62-14M60-216L62-14" stroke="#c89a58" strokeWidth="2.4" opacity=".6" />
      <text y="-184" textAnchor="middle" fill="#2a1d18" style={{ font: "600 19px var(--font-fraunces), Georgia, serif" }}>Param Patel</text>
      <path d="M-46-172C-20-167 20-177 46-172" fill="none" stroke="#a5351f" strokeWidth="3" strokeLinecap="round" />
      {[-152, -112, -72].map((y, i) => (
        <g key={y} transform={`translate(0 ${y})`}>
          <circle cx="-42" cy="9" r="9" fill={["#2f7370", "#e8b850", "#8b2f39"][i]} stroke="#2a1d18" strokeWidth="2.2" />
          <path d="M-24 3H28M-24 13H44M-24 23H14" stroke="#7a6353" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      ))}
    </g>
    <path d="M-82-230H82V-210H-82Z" fill="#e8c987" {...line} /><path d="M-90-234H-78V-206H-90ZM78-234H90V-206H78Z" fill="#a5351f" {...line} />
    <g className="c-roll"><path d="M-82-20H82V0H-82Z" fill="#e8c987" {...line} /><path d="M-90-24H-78V4H-90ZM78-24H90V4H78Z" fill="#a5351f" {...line} /><path d="M26-20L22 6L31 0L38 7L42-20Z" fill="#7a2531" {...line} strokeWidth="2.4" /><circle className="c-seal" cx="33" cy="-24" r="14" fill="#c8372f" {...line} strokeWidth="2.6" /><path d="M27-19C31-26 35-30 40-31" fill="none" stroke="#ffe3a6" strokeWidth="2.6" strokeLinecap="round" /></g>
  </svg>
);

const Lantern = () => (
  <svg className="c-hung-lantern" viewBox="-40 -170 80 252" aria-hidden="true">
    <path d="M0-170V-16" {...line} strokeWidth="4" strokeDasharray="7 6" /><circle cy="26" r="40" fill="#ffc65c" opacity=".3" />
    <path d="M-10-14C-10-26 10-26 10-14M-25 0L-12-15H12L25 0Z" fill={v("iron")} {...line} /><path d="M-21 1H21L17 53H-17Z" fill="#ffd27a" {...line} />
    <path className="k-flame" d="M0 14C10 27 11 38 5 47H-5C-11 38-9 31-4 26C-3 20-2 18 0 14Z" fill="#ff9d3c" stroke="#5b2417" strokeWidth="2" strokeLinejoin="round" /><path d="M0 1V53" stroke={v("line")} strokeWidth="2.2" opacity=".55" /><path d="M-24 53H24L18 64H-18Z" fill={v("iron")} {...line} />
  </svg>
);

/** The last room of the castle, where the Builder hands over the résumé. */
export default function Chronicle() {
  const [near, setNear] = useState(false);
  const [taken, setTaken] = useState(false);
  return (
    <Stretch id="chronicle" labelledBy="chronicle-heading" className="c-study">
      <div className="c-handover" data-near={near || undefined}>
        <div className="c-deed">
          <p className="j-hand">fresh from the Builder’s desk</p>
          <h2 id="chronicle-heading">Take a Chronicle of the Inventor</h2>
          <p>Discover Param’s journey, experience, education and the ideas he has brought to life.</p>
          <a
            className="j-button" href="/resume.pdf" download="Param_Patel_Resume.pdf"
            onClick={() => setTaken(true)} onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onFocus={() => setNear(true)} onBlur={() => setNear(false)}
          >Download Résumé <span aria-hidden="true">→</span></a>
          <p className="c-deed-note">One PDF file</p>
        </div>
        <div className="c-scribe">
          <Lantern />
          <Painted name="scribe" />
          <Scroll />
          <Light kind="candle" x="18.5%" y="29%" width={62} />
          <Inhabitant who="binder" flip saying={taken ? "There you go. Careful, it’s load-bearing." : near ? "Good pick. The glue’s dry and everything." : undefined} />
        </div>
      </div>
    </Stretch>
  );
}
