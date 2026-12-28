"use client";

import { BarChart3, Bot, Brain, Briefcase, Cloud, Code2, Microscope, Palette, Users, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { skillBranches } from "@/content/skills";
import { useLivingSystemStore } from "@/lib/store";
import { Light } from "../environment/lights";
import { TREE_TALK } from "../home/lines";
import type { OakInput } from "../stage/oak";
import StageView, { pointerOver } from "../stage/StageView";
import { BRANCHES } from "./branches";
import Inhabitant from "./Inhabitant";
import NestLamp from "./NestLamp";
import { Painted, PathDog, Signboard, SmallLife, Stretch, Track, useOnScreen, useStill } from "./scenery";

const ICONS: Record<string, LucideIcon> = { ai: Brain, softdev: Code2, data: BarChart3, aitools: Bot, cloud: Cloud, lead: Users, business: Briefcase, design: Palette, research: Microscope };
const OAK = { width: 900, height: 860 };
/** Long enough to move the pointer from an apple to its scroll without the scroll closing. */
const LINGER = 260;
const loadOak = () => import("../stage/oak").then(({ createOak }) => createOak);

/** A smooth line through every point. */
function curve(points: [number, number][]): string {
  return points.slice(1).reduce((d, [x, y], i) => {
    const [ax, ay] = points[Math.max(i - 1, 0)], [bx, by] = points[i], [cx, cy] = points[Math.min(i + 2, points.length - 1)];
    return `${d}C${(bx + (x - ax) / 6).toFixed(1)} ${(by + (y - ay) / 6).toFixed(1)} ${(x - (cx - bx) / 6).toFixed(1)} ${(y - (cy - by) / 6).toFixed(1)} ${x} ${y}`;
  }, `M${points[0].join(" ")}`);
}

const boughs = skillBranches.map((branch) => {
  const points = BRANCHES[branch.id];
  const [x, y] = points[points.length - 1];
  const side: "left" | "right" = x < OAK.width / 2 ? "left" : "right";
  // The scroll hangs level with its apple, but never above or below the crown.
  const level = Math.min(Math.max(y, 250), 400);
  const edge = side === "left" ? -16 : OAK.width + 16;
  const lift = Math.min(y, level) - 34;
  return { ...branch, x, y, side, level, path: curve(points), leaves: points.slice(1, 3), beside: `M${x} ${y}C${x + (edge - x) * 0.3} ${lift} ${x + (edge - x) * 0.7} ${lift} ${edge} ${level}`, below: `M${x} ${y}C${x} ${y + 190} 450 640 450 880` };
});

function Apple() {
  return (
    <svg viewBox="-24 -36 48 60" aria-hidden="true">
      <path className="j-apple-skin" d="M0-15C5-22 21-20 21-3C21 11 10 21 1 17C-9 21-21 11-21-3C-21-20-6-22 0-15Z" />
      <path className="j-apple-shade" d="M13-17C25-8 21 13 6 18C16 9 18-5 13-17Z" />
      <path className="j-apple-blush" d="M-16-6C-16-14-9-17-4-15C-12-9-13 2-10 9C-14 6-16 0-16-6Z" />
      <path className="j-ink" d="M0-15C5-22 21-20 21-3C21 11 10 21 1 17C-9 21-21 11-21-3C-21-20-6-22 0-15Z" fill="none" />
      <path className="j-ink" d="M-6-14C-3-11 3-11 6-14M0-13C0-22-1-28-4-35" fill="none" />
      <path className="j-apple-leaf" d="M0-22C4-34 17-35 23-31C19-21 8-17 0-22Z" /><path d="M3-23C9-28 14-29 19-30" className="j-ink" strokeWidth="1.6" fill="none" />
      <path d="M-14-5C-14-10-11-13-8-13" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3.4" strokeLinecap="round" /><circle cx="-13" cy="1" r="1.6" fill="#fff" opacity=".7" />
    </svg>
  );
}

/** Where the bird from the lamppost likes to sit, in the lamp's own units. */
const OAK_PERCHES = [[-250, -330], [-150, -418], [-352, -246], [-96, -300]] as const;

function TreeTalk({ hushed }: { hushed: boolean }) {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>();
  const still = useStill();
  const asleep = useLivingSystemStore((state) => state.timeOfDayTheme === "night");
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!onScreen || still || hushed || asleep) return;
    const timer = window.setInterval(() => setTurn((n) => n + 1), 4600);
    return () => window.clearInterval(timer);
  }, [onScreen, still, hushed, asleep]);
  // Two lines, then a pause, then the next exchange. They hush while someone is reading.
  const [first, second] = TREE_TALK[Math.floor(turn / 3) % TREE_TALK.length];
  const beat = hushed || asleep ? 2 : turn % 3;
  return (
    <div ref={ref} className="j-under-tree">
      <PathDog />
      <Inhabitant who="guide" saying={beat === 0 ? first : undefined} />
      <Inhabitant who="researcher" flip saying={beat === 1 ? second : undefined} />
    </div>
  );
}

