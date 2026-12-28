"use client";

import { ArrowRight, RotateCcw, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { archer } from "../../characters/cast";
import { bindPerson, Person } from "../../characters/Person";
import { follow, type Pose } from "../../characters/rig";
import { useStill } from "../../journey/scenery";
import { sound } from "../../sound/engine";
import { MOODS, SLUNG, type Mood } from "./moods";
import { Arrow, Barrel, bent, Bow, Bunting, Hay, Target } from "./pieces";
import { aimFrom, ARCHER, ARROW, ARROWS, FAREWELL, FIRST_AIM, GROUND, hint, hold, keep, LEAST_PULL, remark, shoot, targetFor, type Aim, type Flight, type Point } from "./range";
import "./trial.css";

interface Shot { x: number; y: number; turn: number; flight: Flight }
/** Everything that changes many times a second, kept out of React. */
interface Moving { aim: Aim; shown: Aim; bow: number; pose: Pose; mood: Mood; since: number; clock: number; pull: Point | null; flight: Flight | null; flown: number; nocked: boolean; later: { at: number; run: () => void } | null }

/** The best round of this visit. It is not kept anywhere else. */
let best = 0;
const total = (shots: Shot[]) => shots.reduce((sum, { flight }) => sum + flight.points, 0);
const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const KEYS: Record<string, [angle: number, power: number]> = { ArrowUp: [1, 0], ArrowDown: [-1, 0], ArrowRight: [0, 0.02], ArrowLeft: [0, -0.02] };

/** The Archer's Trial: three arrows, one target. */
export default function Trial({ onClose }: { onClose: () => void }) {
  const still = useStill();
  const dialog = useRef<HTMLDialogElement>(null), range = useRef<SVGSVGElement>(null), again = useRef<HTMLButtonElement>(null);
  const [round, setRound] = useState(0);
  const [shots, setShots] = useState<Shot[]>([]);
  const [phase, setPhase] = useState<"ready" | "flying" | "done">("ready");
  const [aim, setAim] = useState<Aim>(FIRST_AIM);
  const [pulling, setPulling] = useState(false);
  const [words, setWords] = useState("Pull the string back, aim, and let go!");
  const [record, setRecord] = useState(best);
  const taken = useRef(0);
  const target = targetFor(round);
  const moving = useRef<Moving | null>(null);

  useEffect(() => {
    const box = dialog.current, view = range.current;
    if (!box || !view) return;
    box.showModal();
    view.focus({ preventScroll: true });
    const find = (name: string) => view.querySelector<SVGElement>(`[data-t="${name}"]`)!;
    const person = find("archer"), bow = find("bow"), nocked = find("nocked"), flying = find("flying"), trail = find("trail");
    const wood = bow.querySelectorAll('[data-b="wood"]'), string = bow.querySelector('[data-b="string"]')!, draw = bindPerson(person);
    const m: Moving = { aim: FIRST_AIM, shown: { angle: FIRST_AIM.angle, power: 0 }, bow: FIRST_AIM.angle, pose: MOODS.rest(0), mood: "rest", since: 0, clock: 0, pull: null, flight: null, flown: 0, nocked: true, later: null };
    moving.current = m;
    let frame = 0, last = performance.now();
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min((now - last) / 1000, 0.05), snap = quiet();
      last = now;
      m.clock += dt;
      if (m.later && m.clock >= m.later.at) { const { run } = m.later; m.later = null; run(); }

      const holding = m.nocked && (m.mood === "rest" || m.mood === "aim"), ease = snap ? 1 : 1 - Math.exp(-dt * 20);
      m.shown.angle += (m.aim.angle - m.shown.angle) * ease;
      m.shown.power += ((m.mood === "aim" ? m.aim.power : 0) - m.shown.power) * (snap || m.mood === "loose" ? 1 : ease);
      m.bow += ((SLUNG[m.mood] ?? m.shown.angle) - m.bow) * (snap ? 1 : 1 - Math.exp(-dt * 11));
      follow(m.pose, MOODS[m.mood](snap ? 0.2 : m.clock - m.since), dt, snap ? 1e4 : 13);
      if (holding) {
        const { grip, nock } = hold({ angle: m.bow, power: m.shown.power });
        Object.assign(m.pose, { handBx: grip.x - ARCHER.x, handBy: grip.y - GROUND, handAx: nock.x - ARCHER.x, handAy: nock.y - GROUND });
      }
      draw(m.pose, snap ? 0 : m.clock);
      const at = `translate(${(ARCHER.x + m.pose.handBx).toFixed(1)} ${(GROUND + m.pose.handBy).toFixed(1)}) rotate(${(-m.bow).toFixed(2)})`, shape = bent(holding ? m.shown.power : 0);
      bow.setAttribute("transform", at);
      wood.forEach((limb) => limb.setAttribute("d", shape.wood));
      string.setAttribute("d", shape.string);
      nocked.setAttribute("transform", `${at} translate(${(ARROW - 14 - 48 * m.shown.power).toFixed(1)} 0)`);
      nocked.setAttribute("opacity", holding ? "1" : "0");

      if (!m.flight) return;
      m.flown = snap ? m.flight.seconds : Math.min(m.flown + dt, m.flight.seconds);
      const { x, y, turn } = m.flight.at(m.flown), { at: path } = m.flight;
      flying.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)})`);
      trail.setAttribute("points", Array.from({ length: 12 }, (_, i) => path(Math.max(0, m.flown - 0.05 - i * 0.022))).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "));
      if (m.flown >= m.flight.seconds) view.dispatchEvent(new CustomEvent("landed"));
    };
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); moving.current = null; };
  }, []);

  const feel = (mood: Mood) => { const m = moving.current; if (m) { m.mood = mood; m.since = m.clock; } };

  const landed = useCallback(() => {
    const m = moving.current;
    if (!m?.flight) return;
    const flight = m.flight, { x, y, turn } = flight.at(flight.seconds), all = [...shots, { x, y, turn, flight }], sum = total(all);
    m.flight = null;
    range.current?.querySelector('[data-t="trail"]')?.setAttribute("points", "");
    setShots(all);
    setWords(remark(flight, taken.current++));
    m.mood = flight.zone === "bullseye" ? "cheer" : flight.points ? "nod" : "oops";
    m.since = m.clock;
    sound.touch(flight.points ? "latch" : "page");
    m.later = { at: m.clock + 1.9, run: () => {
      if (all.length === ARROWS) {
        best = Math.max(best, sum);
        setRecord(best);
        setWords(FAREWELL);
        setPhase("done");
        m.mood = sum ? "cheer" : "nod";
      } else {
        m.nocked = true;
        m.mood = "rest";
        setPhase("ready");
      }
      m.since = m.clock;
    } };
  }, [shots]);
  useEffect(() => {
    const view = range.current;
    view?.addEventListener("landed", landed);
    return () => view?.removeEventListener("landed", landed);
  }, [landed]);
  useEffect(() => { if (phase === "done") again.current?.focus({ preventScroll: true }); }, [phase]);

  const take = (next: Aim) => { const m = moving.current; if (m) m.aim = next; setAim(next); };
  const loose = (from: Aim) => {
    const m = moving.current;
    if (!m || phase !== "ready") return;
    // From exactly the aim that was shown, not from wherever the drawing has got to.
    m.flight = shoot(from, target);
    m.flown = 0;
    m.nocked = false;
    feel("loose");
    m.later = { at: m.clock + 0.3, run: () => { if (m.flight) { m.mood = "watch"; m.since = m.clock; } } };
    setPulling(false);
    setPhase("flying");
  };
  const lower = () => { const m = moving.current; if (m) m.pull = null; setPulling(false); feel("rest"); };

  const where = (event: PointerEvent): Point => {
    const matrix = range.current!.getScreenCTM()!.inverse(), { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix);
    return { x, y };
  };
  const press = (event: PointerEvent<SVGSVGElement>) => {
    const m = moving.current;
    if (!m || phase !== "ready" || m.pull || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    m.pull = where(event);
    feel("aim");
    take({ angle: m.aim.angle, power: 0 });
    setPulling(true);
  };
  const drag = (event: PointerEvent) => {
    const m = moving.current;
    if (!m?.pull) return;
    const next = aimFrom(m.pull, where(event));
    // The first few pixels say nothing about direction yet.
    take(next.power < 0.04 ? { angle: m.aim.angle, power: next.power } : next);
  };
  const release = () => {
    const m = moving.current;
    if (!m?.pull) return;
    m.pull = null;
    if (m.aim.power >= LEAST_PULL) loose(m.aim); else lower();
  };
  const cancel = () => { if (moving.current?.pull) lower(); };

  const onKeyDown = (event: KeyboardEvent) => {
    const m = moving.current, change = KEYS[event.key], fire = event.key === " " || event.key === "Enter";
    if (!m || (!change && !fire)) return;
    event.preventDefault();
    if (phase !== "ready" || m.pull) return;
    // Taking up the bow by keyboard starts from a sensible pull rather than none.
    const from = m.aim.power < LEAST_PULL ? { ...m.aim, power: FIRST_AIM.power } : m.aim;
    if (change) {
      if (m.mood !== "aim") feel("aim");
      take(keep({ angle: from.angle + change[0], power: from.power + change[1] }));
      setPulling(true);
    } else if (!event.repeat) { take(from); loose(from); }
  };
  const replay = () => {
    const m = moving.current;
    if (m) { m.nocked = true; m.later = null; }
    feel("rest");
    setShots([]);
    setRound(round + 1);
    setPhase("ready");
    setWords("They have moved the target. Rude.");
    range.current?.focus({ preventScroll: true });
  };

  const sum = total(shots), latest = shots.at(-1), dots = pulling && phase === "ready" && aim.power >= LEAST_PULL ? hint(aim, target) : [];
  const reading = `${Math.round(aim.angle)}°, ${Math.round(aim.power * 100)}% pull`;
  return (
    <dialog ref={dialog} className="t-trial" aria-labelledby="trial-heading" onClose={onClose} data-still={still || undefined}>
      <header>
        <h2 id="trial-heading">The Archer’s Trial</h2>
        <p className="t-score">Score <strong>{sum}</strong></p>
        <ol className="t-arrows" aria-label={`${shots.length} of ${ARROWS} arrows shot`}>
          {Array.from({ length: ARROWS }, (_, i) => <li key={i} data-zone={shots[i]?.flight.zone}>{shots[i] ? shots[i].flight.points : <svg viewBox="-90 -14 96 28" aria-hidden="true"><Arrow /></svg>}</li>)}
        </ol>
        <button type="button" className="t-close" onClick={() => dialog.current?.close()}>Close<X aria-hidden="true" /></button>
      </header>

      <div className="t-stage">
        <div className="t-yard" aria-hidden="true" />
        <svg ref={range} className="t-range" viewBox="0 0 900 520" preserveAspectRatio="xMidYMax meet" tabIndex={0} role="application" aria-label="Archery range" aria-describedby="trial-how"
          data-ready={phase === "ready" || undefined} data-pulling={pulling || undefined} onKeyDown={onKeyDown} onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={cancel} onLostPointerCapture={cancel}>
          {/* Catches the drag above and beside the drawing, too. */}
          <rect x="-900" y="-1400" width="2700" height="2000" fill="transparent" />
          <Bunting from={{ x: 306, y: 128 }} to={{ x: 606, y: 122 }} base={318} />
          <Barrel x={58} />
          <ellipse cx={ARCHER.x + 2} cy={GROUND + 3} rx="52" ry="8" fill="#120d18" opacity=".26" /><ellipse cx={target.x + 60} cy={GROUND + 5} rx="112" ry="9" fill="#120d18" opacity=".22" />
          <Hay target={target} />
          <g className="t-target" key={`${round} ${shots.length}`} data-hit={latest?.flight.points || undefined} transform={`translate(${target.x} ${target.y})`}><Target /></g>
          {shots.map(({ x, y, turn, flight }, i) => flight.end !== "away" && <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}><g className="t-stuck"><Arrow /></g></g>)}
          <polyline data-t="trail" className="t-trail" opacity={phase === "flying" && shots.length < ARROWS ? 0.75 : 0} />
          {dots.map(({ x, y }, i) => <circle key={i} cx={x} cy={y} r={5 - i * 0.45} className="t-dot" />)}
          <g transform={`translate(${ARCHER.x} ${GROUND})`}><g data-t="archer"><Person look={archer} pose={MOODS.rest(0)} /></g></g>
          <g data-t="nocked"><Arrow /></g>
          <g data-t="bow"><Bow /></g>
          <g data-t="flying" opacity={phase === "flying" ? 1 : 0}><Arrow /></g>
          {latest && phase !== "ready" && <text key={shots.length} className="t-points" x={latest.flight.points ? target.x : Math.min(latest.x, 830)} y={latest.flight.points ? target.y - 96 : Math.max(120, Math.min(latest.y, GROUND) - 60)}>{latest.flight.points ? `+${latest.flight.points}` : "0"}</text>}
          {latest?.flight.zone === "bullseye" && phase !== "ready" && <g key={`cheer ${shots.length}`} className="t-confetti" transform={`translate(${target.x} ${target.y})`}>{Array.from({ length: 16 }, (_, i) => <rect key={i} x="-4" y="-6" width="8" height="12" rx="2" style={{ "--a": `${i * 22.5}deg`, "--d": `${70 + (i % 4) * 26}px` } as React.CSSProperties} data-colour={i % 4} />)}</g>}
        </svg>
        <p className="t-speech" key={words} aria-hidden="true">{words}</p>
        {phase === "done" && (
          <div className="t-result">
            <p className="t-total"><strong>{sum}</strong> out of 300</p>
            <p>{sum >= record && sum > 0 ? "Your best round this visit." : `Best this visit: ${record}`}</p>
            <div>
              <button ref={again} type="button" className="j-button" onClick={replay}>Try again<RotateCcw aria-hidden="true" /></button>
              <a className="j-button j-button-plain" href="#inventions" onClick={() => dialog.current?.close()}>See the inventions<ArrowRight aria-hidden="true" /></a>
            </div>
          </div>
        )}
      </div>

      <footer>
        <p id="trial-how"><span><strong>Mouse or finger:</strong> press anywhere, pull back like a string, let go.</span> <span><strong>Keys:</strong> <kbd>↑</kbd> <kbd>↓</kbd> aim, <kbd>←</kbd> <kbd>→</kbd> pull, <kbd>Space</kbd> shoot.</span></p>
        <p className="t-gauge" aria-hidden="true"><span style={{ width: `${pulling ? aim.power * 100 : 0}%` }} /><em>{pulling ? reading : "Bullseye 100, inner 50, outer 25"}</em></p>
      </footer>
      <p className="sr-only" aria-live="polite">{phase === "ready" && pulling ? reading : phase === "done" ? `${words} You scored ${sum} out of 300.` : latest && phase !== "ready" ? `${latest.flight.zone === "miss" ? "Miss" : `${latest.flight.zone}, ${latest.flight.points} points`}. ${words}` : ""}</p>
    </dialog>
  );
}
