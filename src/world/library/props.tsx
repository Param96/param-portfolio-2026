import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** The Orrery of Questions: rings round a crystal, floating over the compass. A made-up instrument; it measures nothing. */
export const Orrery = () => (
  <>
    <ellipse className="l-under" cx="0" cy="0" rx="104" ry="20" fill="#7fe6de" opacity=".32" />
    <g className="l-hover">
      <circle className="l-aura" cx="0" cy="-118" r="96" fill="url(#l-aura)" />
      <g transform="translate(0 -118)">
        <g className="l-spin l-slow"><ellipse rx="86" ry="30" fill="none" stroke={v("line")} strokeWidth="9" /><ellipse rx="86" ry="30" fill="none" stroke={v("gold")} strokeWidth="4.6" /><circle cx="86" r="8.5" fill={v("wingB")} {...line} strokeWidth="2.6" /><circle cx="-86" r="6" fill={v("petal")} {...line} strokeWidth="2.4" /></g>
        <path d="M0-40L22-10L14 32H-14L-22-10Z" fill="#6fd3d0" {...line} /><path d="M0-40L-4-8L-14 32M-22-10L-4-8L22-10M-4-8L14 32" fill="none" stroke={v("line")} strokeWidth="1.7" opacity=".7" /><path d="M-13-8L-10 14" stroke="#f3fffb" strokeWidth="4" strokeLinecap="round" />
        <g className="l-spin l-back"><ellipse rx="70" ry="26" fill="none" stroke={v("line")} strokeWidth="8" transform="rotate(62)" /><ellipse rx="70" ry="26" fill="none" stroke={v("bronze")} strokeWidth="4" transform="rotate(62)" /><g transform="rotate(62)"><circle cx="70" r="7" fill={v("wingC")} {...line} strokeWidth="2.4" /></g></g>
        <g className="l-spin"><ellipse rx="70" ry="24" fill="none" stroke={v("line")} strokeWidth="8" transform="rotate(-58)" /><ellipse rx="70" ry="24" fill="none" stroke={v("gold")} strokeWidth="4" transform="rotate(-58)" /><g transform="rotate(-58)"><circle cx="-70" r="6.4" fill={v("scarf")} {...line} strokeWidth="2.4" /></g></g>
      </g>
    </g>
    <defs><radialGradient id="l-aura"><stop offset="0" stopColor="#b8fff4" stopOpacity=".8" /><stop offset=".5" stopColor="#6fe0d8" stopOpacity=".28" /><stop offset="1" stopColor="#6fe0d8" stopOpacity="0" /></radialGradient></defs>
  </>
);

/** Loose pages that have not come down yet. Their drawings are ideas, not data. */
export const Leaf = ({ kind }: { kind: 0 | 1 | 2 | 3 }) => (
  <g className="l-leaf" style={{ animationDelay: `${kind * -2.3}s` }}>
    <path d="M-30-38C-12-34 8-42 29-37C33-12 27 14 31 38C10 33-10 42-29 37C-33 12-27-14-30-38Z" fill={v("page")} {...line} strokeWidth="2.6" />
    <g fill="none" stroke="#2f7370" strokeWidth="2.2" strokeLinecap="round">
      {kind === 0 && <><path d="M-16-18L0-26L15-16L2-4L-16-18M2-4L0-26" /><g fill="#fbf1da"><circle cx="-16" cy="-18" r="4" /><circle cx="0" cy="-26" r="4" /><circle cx="15" cy="-16" r="4" /><circle cx="2" cy="-4" r="4" /></g></>}
      {kind === 1 && <><circle cy="-14" r="14" /><circle cy="-14" r="6" /><path d="M0-32V4M-18-14H18" /></>}
      {kind === 2 && <path d="M-18-2C-12-26-6-26 0-14C6-2 12-6 18-28M-20 2H20" />}
      {kind === 3 && <path d="M0-30V-12M0-12L-14 0M0-12L14 0M-14-26L0-12L14-26" />}
    </g>
    <path d="M-20 12H18M-19 20H20M-18 28H8" fill="none" stroke="#56423a" strokeWidth="2" strokeLinecap="round" opacity=".7" />
  </g>
);