export default function SkillTree() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [last, setLast] = useState(boughs[0].id);
  const leaving = useRef(0);
  const quiet = useRef(false);
  const apples = useRef(new Map<string, HTMLButtonElement>());
  const scroll = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const time = useLivingSystemStore((state) => state.timeOfDayTheme);
  const still = useStill();
  /** True once the 3D oak stands where the painted one was. */
  const [live, setLive] = useState(false);
  const oak = useRef<OakInput>({ time: "day", active: null, pointer: null });

  const active = hovered ?? focused ?? pinned;
  // The last branch stays written on the scroll while it rolls away.
  if (active && active !== last) setLast(active);
  const bough = boughs.find(({ id }) => id === last) ?? boughs[0];
  const Icon = ICONS[bough.id];

  useEffect(() => { Object.assign(oak.current, { time, active }); }, [time, active]);
  useEffect(() => () => window.clearTimeout(leaving.current), []);

  const enter = (id: string | null) => (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(leaving.current);
    if (id) setHovered(id);
  };
  const leave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    window.clearTimeout(leaving.current);
    leaving.current = window.setTimeout(() => setHovered(null), LINGER);
  };
  const toggle = (id: string) => {
    if (pinned === id) return close();
    setPinned(id);
    // On small screens the scroll sits under the tree, so bring it into view.
    requestAnimationFrame(() => scroll.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const close = () => {
    window.clearTimeout(leaving.current);
    setHovered(null);
    setFocused(null);
    setPinned(null);
    // Give focus back to the apple without opening it again.
    if (scroll.current?.contains(document.activeElement)) {
      quiet.current = true;
      apples.current.get(last)?.focus({ preventScroll: true });
      quiet.current = false;
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !active) return;
    event.stopPropagation();
    close();
  };

  return (
    <Stretch id="skills" labelledBy="skills-heading" className="j-skills">
      <Track d="M50 0C50 8 20 10 14 30C8 62 50 78 50 100" />
      <SmallLife seed={7} petals={0} />
      <header className="j-head"><Signboard id="skills-heading" kicker="one tree, nine branches">Systems Growth Architecture</Signboard></header>
      <div className="j-orchard" data-open={active ? "" : undefined} data-side={bough.side} style={{ "--level": bough.level / OAK.width } as CSSProperties} onKeyDown={onKeyDown}>
        <div className="j-tree">
          <div className="j-crown" data-live={live || undefined} onPointerMove={(event) => { oak.current.pointer = pointerOver(event); }} onPointerLeave={() => { oak.current.pointer = null; }}>
            <Painted name="oak" />
            <StageView load={loadOak} input={oak} revision={`${time}${active}`} still={still} markers={list} onLive={setLive} className="j-oak-live" />
            <i className="n-treeglow" aria-hidden="true" /><NestLamp seed="oak" perches={OAK_PERCHES} ground={[-120, -4]} />
            <Light kind="mushrooms" x="30%" y="calc(100% + 2px)" width={46} after={1.2} /><Light kind="mushrooms" x="70%" y="calc(100% + 8px)" width={38} after={2} flip />
            <svg className="j-boughs" viewBox={`0 0 ${OAK.width} ${OAK.height}`} aria-hidden="true">
              {active && (
                <g key={active}>
                  <path className="j-bough-glow" d={bough.path} /><path className="j-bough-ink" pathLength={1} d={bough.path} /><path className="j-bough-lit" pathLength={1} d={bough.path} /><path className="j-bough-sap" pathLength={1} d={bough.path} />
                  {bough.leaves.map(([x, y], i) => <path key={x} className="j-sprout" style={{ animationDelay: `${0.16 + i * 0.12}s` }} transform={`translate(${x} ${y}) rotate(${i % 2 ? 30 : -120}) scale(1.5)`} d="M0 0C4-14 20-18 30-12C24 2 10 8 0 0Z" />)}
                  {([["beside", bough.beside], ["below", bough.below]] as const).map(([place, d]) => (
                    <g key={place} className={`j-vine j-vine-${place}`}>
                      <path className="j-vine-ink" pathLength={1} d={d} /><path className="j-vine-green" pathLength={1} d={d} />
                      {[28, 52, 76].map((along, i) => <path key={along} className="j-vine-leaf" style={{ offsetPath: `path("${d}")`, offsetDistance: `${along}%`, offsetRotate: `auto ${i % 2 ? 40 : -70}deg`, animationDelay: `${0.4 + i * 0.08}s` }} d="M0 0C5-15 20-19 31-13C26 3 11 9 0 0Z" />)}
                      <circle r="9" className="j-spark" style={{ offsetPath: `path("${d}")` }} />
                    </g>
                  ))}
                  {[0, 1, 2].map((i) => <path key={i} className="j-falling" style={{ "--x": `${bough.x + (i - 1) * 46}px`, "--y": `${bough.y + 20}px`, animationDelay: `${i * 0.14}s` } as CSSProperties} d="M0 0C3-9 13-11 19-8C15 1 7 5 0 0Z" />)}
                </g>
              )}
            </svg>
            <ul ref={list} className="j-apples" aria-label="Skill branches">
              {boughs.map(({ id, title, x, y }) => (
                <li key={id} data-spot={id} style={{ left: `${(x / OAK.width) * 100}%`, top: `${(y / OAK.height) * 100}%` }}>
                  <button
                    ref={(node) => { if (node) apples.current.set(id, node); else apples.current.delete(id); }}
                    type="button"
                    className="j-fruit"
                    data-on={active === id || undefined}
                    data-pinned={pinned === id || undefined}
                    aria-expanded={active === id}
                    aria-controls="skill-scroll"
                    onPointerEnter={enter(id)}
                    onPointerLeave={leave}
                    onFocus={(event) => { if (!quiet.current && event.currentTarget.matches(":focus-visible")) setFocused(id); }}
                    onBlur={() => setFocused(null)}
                    onClick={() => toggle(id)}
                  >
                    <Apple />
                    <span>{title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <TreeTalk hushed={Boolean(active)} />
          <div ref={scroll} id="skill-scroll" className="j-scroll" onPointerEnter={enter(null)} onPointerLeave={leave}>
            <p className="j-hint j-hand" aria-hidden={Boolean(active)}>Pick an apple to see what grows there.</p>
            <div className="j-parchment" role="region" aria-labelledby="skill-title" aria-hidden={!active} inert={!active}>
              <div key={bough.id} className="j-page">
                <span className="j-crest"><Icon strokeWidth={1.9} aria-hidden="true" /></span>
                <h3 id="skill-title">{bough.title}</h3>
                <p className="j-hand">{bough.about}</p>
                <ul className="j-leaves">{bough.skills.map((skill, i) => <li key={skill} style={{ animationDelay: `${0.14 + i * 0.05}s` }}>{skill}</li>)}</ul>
              </div>
              {pinned && <button type="button" className="j-close" aria-label={`Close ${bough.title}`} onClick={close}><X aria-hidden="true" /></button>}
            </div>
          </div>
          <span className="sr-only" aria-live="polite">{active ? `${bough.title}: ${bough.skills.join(", ")}` : ""}</span>
        </div>
      </div>
      <details className="j-harvest">
        <summary>See all nine branches as a list</summary>
        <dl>{skillBranches.map(({ id, title, skills }) => <div key={id}><dt>{title}</dt><dd>{skills.join(", ")}</dd></div>)}</dl>
      </details>
    </Stretch>
  );
}
