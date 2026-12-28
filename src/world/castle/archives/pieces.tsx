import { Fragment } from "react";
import type { Repository } from "@/lib/github/archive";
import { v } from "../../colours";

/** Every artefact on the shelves takes its colour from its main language. Dark enough for cream lettering. */
const COLOURS: Record<string, string> = { Python: "#2f5f96", JavaScript: "#8a6210", TypeScript: "#2a6d6a", Java: "#a5402a", Shell: "#47692f" };
export const colourOf = (language: string | null) => (language ? COLOURS[language] ?? "#6d4a86" : "#665649");

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A crystal that grows with the number of repositories behind it. */
export function Crystal({ colour, size }: { colour: string; size: number }) {
  const tall = 58 + Math.min(size, 6) * 17;
  return (
    <svg viewBox="-60 -176 120 186" aria-hidden="true">
      <ellipse className="a-shine" cy={-tall * 0.5} rx="56" ry={tall * 0.66} fill={colour} />
      <path d="M-44 4C-46-8-30-14 0-14C30-14 46-8 44 4C30 10-30 10-44 4Z" fill="#8f8370" {...line} />
      {([[-20, -19, 0.55], [22, 17, 0.66], [0, 0, 1]] as const).map(([x, turn, s]) => (
        <g key={x} transform={`translate(${x} -8) rotate(${turn}) scale(${s})`}>
          <path d={`M-15 0L-18 ${-tall * 0.68}L0 ${-tall}L18 ${-tall * 0.64}L14 0Z`} fill={colour} {...line} strokeWidth={3 / s} />
          <path d={`M-15 0L-18 ${-tall * 0.68}L0 ${-tall * 0.58}L0 0Z`} fill="#ffffff" opacity=".3" /><path d={`M-18 ${-tall * 0.68}L0 ${-tall * 0.58}L18 ${-tall * 0.64}M0 ${-tall * 0.58}V0`} fill="none" stroke="#fff" strokeWidth="2" opacity=".6" />
        </g>
      ))}
    </svg>
  );
}

const ICONS = {
  repositories: <><path d="M-20-16H-4V18H-20ZM-4-20H8V18H-4ZM9-14L21-17L26 15L14 18Z" fill={v("cape")} /><path d="M-4-20H8V18H-4Z" fill={v("dress")} /><path d="M9-14L21-17L26 15L14 18Z" fill={v("gold")} /></>,
  stars: <path d="M0-22L6-7L22-6L10 5L14 20L0 11L-14 20L-10 5L-22-6L-6-7Z" fill="#ffd257" />,
  forks: <><path d="M-12-12C-12 4 12 0 12-12M0 2V14" fill="none" strokeWidth="5" /><circle cx="-12" cy="-15" r="6" fill={v("dress")} /><circle cx="12" cy="-15" r="6" fill={v("dress")} /><circle cy="17" r="6" fill={v("scarf")} /></>,
  followers: <><circle cy="-9" r="10" fill={v("gold")} /><path d="M-19 20C-19 4 19 4 19 20Z" fill={v("cape")} /></>,
  following: <><path d="M-22 4C-22-14-2-20 6-12L22-16L14 0C12 16-16 20-22 4Z" fill={v("page")} /><path d="M-6 4L22-16" fill="none" /></>,
};
export const Icon = ({ name }: { name: keyof typeof ICONS }) => <svg viewBox="-28 -28 56 56" {...line} strokeWidth="2.6" aria-hidden="true">{ICONS[name]}</svg>;

export const Counts = ({ repository }: { repository: Repository }) => (
  <p className="a-counts">
    <span><i style={{ background: colourOf(repository.language) }} />{repository.language ?? "No main language"}</span>
    <span>{repository.stars} star{repository.stars === 1 ? "" : "s"}</span>
    <span>{repository.forks} fork{repository.forks === 1 ? "" : "s"}</span>
  </p>
);

/** A name that may only turn onto a second line between its words: after - or _, or before a capital. */
export const Spine = ({ name }: { name: string }) => <span>{name.split(/(?<=[-_])|(?<=[a-z])(?=[A-Z])/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</span>;
