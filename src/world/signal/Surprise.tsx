"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { delivering } from "../behaviour/poses";
import { messenger } from "../characters/cast";
import { bindPerson, Person } from "../characters/Person";
import { follow, STAND, type Pose } from "../characters/rig";
import { v } from "../colours";
import { useStill } from "../journey/scenery";
import Panda, { Apple } from "./Panda";

/**
 * What happens once a letter is safely away: an apple, the Messenger's hat, and a panda with a job to do. It is only
 * ever shown after the server has confirmed, it sends nothing itself, and it can be skipped at any moment.
 * Places are in the units of the stage: 960 by 540, with the ground at 452. The painting behind it is the hero's own.
 */
const GROUND = 452, HAT = 252, MAN = { x: 430, size: 0.86 };
const ink = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const pose = (change: Partial<Pose>): Pose => ({ ...STAND, ...change });

/** What the Messenger does about it, `t` seconds after the apple lands on their hat. */
function takeIt(t: number, clock: number): Pose {
  if (t < 0) return delivering.carry(clock);
  if (t < 0.55) return pose({ hipY: 62, lean: 10, tilt: 16, lid: 1, brow: -0.6, smile: -0.4, open: 0.7, handAx: -14, handAy: -150, handBx: 34, handBy: -120 });
  if (t < 1.9) return pose({ tilt: -13, lookY: -1, lookX: 0.2, brow: 0.9, smile: 0.2, open: 0.5, turn: 0.2, handAx: -12 + Math.sin(clock * 11) * 5, handAy: -168, handBx: 30, handBy: -84 });
  if (t < 5) return pose({ turn: 0.85, lookX: 1, lookY: 0.7, tilt: 7, brow: 0.7, smile: 1, open: 0.25, handAx: 14, handAy: -92 });
  if (t < 6.2) return pose({ turn: 0.85, lookX: 1, lookY: 0.8, lean: 6 + Math.sin(clock * 16) * 3, brow: 0.9, smile: 0.7, open: 0.6, handAx: 40 + Math.sin(clock * 16) * 4, handAy: -84, handBx: 46, handBy: -78 });
  return pose({ turn: 0.5, lookX: 0.8, tilt: 4, smile: 1, open: 0.6, brow: 0.8, handBx: 50 + Math.sin(clock * 9) * 7, handBy: -150 });
}

