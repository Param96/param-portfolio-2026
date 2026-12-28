import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BRANCHES } from "../journey/branches";
import { hash, ink, painted, patch, relight, solid, toon, underTheSky } from "./ink";
import { byVertex, coloured, cylinder, daylight, ease, makeButterflies, makeFireflies, makeGrass } from "./parts";
import type { Model, Scenery } from "./StageView";

export interface OakInput extends Scenery { active: string | null }

/** One unit is 100 pixels of the painted oak, so the model stands exactly where the painting did. */
const HEIGHT = 8.6, MIDDLE = 4.0, FOV = 22;
/** How much wider the canvas is than the painting on each side; journey.css uses the same number. */
const MARGIN = 0.07;
const FAR = (HEIGHT * (1 + 2 * MARGIN)) / 2 / Math.tan((FOV * Math.PI) / 360);
/** A point of the painting, brought forward by `z` without appearing to move. */
const fromPainting = (px: number, py: number, z = 0) => { const k = 1 - z / FAR; return new THREE.Vector3(((px - 450) / 100) * k, MIDDLE + ((830 - py) / 100 - MIDDLE) * k, z); };

/** Long dark strokes running the length of the wood. */
function barkTexture() {
  const texture = painted(256, 128, (g) => {
    g.fillStyle = "#e9ddd4"; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 70; i++) {
      const y = hash(i, 1, 1) * 128, x = hash(i, 2, 1) * 256, w = 60 + hash(i, 3, 1) * 190;
      g.strokeStyle = i % 4 === 0 ? "#3a2418" : i % 2 ? "#ffffff" : "#a98a78"; g.globalAlpha = i % 4 === 0 ? 0.75 : 0.5; g.lineWidth = i % 4 === 0 ? 1.6 : 2 + hash(i, 4, 1) * 3;
      for (const shift of [0, -256]) { g.beginPath(); g.moveTo(x + shift, y); g.bezierCurveTo(x + shift + w / 3, y + 3, x + shift + w / 1.5, y - 3, x + shift + w, y + 1); g.stroke(); }
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

/** A tube that narrows towards its tip. */
function limb(points: THREE.Vector3[], thick: number, thin: number, rings = 26) {
  const path = new THREE.CatmullRomCurve3(points), geometry = new THREE.TubeGeometry(path, rings, 1, 12), p = geometry.attributes.position, at = new THREE.Vector3(), heart = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const ring = Math.floor(i / 13), t = ring / rings, side = i % 13;
    path.getPointAt(t, heart);
    const radius = (thick + (thin - thick) * t ** 0.8) * (1 + 0.07 * Math.sin(side * 2.1 + t * 5)) * (t === 1 ? 0.2 : 1);
    at.fromBufferAttribute(p, i).sub(heart).multiplyScalar(radius).add(heart);
    p.setXYZ(i, at.x, at.y, at.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function makeTrunk(bark: THREE.Material) {
  const group = new THREE.Group(), trunk = new THREE.CylinderGeometry(1, 1, 2.6, 72, 18, true), p = trunk.attributes.position, uv = trunk.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 1.3, a = Math.atan2(p.getZ(i), p.getX(i)), r = 0.6 + 0.85 * Math.exp(-y * 2.7) * (0.62 + 0.38 * Math.cos(a * 5 + 0.6)) + 0.022 * Math.sin(a * 13 + y) + (y > 2.2 ? (y - 2.2) * 0.12 : 0);
    p.setXYZ(i, Math.cos(a) * r + 0.06, y, Math.sin(a) * r * 0.9);
    uv.setXY(i, uv.getY(i), uv.getX(i) * 3);
  }
  trunk.computeVertexNormals();
  const roots = [[-1.7, 0.7], [-1.0, 1.25], [0.15, 1.35], [1.15, 1.2], [1.8, 0.6]].map(([x, z]) => limb([new THREE.Vector3(x * 0.25, 0.75, z * 0.35), new THREE.Vector3(x * 0.55, 0.3, z * 0.7), new THREE.Vector3(x * 0.85, 0.07, z), new THREE.Vector3(x * 1.1, -0.06, z * 1.12)], 0.3, 0.06, 14));
  group.add(solid(mergeGeometries([trunk, ...roots].map((part) => part.toNonIndexed())), bark, [0, 0, 0], 0.036));
  const lip = solid(new THREE.TorusGeometry(0.2, 0.06, 8, 26), "#a5754f", [0.17, 1.9, 0.56], 0.03), hollow = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), new THREE.MeshBasicMaterial({ color: "#2b1a14" }));
  lip.scale.y = 1.35;
  hollow.scale.y = 1.35;
  hollow.position.set(0.17, 1.9, 0.57);
  group.add(hollow, lip);
  return group;
}

/** Where the crown is full: centre in the painting, depth, size, and the branch it belongs to. */
const CROWN: [number, number, number, number, string][] = [
  [330, 118, -0.3, 1.0, "ai"], [450, 96, -0.7, 1.15, "research"], [570, 112, -0.3, 1.0, "cloud"], [262, 205, -0.4, 0.92, "softdev"], [640, 205, -0.4, 0.92, "lead"], [186, 262, 0, 0.88, "softdev"], [716, 256, 0, 0.88, "lead"],
  [104, 342, 0, 0.8, "data"], [800, 338, 0, 0.8, "business"], [82, 424, 0.1, 0.62, "data"], [822, 418, 0.1, 0.62, "business"], [306, 300, -0.5, 0.62, "aitools"], [604, 298, -0.5, 0.62, "design"], [450, 196, -0.9, 0.95, "research"], [196, 362, -0.2, 0.66, "data"], [712, 356, -0.2, 0.66, "business"],
];

/** One sprig: a ring of small round leaves with an inked edge, tinted for each place it grows. */
const sprigTexture = () => painted(96, 96, (g) => {
  g.translate(48, 48);
  for (const [grow, fill] of [[4, "#24351f"], [0, "#ffffff"]] as const) for (let i = 0; i < 6; i++) { g.save(); g.rotate((i / 6) * Math.PI * 2 + 0.2); g.fillStyle = fill; g.beginPath(); g.ellipse(24, 0, 16.5 + grow, 13 + grow, 0, 0, 7); g.fill(); g.restore(); }
  g.strokeStyle = "#55702f"; g.lineWidth = 2.4;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.2; g.beginPath(); g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); g.lineTo(Math.cos(a) * 27, Math.sin(a) * 27); g.stroke(); }
  g.fillStyle = "#b9573f"; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill();
});

