import * as THREE from "three";
import { handmade, painted, patch, relight, solid } from "./ink";
import { cylinder, daylight, ease } from "./parts";
import type { Model, Scenery } from "./StageView";

/** `turn` is how far the visitor has turned the model, in radians; `held` while they do. */
export interface ArtefactInput extends Scenery { turn: number; held: boolean }
interface Piece { group: THREE.Group; step?: (dt: number, clock: number, input: ArtefactInput) => void }

/** Two pages, or a picture, drawn small. */
const picture = (width: number, height: number, draw: (g: CanvasRenderingContext2D) => void) => new THREE.MeshBasicMaterial({ map: painted(width, height, draw) });

/** Himdrishti: an iceberg under glass, its keel, and a ship going the long way round. */
function iceberg(): Piece {
  const group = new THREE.Group(), model = new THREE.Group();
  const lump = (radius: number, at: [number, number, number], hex: string, stretch: number) => {
    const berg = solid(handmade(new THREE.IcosahedronGeometry(radius, 1), radius * 0.62), hex, at);
    berg.scale.y = stretch;
    return berg;
  };
  const sea = new THREE.Mesh(new THREE.CircleGeometry(0.76, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#8fd0ea", transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
  sea.position.y = 0.55;
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 6, 5), new THREE.MeshBasicMaterial({ color: "#ffd98a" }), 30), at = new THREE.Matrix4();
  for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2; dots.setMatrixAt(i, at.makeTranslation(Math.cos(a) * 0.62, 0.57, Math.sin(a) * 0.62)); }
  const ship = new THREE.Group();
  ship.add(solid(handmade(new THREE.BoxGeometry(0.2, 0.07, 0.08, 2, 1, 1), 0.012), "#c8472f", [0, 0.03, 0], 0.013), solid(new THREE.BoxGeometry(0.07, 0.07, 0.06), "#fbf1da", [-0.03, 0.1, 0], 0.013));
  model.add(lump(0.31, [0, 0.74, 0], "#f3fafd", 1.25), lump(0.18, [0.27, 0.66, 0.1], "#d4eaf3", 1.1), lump(0.4, [0, 0.32, 0], "#6fb0cf", 0.72), sea, dots, ship);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.88, 32, 22, 0, Math.PI * 2, 0, 1.95), new THREE.MeshBasicMaterial({ color: "#e6fbff", transparent: true, opacity: 0.12, depthWrite: false }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.013, 6, 56, 3.76), new THREE.MeshBasicMaterial({ color: "#211a1c" }));
  const shine = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.018, 5, 14, 0.7), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 }));
  glass.position.y = rim.position.y = 0.4;
  rim.rotation.z = -0.31;
  shine.position.set(0, 0.4, 0.2);
  shine.rotation.z = 2.1;
  // The glass and its rim face the visitor; only the sea inside turns.
  group.add(model, glass, rim, shine);
  return { group, step: (_, clock, { turn }) => {
    model.rotation.y = turn + clock * 0.1;
    const sail = clock * 0.35;
    ship.position.set(Math.cos(sail) * 0.62, 0.56 + Math.sin(clock * 1.7) * 0.008, Math.sin(sail) * 0.62);
    ship.rotation.y = -sail - Math.PI / 2;
  } };
}

