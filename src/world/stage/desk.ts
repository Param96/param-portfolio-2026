import * as THREE from "three";
import { handmade, ink, patch, relight, solid } from "./ink";
import { cylinder, daylight, ease, folded, makeButterflies, makeFireflies, makeGrass, makeLantern } from "./parts";
import type { Model, Scenery } from "./StageView";

export interface DeskInput extends Scenery { lamp: boolean; open: boolean }

function makeStump() {
  const group = new THREE.Group();
  group.add(solid(folded(new THREE.CylinderGeometry(1.6, 1.78, 0.8, 90, 4, true), (x, y, z) => { const a = Math.atan2(z, x); return 0.022 * Math.sin(a * 17 + y * 2) + 0.012 * Math.sin(a * 31); }), "#7b4f31", [0, 0.4, 0]), solid(handmade(cylinder(1.66, 1.64, 0.1, 26), 0.04), "#d3a06a", [0, 0.83, 0]));
  for (const r of [0.45, 0.85, 1.25]) { const ring = solid(new THREE.TorusGeometry(r, 0.011, 4, 40), "#9a6a42", [0.05, 0.884, 0.02], 0); ring.rotation.x = Math.PI / 2; ring.scale.y = 0.93; group.add(ring); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; const root = solid(handmade(new THREE.ConeGeometry(0.34, 0.72, 10, 4), 0.05), "#7b4f31", [Math.cos(a) * 1.8, 0.08, Math.sin(a) * 1.8]); root.rotation.set(Math.sin(a) * 1.72, 0, -Math.cos(a) * 1.72); group.add(root); }
  return group;
}

function makeBook() {
  const group = new THREE.Group(), front = new THREE.Group();
  const cover = handmade(new THREE.BoxGeometry(0.74, 0.05, 1, 3, 1, 3), 0.012), pages = handmade(new THREE.BoxGeometry(0.67, 0.09, 0.92, 3, 1, 3), 0.01), leaf = new THREE.PlaneGeometry(0.66, 0.9, 6, 1).rotateX(-Math.PI / 2).translate(0.34, 0, 0);
  group.add(solid(cover, "#8b2f39", [0.37, 0.03, 0]), solid(pages, "#fbf1da", [0.35, 0.1, 0]));
  front.add(solid(cover, "#8b2f39", [0.37, 0, 0]), solid(new THREE.CircleGeometry(0.15, 20).rotateX(-Math.PI / 2), "#e8b850", [0.38, 0.034, 0], 0));
  front.position.y = 0.17;
  const paper = ink("#fbf1da").clone();
  paper.side = THREE.DoubleSide;
  const leaves = [0, 1, 2].map((i) => { const pivot = new THREE.Group(); pivot.add(new THREE.Mesh(leaf, paper)); pivot.position.y = 0.148 + i * 0.004; return pivot; });
  const writing = new THREE.Group();
  for (let i = 0; i < 6; i++) writing.add(solid(new THREE.PlaneGeometry(i === 5 ? 0.26 : 0.48, 0.018).rotateX(-Math.PI / 2), "#7c5a48", [i === 5 ? 0.24 : 0.35, 0.156, -0.3 + i * 0.12], 0));
  group.add(front, writing, ...leaves);
  let open = 0;
  return {
    group,
    step(dt: number, wanted: boolean) {
      open = ease(open, wanted ? 1 : 0, 4.5, dt);
      paper.color.copy(ink("#fbf1da").color);
      front.rotation.z = open * Math.PI * 0.985;
      front.position.y = 0.17 - 0.13 * open;
      leaves.forEach((page, i) => { const u = Math.min(Math.max((open - 0.12 * (i + 1)) / (0.88 - 0.12 * i), 0), 1); page.rotation.z = u * Math.PI * (0.955 - i * 0.012); });
    },
  };
}

function makeInkAndQuill() {
  const group = new THREE.Group(), feather = new THREE.Shape();
  feather.moveTo(0, 0).quadraticCurveTo(0.13, 0.3, 0.03, 0.72).quadraticCurveTo(-0.1, 0.34, 0, 0);
  const quill = solid(new THREE.ExtrudeGeometry(feather, { depth: 0.012, bevelEnabled: false }), "#e9f1f5", [0, 0.16, 0]);
  quill.rotation.set(-0.2, 0.3, -0.35);
  group.add(solid(cylinder(0.1, 0.15, 0.2, 14), "#31568c", [0, 0.1, 0]), solid(cylinder(0.07, 0.07, 0.05, 12), "#211a1c", [0, 0.22, 0]), quill);
  return { group, quill };
}

/** The Researcher's desk: a tree stump with a field book and a lantern on it. */
export function createDesk(): Model<DeskInput> {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(31, 1, 0.5, 30);
  const book = makeBook(), lantern = makeLantern(), writing = makeInkAndQuill();
  const { grass, wind } = makeGrass(620, (i) => { const a = i * 2.39996, r = 1.8 + ((i * 0.7549) % 1) ** 1.5 * 0.95; return [Math.cos(a) * r, -0.03, Math.sin(a) * r * 0.95 + 0.12, (0.5 + ((i * 13) % 10) / 16) * (1.15 - r * 0.13)]; });
  const butterflies = makeButterflies([0, 2.1, 0.8], [1.7, 0.35, 0.4]), fireflies = makeFireflies(18, 2.6, 0.4, 2.6, 1.3, 0.14), shade = patch("#1a120c", 0.55, 1);
  daylight(scene);
  book.group.position.set(-0.72, 0.88, 0.5);
  book.group.rotation.y = 0.22;
  lantern.group.position.set(0.78, 0.88, 0.05);
  lantern.group.scale.setScalar(1.2);
  writing.group.position.set(0.12, 0.88, -0.55);
  shade.scale.set(5.6, 1.5, 1);
  shade.position.set(0, 0, 0.35);
  shade.renderOrder = -2;
  scene.add(shade, makeStump(), book.group, lantern.group, writing.group, grass, butterflies.group, fireflies.points);
  let first = true, x = 0, y = 0;
  return {
    scene, camera,
    spots: { book: new THREE.Vector3(-0.66, 1.05, 0.55), lantern: new THREE.Vector3(0.78, 1.45, 0.1) },
    step(dt, clock, input) {
      const dark = input.time === "dusk" || input.time === "night";
      relight(input.time, first ? 1 : 1 - Math.exp(-3 * dt));
      first = false;
      x = ease(x, input.pointer?.x ?? 0, 2.5, dt);
      y = ease(y, input.pointer?.y ?? 0, 2.5, dt);
      wind.value = clock;
      book.step(dt, input.open);
      lantern.step(dt, clock, input.lamp, dark);
      writing.quill.rotation.z = -0.35 + Math.sin(clock * 1.3) * 0.03;
      const across = 2.05 * camera.aspect;
      butterflies.step(dt, clock, !dark, input.pointer && { x: input.pointer.x * across, y: 1.1 + input.pointer.y * 2.05 });
      fireflies.step(clock, dark);
      camera.position.set(x * 0.42, 2.75 + y * 0.16, 7.2);
      camera.lookAt(0, 1.0, 0);
    },
  };
}
