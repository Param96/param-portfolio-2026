"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useStill } from "../../journey/scenery";
import { SETS, type Point } from "../learner";
import { answer, CORNERS, cutWire, flow, learn, LIMITS, make, right, setWire, type Net, type Wire } from "./net";

const W = 420, H = 300, COLS = 21, ROWS = 15, PASSES = 900, STRIDE = 4;
const px = (x: number) => ((x + 1) / 2) * W, py = (y: number) => ((1 - y) / 2) * H;
const limit = (value: number) => Math.max(-0.95, Math.min(0.95, value));
const PRACTICE = [{ id: "ring", name: "A ring", points: SETS[1].points }, { id: "groups", name: "Two groups", points: SETS[0].points }, { id: "corners", name: "Corners", points: CORNERS }] as const;
const TAPS = ["Moths", "Fireflies", "Nothing: follow the spot"] as const;
const WARM = "#ffc65c", COOL = "#a98bff";
const named = (l: number, layers: number, i: number) => (l === 0 ? ["left–right", "up–down"][i] : l === layers - 1 ? "the answer" : `layer ${l}, neuron ${i + 1}`);

const Mark = ({ kind, x, y }: Point) => kind
  ? <circle cx={px(x).toFixed(1)} cy={py(y).toFixed(1)} r="7" fill="#ffd36b" stroke="#2a1d18" strokeWidth="2.4" />
  : <path d="M0 -8.4L8.4 0L0 8.4L-8.4 0Z" transform={`translate(${px(x).toFixed(1)} ${py(y).toFixed(1)})`} fill="#c3adff" stroke="#2a1d18" strokeWidth="2.4" />;