/** Synphi: a picture, a reel of film and a sound wave, with a magnifying glass going over them. */
function lens(): Piece {
  const group = new THREE.Group(), table = new THREE.Group(), glass = new THREE.Group();
  const frame = new THREE.Group();
  frame.add(solid(new THREE.BoxGeometry(0.92, 0.72, 0.06), "#a06c43"), new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.58), picture(156, 116, (g) => {
    g.fillStyle = "#bfe3f2"; g.fillRect(0, 0, 156, 116); g.fillStyle = "#ffd76e"; g.beginPath(); g.arc(116, 30, 13, 0, 7); g.fill();
    for (const [hex, points] of [["#8fa9c4", [0, 92, 42, 40, 84, 92]], ["#7ea35a", [40, 116, 96, 56, 156, 104, 156, 116]], ["#5f9044", [0, 116, 0, 84, 70, 116]]] as const) { g.fillStyle = hex; g.beginPath(); for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]); g.closePath(); g.fill(); }
  })));
  frame.children[1].position.z = 0.032;
  frame.position.set(-0.3, 0.5, -0.24);
  frame.rotation.set(-0.12, 0.2, 0);
  const disc = new THREE.Shape().absarc(0, 0, 0.34, 0, Math.PI * 2, false);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; disc.holes.push(new THREE.Path().absarc(Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.075, 0, Math.PI * 2, true)); }
  const reel = solid(new THREE.ExtrudeGeometry(disc, { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), "#8d9199", [0.52, 0.38, -0.3]);
  reel.rotation.y = -0.35;
  const wave = Array.from({ length: 7 }, (_, i) => solid(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), i % 2 ? "#f6b83c" : "#e8733f", [-0.36 + i * 0.12, 0.16, 0.42], 0.013));
  table.add(frame, reel, ...wave);
  const ring = solid(new THREE.TorusGeometry(0.27, 0.04, 8, 36), "#e8b850"), handle = solid(cylinder(0.045, 0.055, 0.42, 10), "#7b4f31", [0.33, -0.36, 0]);
  handle.rotation.z = 0.74;
  glass.add(ring, handle, new THREE.Mesh(new THREE.CircleGeometry(0.25, 28), new THREE.MeshBasicMaterial({ color: "#d9f4ff", transparent: true, opacity: 0.3, depthWrite: false })));
  table.add(glass);
  group.add(table);
  return { group, step: (_, clock, { turn }) => {
    table.rotation.y = turn + Math.sin(clock * 0.3) * 0.12;
    reel.rotation.z = clock * 0.5;
    wave.forEach((bar, i) => { bar.scale.y = 0.55 + 0.75 * Math.abs(Math.sin(clock * 1.7 + i * 0.9)); bar.position.y = 0.17 * bar.scale.y + 0.02; });
    glass.position.set(-0.05 + Math.sin(clock * 0.45) * 0.36, 0.62 + Math.sin(clock * 0.9) * 0.08, 0.2);
    glass.rotation.z = Math.sin(clock * 0.45) * 0.12;
  } };
}

/** AI Verify Agent: a course record weighed against the page it came from. */
function balance(): Piece {
  const group = new THREE.Group(), all = new THREE.Group(), beam = new THREE.Group(), brass = "#e8b850";
  all.add(solid(cylinder(0.2, 0.34, 0.14, 22), brass, [0, 0.07, 0]), solid(cylinder(0.035, 0.05, 1.05, 10), brass, [0, 0.62, 0]), solid(new THREE.SphereGeometry(0.075, 14, 10), "#c8472f", [0, 1.2, 0]));
  beam.position.y = 1.1;
  const bar = solid(cylinder(0.026, 0.026, 1.3, 8), brass);
  bar.rotation.z = Math.PI / 2;
  beam.add(bar);
  const page = (heading: string) => picture(88, 112, (g) => { g.fillStyle = "#fbf1da"; g.fillRect(0, 0, 88, 112); g.fillStyle = heading; g.fillRect(10, 12, 44, 9); g.fillStyle = "#8a6a55"; [32, 46, 60, 74, 88].forEach((y, i) => g.fillRect(10, y, i === 4 ? 36 : 66, 4)); });
  const pans = [-0.65, 0.65].map((x, i) => {
    const hung = new THREE.Group(), pan = solid(new THREE.SphereGeometry(0.29, 22, 8, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), brass, [0, -0.36, 0], 0.013);
    (pan.material as THREE.Material).side = THREE.DoubleSide;
    for (const k of [0, 1, 2]) { const a = k * 2.09 + 0.5, cord = solid(cylinder(0.007, 0.007, 0.5, 4), "#3f3a3d", [Math.cos(a) * 0.13, -0.24, Math.sin(a) * 0.13], 0); cord.rotation.set(-Math.sin(a) * 0.52, 0, Math.cos(a) * 0.52); hung.add(cord); }
    const sheet = solid(new THREE.BoxGeometry(0.33, 0.42, 0.02), "#fbf1da", [0, -0.36, 0.04], 0.013), face = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.42), page(i ? "#31568c" : "#a5351f"));
    face.position.z = 0.011;
    sheet.add(face);
    sheet.rotation.x = -0.12;
    hung.add(pan, sheet);
    hung.position.x = x;
    beam.add(hung);
    return hung;
  });
  all.add(beam);
  group.add(all);
  let tilt = 0.16, speed = 0;
  return { group, step: (dt, clock, { turn, held }) => {
    all.rotation.y = turn + Math.sin(clock * 0.35) * 0.1;
    // It dips now and then, or when handled, and always settles level.
    const nudge = held ? Math.sin(clock * 5) * 1.2 : Math.max(0, Math.sin(clock * 0.55) - 0.97) * 26;
    const tick = Math.min(dt, 0.05);
    speed += (-7 * tilt - 1.1 * speed + nudge) * tick;
    tilt = dt > 1 ? 0 : tilt + speed * tick;
    beam.rotation.z = tilt;
    pans.forEach((pan) => { pan.rotation.z = -tilt; });
  } };
}