/** The crown: soft dark masses with about two thousand sprigs on them, in two draw calls. */
function makeCrown(order: string[], glow: { value: number[] }, wind: { value: number }) {
  const group = new THREE.Group(), spot = new THREE.Object3D(), colour = new THREE.Color(), out = new THREE.Vector3();
  const shade = underTheSky("#2f6a3c", toon()), masses = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 18), shade, CROWN.length);
  shade.color.set("#2f6a3c");
  const each = CROWN.map(([, , , r]) => Math.round(150 * r * r) + 20), total = each.reduce((a, b) => a + b, 0), which = new Float32Array(total);
  const leaf = underTheSky("#ffffff", new THREE.MeshBasicMaterial({ map: sprigTexture(), alphaTest: 0.5, side: THREE.DoubleSide }));
  leaf.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.uniforms.glow = glow;
    shader.vertexShader = `uniform float wind; uniform float glow[${order.length}]; attribute float branch;\n${shader.vertexShader
      .replace("#include <begin_vertex>", "vec4 root = instanceMatrix[3]; float a = sin(wind * 1.25 + root.x * 1.7 + root.y * 0.9) * 0.16 + sin(wind * 5.0 + root.x * 9.0) * (0.03 + on * 0.16); vec3 transformed = vec3(mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy, 0.0) * (1.0 + on * 0.1); transformed.x += sin(wind * 0.9 + root.x * 0.6) * 0.22;")
      .replace("#include <color_vertex>", "#include <color_vertex>\nfloat on = glow[int(branch + 0.5)]; vColor.rgb = mix(vColor.rgb, vColor.rgb * 1.08 + vec3(0.07, 0.05, 0.0), on);")}`;
  };
  const leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), leaf, total);
  let n = 0;
  CROWN.forEach(([px, py, z, r, id], k) => {
    const centre = fromPainting(px, py, z);
    spot.position.copy(centre);
    spot.rotation.set(0, 0, k);
    spot.scale.set(r * 0.93, r * 0.8, r * 0.8);
    spot.updateMatrix();
    masses.setMatrixAt(k, spot.matrix);
    for (let i = 0; i < each[k]; i++, n++) {
      // Only the side that can be seen, spread evenly.
      const depth = -0.25 + 1.2 * ((i + 0.5) / each[k]), flat = Math.sqrt(Math.max(1 - Math.min(depth, 1) ** 2, 0)), a = i * 2.39996 + k, near = 0.93 + hash(i, k, 3) * 0.24;
      out.set(Math.cos(a) * flat, Math.sin(a) * flat * 0.86, Math.min(depth, 1) * 0.85);
      spot.position.copy(centre).addScaledVector(out, r * near);
      spot.rotation.set(-out.y * 0.6 + (hash(i, k, 5) - 0.5) * 0.7, out.x * 0.7 + (hash(i, k, 6) - 0.5) * 0.7, hash(i, k, 7) * 6.3);
      spot.scale.setScalar(0.2 + hash(i, k, 8) * 0.17);
      spot.updateMatrix();
      leaves.setMatrixAt(n, spot.matrix);
      const light = out.y * 0.45 + out.z * 0.12 - out.x * 0.1 + (centre.y - 5.6) * 0.09 + hash(i, k, 9) * 0.55;
      leaves.setColorAt(n, colour.set(light > 0.72 ? "#dbe794" : light > 0.5 ? "#b5d46a" : light > 0.28 ? "#8dbb4c" : light > 0.05 ? "#66993d" : "#477f3a"));
      which[n] = order.indexOf(id);
    }
  });
  leaves.geometry.setAttribute("branch", new THREE.InstancedBufferAttribute(which, 1));
  // The wind moves them a little, so they are always drawn.
  leaves.frustumCulled = masses.frustumCulled = false;
  group.add(masses, leaves);
  return group;
}