function Scene({ short, onDone }: { short: boolean; onDone: () => void }) {
  const stage = useRef<HTMLDivElement>(null), done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);

  useGSAP(() => {
    const root = stage.current!, one = (name: string) => root.querySelector<SVGGElement>(`[data-s="${name}"]`)!, all = (name: string) => gsap.utils.toArray<SVGElement>(`[data-s="${name}"]`, root);
    const joint = (name: string) => root.querySelector<SVGElement>(`[data-s="panda"] [data-j="${name}"]`)!;
    const [apple, appleShade, panda, note, mark, bubble] = [one("apple"), one("apple-shade"), one("panda"), one("note"), one("mark"), root.querySelector<HTMLElement>(".o-said")!];
    const [whole, head, armA, armB, legA, legB, body, eyes, pupils, mouth, smile] = ["whole", "head", "armA", "armB", "legA", "legB", "body", "eyes", "pupils", "mouth", "smile"].map(joint);
    gsap.set([whole, body, legA, legB], { svgOrigin: "0 0" });
    gsap.set(head, { svgOrigin: "0 -68" });
    gsap.set(armA, { svgOrigin: "-22 -58" });
    gsap.set(armB, { svgOrigin: "22 -58" });
    gsap.set(eyes, { svgOrigin: "0 -97" });
    gsap.set(mouth, { svgOrigin: "0 -77" });
    gsap.set(one("bough"), { svgOrigin: "430 30" });
    gsap.set(apple, { x: 430, y: 116 });
    gsap.set(panda, { x: short ? 760 : 1040, y: GROUND });
    gsap.set(note, { x: -62, y: -58, scale: 0.3, autoAlpha: 0 });

    const HIT = 1.36, tl = gsap.timeline({ paused: true, onComplete: () => done.current() });
    // The tree shivers, and lets go.
    tl.to(one("bough"), { rotation: 3.4, duration: 0.09, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.1)
      .to(apple, { rotation: 13, duration: 0.09, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.13)
      .set(apple, { rotation: 0 }, 0.86);
    all("leaf").forEach((leaf, i) => {
      gsap.set(leaf, { x: 330 + ((i * 61) % 220), y: 90 + ((i * 37) % 50), rotation: i * 50, autoAlpha: 0 });
      tl.set(leaf, { autoAlpha: 1 }, 0.2 + i * 0.07).to(leaf, { y: GROUND - 4 + (i % 3) * 5, duration: 2.4 + (i % 4) * 0.4, ease: "sine.in" }, 0.2 + i * 0.07).to(leaf, { x: `+=${i % 2 ? 44 : -38}`, rotation: "+=170", duration: 0.7, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.2 + i * 0.07);
    });
    // Down, off the hat, and away over the grass in shorter and shorter hops.
    const rest = short ? 556 : 594;
    tl.to(apple, { y: HAT, duration: HIT - 0.9, ease: "power2.in" }, 0.9)
      .to(apple, { x: rest, duration: 2, ease: "power1.out" }, HIT)
      .to(apple, { rotation: 560, duration: 2, ease: "power1.out" }, HIT)
      .to(apple, { y: HAT - 52, duration: 0.24, ease: "power2.out" }, HIT)
      .to(apple, { y: GROUND - 14, duration: 0.42, ease: "power2.in" }, HIT + 0.24)
      .to(apple, { y: GROUND - 58, duration: 0.21, ease: "power2.out" }, HIT + 0.66)
      .to(apple, { y: GROUND - 14, duration: 0.21, ease: "power2.in" }, HIT + 0.87)
      .to(apple, { y: GROUND - 28, duration: 0.11, ease: "power2.out" }, HIT + 1.08)
      .to(apple, { y: GROUND - 14, duration: 0.11, ease: "power2.in" }, HIT + 1.19)
      .to(apple, { scaleY: 0.78, scaleX: 1.16, duration: 0.05, yoyo: true, repeat: 1 }, HIT - 0.03)
      .to(apple, { scaleY: 0.82, scaleX: 1.14, duration: 0.05, yoyo: true, repeat: 1 }, HIT + 0.63);
    all("star").forEach((star, i) => {
      const a = (-150 + i * 30) * (Math.PI / 180);
      gsap.set(star, { x: 430, y: HAT + 4, scale: 0, transformOrigin: "50% 50%" });
      tl.to(star, { x: 430 + Math.cos(a) * 74, y: HAT + Math.sin(a) * 58, rotation: 120, scale: 1, duration: 0.42, ease: "power2.out" }, HIT).to(star, { scale: 0, duration: 0.2 }, HIT + 0.4);
    });
    const dust = (at: number, x: number, from: number, size = 1) => all("dust").slice(from, from + 4).forEach((puff, i) => {
      tl.set(puff, { x, y: GROUND, scale: 0.2, autoAlpha: 0.75 }, at).to(puff, { x: x + (i - 1.5) * 26 * size, y: GROUND - 10 - (i % 2) * 9 * size, scale: size, autoAlpha: 0, duration: 0.55, ease: "power2.out" }, at);
    });
    dust(HIT + 0.66, 500, 0);
    tl.fromTo(bubble, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.28, ease: "back.out(2)" }, HIT + 0.42).to(bubble, { autoAlpha: 0, scale: 0.9, duration: 0.2 }, HIT + (short ? 2 : 2.5));

    // Somebody has smelt an apple. They waddle: each step rocks the whole of them.
    const waddle = (from: number, to: number, x: number, brisk = 1) => {
      const steps = Math.max(2, Math.round((to - from) * 6 * brisk)), beat = (to - from) / steps;
      tl.to(panda, { x, duration: to - from, ease: "none" }, from);
      for (let i = 0; i < steps; i++) {
        const side = i % 2 ? 1 : -1, at = from + i * beat;
        tl.to(whole, { rotation: side * 8, duration: beat, ease: "sine.inOut" }, at).to(whole, { y: -6, duration: beat / 2, yoyo: true, repeat: 1, ease: "sine.out" }, at)
          .to(side > 0 ? legA : legB, { y: -9, duration: beat / 2, yoyo: true, repeat: 1 }, at).to([armA, armB], { rotation: side * 16, duration: beat }, at);
      }
      tl.to([whole, armA, armB], { rotation: 0, duration: 0.12 }, to);
    };
    const seek = (x: number, y: number, at: number) => tl.to(pupils, { x, y, duration: 0.14 }, at);
    seek(-2, 1.6, 0);
    let t: number;
    if (short) {
      waddle(2.5, 3.5, 596);
      t = 3.6;
    } else {
      waddle(2.6, 4.1, 690);
      // A crouch, a wiggle, a leap. The apple is not there any more.
      tl.to(whole, { scaleY: 0.84, scaleX: 1.08, duration: 0.18 }, 4.14).to(whole, { rotation: 5, duration: 0.07, yoyo: true, repeat: 3 }, 4.2)
        .to(whole, { scaleY: 1.1, scaleX: 0.94, duration: 0.14 }, 4.5).to(panda, { x: 606, duration: 0.42, ease: "none" }, 4.5).to(panda, { y: GROUND - 56, duration: 0.21, ease: "power2.out" }, 4.5).to(panda, { y: GROUND, duration: 0.21, ease: "power2.in" }, 4.71)
        .to(armA, { rotation: 100, duration: 0.2 }, 4.5).to(armB, { rotation: -100, duration: 0.2 }, 4.5)
        .to(whole, { rotation: -76, y: -10, scaleY: 0.96, scaleX: 1, duration: 0.2, ease: "power2.in" }, 4.74)
        .to(apple, { x: 492, rotation: 150, duration: 0.5, ease: "power1.out" }, 4.86).to(apple, { y: GROUND - 34, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 4.88)
        // It meets the Messenger's boot, and comes back of its own accord.
        .to(apple, { x: 566, rotation: 420, duration: 0.62, ease: "power1.inOut" }, 5.36);
      dust(4.92, 580, 4, 1.4);
      seek(-2.2, -1, 5);
      tl.to(whole, { rotation: 0, y: 0, scaleY: 1, duration: 0.3, ease: "back.out(1.6)" }, 5.56).to([armA, armB], { rotation: 0, duration: 0.24 }, 5.56).to(panda, { x: 604, duration: 0.3 }, 5.56);
      t = 6;
    }
    // Picks it up, opens wide, and remembers why it came.
    const PICK = t, held = { up: 0, top: 0 };
    tl.to(whole, { scaleY: 0.86, duration: 0.14, yoyo: true, repeat: 1 }, t).to(armA, { rotation: 118, duration: 0.26, ease: "back.out(1.4)" }, t + 0.14).to(held, { up: 1, duration: 0.3, ease: "power2.out" }, t + 0.12)
      .to(mouth, { opacity: 1, scaleY: 1.5, scaleX: 1.2, duration: 0.14 }, t + 0.38).set(smile, { opacity: 0 }, t + 0.38).to(head, { rotation: -9, duration: 0.2 }, t + 0.36);
    const OH = t + 0.74;
    tl.to(eyes, { scale: 1.5, duration: 0.1, ease: "back.out(3)" }, OH).to(pupils, { x: 0, y: 0, duration: 0.05 }, OH).to(head, { rotation: 0, duration: 0.1 }, OH).to(mouth, { scaleX: 0.7, scaleY: 0.9, duration: 0.1 }, OH)
      .fromTo(mark, { autoAlpha: 0, y: 10, scale: 0.4, transformOrigin: "50% 100%" }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.2, ease: "back.out(3)" }, OH).to(mark, { autoAlpha: 0, duration: 0.14 }, OH + 0.6);
    // The apple goes on its head, for safe keeping.
    t = OH + 0.62;
    tl.to(held, { top: 1, duration: 0.24, ease: "power1.inOut" }, t).to(eyes, { scale: 1, duration: 0.14 }, t).to(mouth, { opacity: 0, duration: 0.1 }, t).set(smile, { opacity: 1 }, t).to(armA, { rotation: 150, duration: 0.2 }, t).to(armA, { rotation: 60, duration: 0.2 }, t + 0.26);
    seek(-2.4, -0.6, t + 0.2);
    waddle(t + 0.3, t + 0.62, 544, 1.3);
    // The Messenger holds out a note. It is folded, and still too big.
    const TUG = t + 0.72;
    tl.to(note, { autoAlpha: 1, scale: 0.62, duration: 0.2, ease: "back.out(1.6)" }, TUG).to([armA, armB], { rotation: 82, duration: 0.14 }, TUG);
    for (let i = 0; i < (short ? 1 : 3); i++) tl.to(whole, { rotation: 11, x: 5, duration: 0.13, ease: "power2.out" }, TUG + 0.2 + i * 0.26).to(whole, { rotation: 1, x: 0, duration: 0.13, ease: "power1.in" }, TUG + 0.33 + i * 0.26);
    const POP = TUG + 0.22 + (short ? 1 : 3) * 0.26;
    // It comes loose all at once.
    tl.to(whole, { rotation: 62, y: -4, x: 0, duration: 0.24, ease: "power2.in" }, POP).to(panda, { x: short ? 562 : 592, duration: 0.3, ease: "power2.out" }, POP).to([legA, legB], { y: -10, duration: 0.14, yoyo: true, repeat: 1 }, POP + 0.12)
      .to(note, { x: -26, y: -82, rotation: -24, scale: 0.8, duration: 0.26 }, POP).to(eyes, { scaleY: 0.15, duration: 0.08 }, POP + 0.2);
    dust(POP + 0.22, short ? 590 : 620, 8, 1.3);
    // Up again. Arms wide. Everything wobbles, and the apple stays on.
    const UP = POP + 0.5;
    tl.to(whole, { rotation: 0, y: 0, duration: 0.3, ease: "back.out(2)" }, UP).to(eyes, { scaleY: 1, duration: 0.1 }, UP + 0.1).to(armA, { rotation: 150, scaleY: 2.5, duration: 0.24 }, UP + 0.06).to(armB, { rotation: -150, scaleY: 2.5, duration: 0.24 }, UP + 0.06)
      .to(note, { x: 0, y: -174, rotation: 0, scale: 1, duration: 0.34, ease: "back.out(1.5)" }, UP + 0.08).to(note, { rotation: 5, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut" }, UP + 0.44).to(whole, { rotation: -3, duration: 0.16, yoyo: true, repeat: 3, ease: "sine.inOut" }, UP + 0.4)
      .to(one("flap"), { scaleY: -1, svgOrigin: "0 -58", duration: 0.4, ease: "power2.inOut" }, UP + 0.6);
    seek(0, -1.6, UP + 0.3);
    tl.to({}, { duration: 0.3 }, UP + 1.06);

    // The Messenger is moved by the same joints as everywhere else; the apple and its shadow follow whoever has it.
    const man = one("messenger"), draw = bindPerson(man), body_ = { ...delivering.carry(0) };
    let last = 0;
    const place = () => {
      const now = tl.time(), dt = Math.max(0, now - last);
      last = now;
      follow(body_, takeIt(now - HIT, now), dt, now - HIT < 0.5 ? 30 : 11);
      draw(body_, now, 0.8);
      const px = Number(gsap.getProperty(panda, "x")), py = Number(gsap.getProperty(panda, "y")), lean = (Number(gsap.getProperty(whole, "rotation")) * Math.PI) / 180, bounce = Number(gsap.getProperty(whole, "y"));
      if (now >= PICK + 0.12) {
        const from = short ? rest : 566, onHead = { x: Math.sin(lean) * 144, y: -Math.cos(lean) * 144 + bounce }, inPaw = { x: -35, y: -72 };
        const x = px + inPaw.x + (onHead.x - inPaw.x) * held.top, y = py + inPaw.y + (onHead.y - inPaw.y) * held.top - Math.sin(held.top * Math.PI) * 26;
        gsap.set(apple, { x: from + (x - from) * held.up, y: GROUND - 14 + (y - GROUND + 14) * held.up, rotation: (lean * 180) / Math.PI });
      }
      const ax = Number(gsap.getProperty(apple, "x")), high = Math.max(0, GROUND - 14 - Number(gsap.getProperty(apple, "y")));
      gsap.set(appleShade, { x: ax, y: GROUND + 1, scale: Math.max(0.3, 1 - high / 420), opacity: Math.max(0.05, 0.34 - high / 900) });
    };
    tl.eventCallback("onUpdate", place);
    place();
    tl.timeScale(short ? 1.12 : 1.2).play(0);
  }, { scope: stage });

  return (
    <div ref={stage} className="o-stage" aria-hidden="true">
      <svg viewBox="0 0 960 540">
        <g data-s="bough">
          <path d="M330 40C370 34 410 44 436 74" fill="none" stroke={v("line")} strokeWidth="13" strokeLinecap="round" /><path d="M330 40C370 34 410 44 436 74" fill="none" stroke={v("wood")} strokeWidth="7.6" strokeLinecap="round" />
          {([[372, 34, -20], [398, 62, 30], [420, 40, -40], [446, 58, 24], [452, 84, 70], [408, 86, 130], [356, 58, 160], [470, 66, 10]] as const).map(([x, y, turn], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${turn})`} d="M-24 0C-12-17 14-17 26 0C14 14-12 14-24 0Z" fill={["#8bb04a", "#6b9441", "#a9c455"][i % 3]} {...ink} strokeWidth="2.6" />)}
        </g>
        {Array.from({ length: 10 }, (_, i) => <path key={i} data-s="leaf" d="M-9 0C-4-7 5-7 10 0C5 6-4 6-9 0Z" fill={["#a9c455", "#6b9441", "#d3b24a"][i % 3]} stroke={v("line")} strokeWidth="1.6" />)}
        <ellipse data-s="apple-shade" rx="20" ry="4.6" fill="#120d18" />
        <g transform={`translate(${MAN.x} ${GROUND}) scale(${MAN.size})`}><ellipse cx="4" cy="2" rx="46" ry="7" fill="#120d18" opacity=".3" /><g data-s="messenger"><Person look={messenger} pose={delivering.carry(0)} /></g></g>
        {Array.from({ length: 5 }, (_, i) => <path key={i} data-s="star" d="M0-11L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4Z" fill="#ffd76e" stroke={v("line")} strokeWidth="2" strokeLinejoin="round" />)}
        <g data-s="panda">
          <Panda />
          <g data-s="note">
            <path d="M-54-58H54V34H-54Z" fill={v("page")} {...ink} /><path d="M-40-34H40M-40-20H34M-40-6H38" stroke={v("pageShade")} strokeWidth="4" strokeLinecap="round" /><circle cx="0" cy="16" r="10" fill={v("scarf")} {...ink} strokeWidth="2.4" />
            <path data-s="flap" d="M-54-58H54V-14H-54Z" fill={v("pageShade")} {...ink} />
          </g>
          <g data-s="mark"><path d="M40-176L48-176L46-150H42Z" fill="#ffd76e" {...ink} strokeWidth="2.4" /><circle cx="44" cy="-140" r="4.6" fill="#ffd76e" {...ink} strokeWidth="2.4" /></g>
        </g>
        <g data-s="apple"><Apple /></g>
        {Array.from({ length: 12 }, (_, i) => <circle key={i} data-s="dust" r="11" fill="#efe2c4" opacity="0" />)}
      </svg>
      <p className="o-said">Well, that was unexpected! 🍎</p>
    </div>
  );
}

const MUNCH = ["(crunch)", "(offers you the core, kindly)", "(the note is delivered. The panda is off duty.)"];
function Note({ onClose }: { onClose: () => void }) {
  const [asked, setAsked] = useState(0), close = useRef<HTMLButtonElement>(null);
  useEffect(() => { close.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="o-note">
      <svg className="o-sketch" viewBox="0 0 300 110" fill="none" stroke="#7c3b2c" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8 98C60 76 96 92 140 84C190 74 240 92 292 80" /><path d="M66 84L70 34H90L94 83M64 34H96M72 34V20H88V34M66 20L80 6L94 20Z" /><path d="M92 26L176 10M92 28L182 32M92 30L168 52" strokeDasharray="5 6" stroke="#b98030" /><path d="M196 78V60H214V78M192 60L205 50L218 60" /><path d="M240 84C240 72 244 66 250 60C256 66 260 72 260 84M250 60V88" />
      </svg>
      <p className="o-hand">Your message has found its way to me!</p>
      <p className="o-hand o-smaller">Thanks for stopping by. I’ll get back to you as soon as I can.</p>
      <p className="o-signed">Param Patel</p>
      <svg className="o-wax" viewBox="-50 -50 100 100" aria-hidden="true"><path d="M2-42C22-48 42-32 38-10C48 8 36 34 14 36C-6 48-34 36-36 14C-48-6-34-36-12-36C-8-42-4-42 2-42Z" fill="#a4262c" stroke="#2a1d18" strokeWidth="3" /><circle r="25" fill="none" stroke="#6f161b" strokeWidth="3" /><path d="M-8 15V-15H4C15-15 15 3 4 3H-7" fill="none" stroke="#f0c9a0" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M-24-28C-18-34-10-36-4-36" stroke="#fff" strokeOpacity=".45" strokeWidth="4" strokeLinecap="round" /></svg>
      <button ref={close} type="button" className="j-button" onClick={onClose}>Back to the hill</button>
      <div className="o-eater">
        <svg viewBox="-60 -150 120 160" aria-hidden="true"><Panda apple /></svg>
        <button type="button" className="o-pet" aria-label="Say thank you to the panda" onClick={() => setAsked((n) => n + 1)} />
        <span role="status">{asked > 0 && <span key={asked} className="j-speech">{MUNCH[(asked - 1) % MUNCH.length]}</span>}</span>
      </div>
    </div>
  );
}

export default function Surprise({ onClose }: { onClose: () => void }) {
  const still = useStill(), dialog = useRef<HTMLDialogElement>(null);
  const [skipped, setSkipped] = useState(false), [short] = useState(() => matchMedia("(max-width: 700px), (max-height: 520px)").matches);
  const note = skipped || still;
  // Before the note's own effect, which moves the focus inside it.
  useLayoutEffect(() => { const box = dialog.current; if (box && !box.open) box.showModal(); }, []);
  return createPortal(
    <dialog ref={dialog} className="world j-journey o-surprise" aria-labelledby="sent-heading" data-note={note || undefined} onClose={onClose}
      onCancel={(event) => { if (!note) { event.preventDefault(); setSkipped(true); } }}>
      <div className="o-told"><h2 id="sent-heading">Your message has been sent.</h2>{!note && <button type="button" onClick={() => setSkipped(true)}>Skip</button>}</div>
      <div className="o-frame">
        {!note && <Scene short={short} onDone={() => setSkipped(true)} />}
        {note && <div className="o-scroll"><Note onClose={() => { dialog.current?.close(); onClose(); }} /></div>}
      </div>
    </dialog>,
    document.body,
  );
}