/** Jarvis: a small brass assistant with a big ear for instructions. */
function assistant(): Piece {
  const group = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), brass = "#d99a3f", dark = "#2b3442";
  const skull = solid(new THREE.CapsuleGeometry(0.33, 0.3, 8, 24).rotateZ(Math.PI / 2), brass), visor = solid(new THREE.CapsuleGeometry(0.2, 0.32, 6, 20).rotateZ(Math.PI / 2), dark, [0, 0, 0.17], 0);
  visor.scale.z = 1.02;
  const glow = new THREE.MeshBasicMaterial({ color: "#8fe3f2" }), eyes = [-0.15, 0.15].map((x) => { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 12), glow); eye.position.set(x, 0.02, 0.355); eye.scale.z = 0.4; return eye; });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.011, 6, 14, Math.PI), glow);
  smile.position.set(0, -0.05, 0.372);
  smile.rotation.z = Math.PI;
  const ears = [-1, 1].map((side) => { const ear = solid(cylinder(0.13, 0.13, 0.09, 18), "#c8472f", [side * 0.5, 0, 0]); ear.rotation.z = Math.PI / 2; return ear; });
  const bulb = solid(new THREE.SphereGeometry(0.06, 14, 12), new THREE.MeshBasicMaterial({ color: "#ffd76e" }), [0, 0.6, 0]);
  head.add(skull, visor, ...eyes, smile, ...ears, solid(cylinder(0.015, 0.015, 0.26, 6), dark, [0, 0.45, 0]), bulb);
  head.position.y = 0.94;
  const coat = new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.38, 0.08], [0.3, 0.3], [0.2, 0.5], [0.12, 0.56], [0, 0.56]].map(([x, y]) => new THREE.Vector2(x, y)), 28);
  body.add(solid(coat, "#31568c"), solid(new THREE.CircleGeometry(0.075, 20), "#ffd76e", [0, 0.27, 0.33]), solid(cylinder(0.08, 0.08, 0.12, 12), dark, [0, 0.6, 0]), head);
  group.add(body);
  let look = 0, nod = 0;
  return { group, step: (dt, clock, { turn, pointer, held }) => {
    body.rotation.y = turn;
    look = ease(look, pointer && !held ? pointer.x * 0.6 : Math.sin(clock * 0.4) * 0.3, 3, dt);
    nod = ease(nod, pointer && !held ? -pointer.y * 0.22 : Math.sin(clock * 0.7) * 0.05, 3, dt);
    head.rotation.set(nod, look, Math.sin(clock * 0.5) * 0.04);
    head.position.y = 0.94 + Math.sin(clock * 1.4) * 0.012;
    const blink = clock % 4.3 < 0.13 ? 0.1 : 1;
    eyes.forEach((eye) => { eye.scale.y = blink; });
    bulb.scale.setScalar(1 + Math.sin(clock * 2.4) * 0.09);
  } };
}

const PIECES: Record<string, () => Piece> = { synphi: lens, himdrishti: iceberg, "ai-verify-agent": balance, jarvis: assistant };

/** A small model of what a project is about, on a turned wooden stand. */
export function createArtefact(slug: string): Model<ArtefactInput> {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 0.5, 20), piece = PIECES[slug](), shade = patch("#0a1c30", 0.55, 1);
  daylight(scene);
  shade.scale.set(3.4, 0.8, 1);
  shade.position.set(0, -0.2, 0);
  shade.renderOrder = -2;
  scene.add(shade, solid(cylinder(0.86, 0.94, 0.13, 40), "#7b4f31", [0, -0.085, 0]), solid(cylinder(0.82, 0.82, 0.04, 40), "#a06c43", [0, 0, 0], 0), piece.group);
  piece.group.position.y = 0.02;
  let first = true, turn = 0, x = 0, y = 0;
  return {
    scene, camera,
    step(dt, clock, input) {
      relight(input.time, first ? 1 : 1 - Math.exp(-3 * dt));
      first = false;
      turn = ease(turn, input.turn, 8, dt);
      x = ease(x, input.pointer?.x ?? 0, 3, dt);
      y = ease(y, input.pointer?.y ?? 0, 3, dt);
      piece.step?.(dt, clock, { ...input, turn });
      camera.position.set(x * 0.3, 1.5 + y * 0.12, 4.1);
      camera.lookAt(0, 0.47, 0);
    },
  };
}