const RED = "#d3302b", GOLD = "#f8bd3f";
function appleShape() {
  const body = new THREE.SphereGeometry(0.235, 28, 22), p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), out = Math.hypot(x, z) / 0.235, lobes = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 5) * (y < 0 ? 1.6 : 0.6);
    p.setXYZ(i, x * lobes * (y < 0 ? 1 + y * 0.55 : 1.04), y * 0.94 - Math.exp(-out * out * 16) * (y > 0 ? 0.075 : -0.045), z * lobes * (y < 0 ? 1 + y * 0.55 : 1.04));
  }
  body.computeVertexNormals();
  return body;
}

/** The skills tree. Same boughs, same places, but you can lean around it. */
export function createOak(): Model<OakInput> {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 0.9 / 0.86, 5, 60), order = Object.keys(BRANCHES);
  const glow = { value: order.map(() => 0) }, wind = { value: 0 }, map = barkTexture();
  const bark = (hex: string) => { const material = underTheSky(hex, toon(map)); material.color.set(hex); return material; };
  daylight(scene);
  const shade = patch("#13200c", 0.5, 1);
  shade.scale.set(6.4, 0.85, 1);
  shade.position.set(0, 0, -0.4);
  shade.renderOrder = -2;
  const { grass, wind: breeze } = makeGrass(170, (i) => { const x = Math.sin(i * 12.99) * 2.5; return [x, -0.12, 1.0 + ((i * 0.618) % 1) * 0.8, 0.42 + ((i * 13) % 10) / 26]; });
  breeze.value = 0;
  scene.add(shade, makeTrunk(bark("#8a5a3b")), makeCrown(order, glow, wind), grass);

  const skin = appleShape(), leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0).quadraticCurveTo(0.1, 0.12, 0.27, 0.05).quadraticCurveTo(0.16, -0.08, 0, 0);
  const stalk = mergeGeometries([coloured(cylinder(0.014, 0.02, 0.2, 6).translate(0, 0.25, 0), "#5a3822"), coloured(new THREE.ExtrudeGeometry(leafShape, { depth: 0.012, bevelEnabled: false }).translate(0.01, 0.23, 0), "#7fb04c")].map((part) => { part.deleteAttribute("uv"); return part; }));
  stalk.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(stalk.attributes.position.count * 2), 2));
  const shine = new THREE.SphereGeometry(0.05, 10, 8), white = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 });
  const branches = order.map((id, k) => {
    const points = BRANCHES[id], outer = id === "data" || id === "business";
    const wood = bark("#8f5f3f"), [tx, ty] = points[points.length - 1];
    const bough = solid(limb(points.map(([x, y], i) => fromPainting(x, i === points.length - 1 ? y - 20 : y, [0.1 + (k % 3) * 0.12, 0.3, 0.72, 1.06][i])), outer ? 0.34 : 0.27, 0.05), wood, [0, 0, 0], 0.033);
    const apple = new THREE.Group(), red = ink(RED).clone(), body = solid(skin, red, [0, -0.27, 0], 0.03), top = solid(stalk, byVertex(), [0, -0.27, 0], 0.02), gleam = new THREE.Mesh(shine, white);
    gleam.position.set(-0.095, -0.2, 0.2);
    gleam.scale.set(0.8, 1.25, 0.4);
    gleam.rotation.z = -0.5;
    apple.position.copy(fromPainting(tx, ty - 24, 1.3));
    apple.add(body, top, gleam);
    scene.add(bough, apple);
    return { id, wood, apple, body, top, red, on: 0, spin: k };
  });

  const halo = patch("#ffd25c", 0, 2.1), gold = new THREE.Color(), lamp = new THREE.Color("#ffb52e");
  const falling = new THREE.InstancedMesh(new THREE.ShapeGeometry(leafShape), underTheSky("#c5dd78", new THREE.MeshBasicMaterial({ color: "#c5dd78", side: THREE.DoubleSide })), 12), drop = new THREE.Object3D();
  const leaves = Array.from({ length: 12 }, () => ({ age: 9, life: 1, x: 0, y: -9, z: 0 }));
  falling.frustumCulled = false;
  const butterflies = makeButterflies([0, 4.6, 1.9], [3.4, 1.7, 0.3], 1.35), fireflies = makeFireflies(26, 4, 0.5, 7, 1.6, 0.26);
  scene.add(halo, falling, butterflies.group, fireflies.points);

  let plump = 1, first = true, x = 0, y = 0, last: string | null = null, next = 3;
  const shed = (count: number, from: THREE.Vector3) => leaves.filter(({ age, life }) => age >= life).slice(0, count).forEach((leaf, i) => Object.assign(leaf, { age: -i * 0.13, life: 2.6 + hash(i, clockSeed++, 1) * 1.6, x: from.x + (hash(i, clockSeed, 2) - 0.5) * 1.2, y: from.y - 0.1, z: 1.5 }));
  let clockSeed = 1;
  return {
    scene, camera,
    spots: Object.fromEntries(branches.map(({ id, apple }) => [id, apple.position])),
    /** Apples keep a size worth tapping when the tree is small. */
    fit(width) { plump = Math.min(Math.max(600 / width, 1), 1.6); },
    step(dt, clock, input) {
      const dark = input.time === "dusk" || input.time === "night";
      relight(input.time, first ? 1 : 1 - Math.exp(-3 * dt));
      first = false;
      wind.value = breeze.value = clock;
      gold.copy(ink(GOLD).color).lerp(lamp, 0.35);
      halo.material.opacity = 0;
      branches.forEach((branch, k) => {
        const on = branch.on = ease(branch.on, input.active === branch.id ? 1 : 0, 7, dt);
        glow.value[k] = on;
        branch.wood.emissive.copy(lamp).multiplyScalar(on * 0.42);
        branch.red.color.copy(ink(RED).color).lerp(gold, on);
        branch.red.emissive.copy(lamp).multiplyScalar(on * 0.3);
        branch.spin += dt < 1 ? dt * (0.12 + on * 1.7) : 0;
        branch.body.rotation.y = branch.top.rotation.y = branch.spin;
        branch.apple.rotation.z = Math.sin(clock * 1.15 + k * 1.3) * (0.06 + on * 0.05);
        branch.apple.scale.setScalar(plump * (1 + on * 0.34));
        if (on > 0.02 && on > halo.material.opacity) { halo.material.opacity = on * (0.55 + Math.sin(clock * 3) * 0.06); halo.position.copy(branch.apple.position).add(drop.position.set(0, -0.27, -0.25)); }
      });
      const active = branches.find(({ id }) => id === input.active);
      if (active && input.active !== last && dt < 1) shed(5, active.apple.position);
      last = input.active;
      if (clock > next) { next = clock + 4 + hash(clockSeed, 3, 3) * 5; shed(1, branches[clockSeed % branches.length].apple.position); }
      leaves.forEach((leaf, i) => {
        leaf.age += dt;
        const t = Math.min(Math.max(leaf.age / leaf.life, 0), 1);
        drop.position.set(leaf.x + Math.sin(leaf.age * 2.4 + i) * 0.35 + t * 0.7, leaf.y - (leaf.y + 0.1) * t, leaf.z);
        drop.rotation.set(leaf.age * 1.9, leaf.age * 1.3 + i, leaf.age * 2.2);
        drop.scale.setScalar(t > 0 && t < 1 ? Math.min(1, (1 - t) * 6) : 0);
        drop.updateMatrix();
        falling.setMatrixAt(i, drop.matrix);
      });
      falling.instanceMatrix.needsUpdate = true;
      butterflies.step(dt, clock, !dark, input.pointer && { x: input.pointer.x * 5.1, y: MIDDLE + input.pointer.y * 4.9 });
      fireflies.step(clock, dark);
      // It holds still while a branch is open, so the vine and scroll stay joined to the apple.
      const lean = input.active || dt > 1 ? 0 : 1;
      x = ease(x, lean * (input.pointer ? input.pointer.x * 2.6 : Math.sin(clock * 0.22) * 1.3), lean ? 1.6 : 6, dt);
      y = ease(y, lean * (input.pointer ? input.pointer.y * 1.1 : Math.sin(clock * 0.17) * 0.4), lean ? 1.6 : 6, dt);
      camera.position.set(x, MIDDLE + y, FAR);
      camera.lookAt(0, MIDDLE, 0);
    },
  };
}