/** A real network, small enough to see all of it. It trains in the visitor's browser and sends nothing anywhere. */
export default function Network() {
  const still = useStill();
  const [set, setSet] = useState<string>("ring");
  const [points, setPoints] = useState<Point[]>(PRACTICE[0].points);
  const [hidden, setHidden] = useState<number[]>([2]);
  const [net, setNet] = useState<Net>(() => make([2]));
  const [rate, setRate] = useState(1);
  const [passes, setPasses] = useState(0);
  const [tap, setTap] = useState(1);
  const [spot, setSpot] = useState({ x: 0.1, y: 0.1 });
  const [wire, setWireAt] = useState<Wire | null>(null);
  const [training, setTraining] = useState(false);
  const frame = useRef(0);

  const stop = () => { cancelAnimationFrame(frame.current); setTraining(false); };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const reshape = (next: number[]) => { stop(); setHidden(next); setNet(make(next)); setPasses(0); setWireAt(null); };
  const train = () => {
    let next = net, done = 0;
    const go = (count: number) => { for (let i = 0; i < count; i++) next = learn(next, points, rate); done += count; };
    const show = () => { setNet(next); setPasses(passes + done); };
    if (still) { go(PASSES); show(); return; }
    setTraining(true);
    const tick = () => { go(STRIDE); show(); if (done < PASSES) frame.current = requestAnimationFrame(tick); else setTraining(false); };
    frame.current = requestAnimationFrame(tick);
  };

  const touch = (x: number, y: number) => {
    setSpot({ x: limit(x), y: limit(y) });
    if (tap === 2 || points.length >= 80) return;
    stop();
    setPoints([...points, { x: limit(x), y: limit(y), kind: tap as 0 | 1 }]);
  };
  const click = (event: MouseEvent<SVGSVGElement>) => { const box = event.currentTarget.getBoundingClientRect(); touch(((event.clientX - box.x) / box.width) * 2 - 1, 1 - ((event.clientY - box.y) / box.height) * 2); };
  const keys = (event: KeyboardEvent) => {
    const move = ({ ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] } as Record<string, [number, number]>)[event.key];
    if (move) setSpot({ x: limit(spot.x + move[0]), y: limit(spot.y + move[1]) });
    else if (event.key === "Enter" || event.key === " ") touch(spot.x, spot.y);
    else return;
    event.preventDefault();
  };

  const sizes = [2, ...hidden, 1], said = flow(net, spot.x, spot.y), sure = said.at(-1)![0], got = right(net, points);
  const both = points.some(({ kind }) => kind) && points.some(({ kind }) => !kind);
  const at = (l: number, i: number) => [44 + (l * (W - 88)) / (sizes.length - 1), H / 2 + (i - (sizes[l] - 1) / 2) * Math.min(56, 250 / sizes[l])] as const;
  const map = useMemo(() => Array.from({ length: COLS * ROWS }, (_, i) => { const c = i % COLS, r = Math.floor(i / COLS), p = answer(net, ((c + 0.5) / COLS) * 2 - 1, 1 - ((r + 0.5) / ROWS) * 2); return <rect key={i} x={(c * W) / COLS} y={(r * H) / ROWS} width={W / COLS + 0.6} height={H / ROWS + 0.6} fill={p >= 0.5 ? "#e9a63a" : "#8468d8"} opacity={(0.1 + Math.abs(p - 0.5) * 1.1).toFixed(2)} />; }), [net]);
  const chosen = wire && { weight: net.w[wire[0]][wire[1]][wire[2]], cut: net.cut[wire[0]][wire[1]][wire[2]] };

  return (
    <div className="b-net">
      <div className="b-pair">
        <figure>
          <svg viewBox={`0 0 ${W} ${H}`} className="b-web" data-training={training || undefined} aria-hidden="true">
            <rect width={W} height={H} fill="#12333a" />
            {net.w.map((layer, l) => layer.map((row, to) => row.map((weight, from) => {
              const [x0, y0] = at(l, from), [x1, y1] = at(l + 1, to), cut = net.cut[l][to][from], on = wire?.[0] === l && wire[1] === to && wire[2] === from, d = `M${x0} ${y0.toFixed(1)}L${x1} ${y1.toFixed(1)}`;
              return (
                <g key={`${l}${to}${from}`} onClick={() => setWireAt([l, to, from])}>
                  {on && <path d={d} stroke="#fff" strokeWidth={Math.min(9, 1.4 + Math.abs(weight) * 1.3) + 5} opacity=".55" />}
                  <path d={d} stroke={cut ? "#7f9a9a" : weight >= 0 ? WARM : COOL} strokeWidth={cut ? 1.6 : Math.min(9, 1.4 + Math.abs(weight) * 1.3).toFixed(1)} strokeDasharray={cut ? "3 7" : undefined} opacity={cut ? 0.7 : 0.9} />
                  {training && !cut && <path d={d} pathLength="1" className="b-pulse" style={{ animationDelay: `${l * 0.18}s` }} />}
                  <path d={d} stroke="transparent" strokeWidth="14" className="b-grab" />
                </g>
              );
            })))}
            {said.map((layer, l) => layer.map((value, i) => { const [x, y] = at(l, i), strength = l === said.length - 1 ? value * 2 - 1 : value; return <g key={`${l}${i}`}><circle cx={x} cy={y} r="17" fill="#12333a" stroke="#0b2028" strokeWidth="6" /><circle cx={x} cy={y} r="16" fill={strength >= 0 ? WARM : COOL} fillOpacity={(0.15 + Math.min(1, Math.abs(strength)) * 0.85).toFixed(2)} stroke="#fff6e4" strokeWidth="2.4" /></g>; }))}
            <g fill="#e6f6ee" fontSize="13" textAnchor="middle"><text x="44" y="24">Goes in</text><text x={W - 44} y="24">Comes out</text></g>
          </svg>
          <figcaption>Amber lines push towards “firefly”, violet ones pull away. Thicker means stronger. Choose a line to change it.</figcaption>
        </figure>
        <figure>
          <svg viewBox={`0 0 ${W} ${H}`} className="b-field" role="application" tabIndex={0} aria-label="Practice points. Arrow keys move the spot, and Enter adds a point there." onClick={click} onKeyDown={keys}>
            <rect width={W} height={H} fill="#12333a" />{map}
            {points.map((point, i) => <Mark key={i} {...point} />)}
            <path d="M-14 0H-5M5 0H14M0 -14V-5M0 5V14" transform={`translate(${px(spot.x).toFixed(1)} ${py(spot.y).toFixed(1)})`} stroke="#fff" strokeWidth="3" />
          </svg>
          <figcaption>At the white cross, the network leans towards <strong>{sure >= 0.5 ? "firefly" : "moth"}</strong> ({Math.max(sure, 1 - sure) > 0.99 ? "over 99" : (Math.max(sure, 1 - sure) * 100).toFixed(0)}% sure).</figcaption>
        </figure>
      </div>
      <p className="b-said" role="status">{training ? "Learning…" : !both ? "It needs some of each kind to learn from." : passes ? `After ${passes} passes, ${got} of ${points.length} points are on the right side.${got === points.length ? " Solved!" : hidden.length ? " Try more neurons, or another layer." : " With no hidden neurons it can only draw one straight line."}` : "Not trained yet. The first weights are random."}</p>
      <div className="b-knobs">
        <fieldset><legend>Practice points</legend>{PRACTICE.map(({ id, name, points: fresh }) => <button key={id} type="button" aria-pressed={set === id} onClick={() => { setSet(id); setPoints([...fresh]); reshape(hidden); }}>{name}</button>)}</fieldset>
        <fieldset><legend>A tap on the points adds</legend>{TAPS.map((name, i) => <button key={name} type="button" aria-pressed={tap === i} onClick={() => setTap(i)}>{i < 2 && <i data-kind={i} aria-hidden="true" />}{name}</button>)}</fieldset>
        <fieldset className="b-layers"><legend>Hidden layers</legend>
          {hidden.map((count, l) => (
            <span key={l} role="group" aria-label={`Layer ${l + 1}`}>
              <button type="button" aria-label={count === 1 ? `Remove layer ${l + 1}` : `One neuron fewer in layer ${l + 1}`} onClick={() => reshape(count === 1 ? hidden.filter((_, i) => i !== l) : hidden.map((n, i) => (i === l ? n - 1 : n)))}><Minus aria-hidden="true" /></button>
              <output>{count} neuron{count === 1 ? "" : "s"}</output>
              <button type="button" aria-label={`One more neuron in layer ${l + 1}`} disabled={count >= LIMITS.neurons} onClick={() => reshape(hidden.map((n, i) => (i === l ? n + 1 : n)))}><Plus aria-hidden="true" /></button>
            </span>
          ))}
          {hidden.length < LIMITS.layers && <button type="button" onClick={() => reshape([...hidden, 2])}>Add a layer</button>}
          {hidden.length > 0 && <button type="button" onClick={() => reshape(hidden.slice(0, -1))}>Remove a layer</button>}
        </fieldset>
        <fieldset className="b-wire"><legend>One connection</legend>
          <select aria-label="Which connection" value={wire?.join() ?? ""} onChange={(event) => setWireAt(event.target.value ? (event.target.value.split(",").map(Number) as unknown as Wire) : null)}>
            <option value="">Choose a connection</option>
            {net.w.flatMap((layer, l) => layer.flatMap((row, to) => row.map((_, from) => <option key={`${l}${to}${from}`} value={[l, to, from].join()}>{named(l, sizes.length, from)} → {named(l + 1, sizes.length, to)}</option>)))}
          </select>
          {wire && chosen && <><label>Weight <output>{chosen.cut ? "cut" : chosen.weight.toFixed(1)}</output><input type="range" min="-6" max="6" step="0.1" value={Math.max(-6, Math.min(6, chosen.weight))} onChange={(event) => { stop(); setNet(setWire(net, wire, Number(event.target.value))); }} /></label><button type="button" onClick={() => { stop(); setNet(chosen.cut ? setWire(net, wire, 0.5) : cutWire(net, wire)); }}>{chosen.cut ? "Join it again" : "Cut it"}</button></>}
        </fieldset>
        <label>Learning rate <output>{rate.toFixed(2)}</output><input type="range" min="0.05" max="3" step="0.05" value={rate} onChange={(event) => { stop(); setRate(Number(event.target.value)); }} /></label>
        <div className="b-go">
          <button type="button" className="j-button" disabled={!both} onClick={training ? stop : train}>{training ? "Pause training" : passes ? "Train some more" : "Start training"}</button>
          <button type="button" className="j-button j-button-plain" onClick={() => reshape(hidden)}>Forget everything</button>
        </div>
      </div>
    </div>
  );
}
