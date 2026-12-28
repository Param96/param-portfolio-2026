import * as THREE from "three";
import { patch, softSpot, solid, toon, underTheSky } from "./ink";

export const ease = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);
export const cylinder = (top: number, bottom: number, height: number, sides = 20) => new THREE.CylinderGeometry(top, bottom, height, sides, 3);

/** Daylight for a small scene: a warm sun over the visitor's right shoulder and plenty of sky. */
export function daylight(scene: THREE.Scene) {
  const sun = new THREE.DirectionalLight("#ffffff", 2.1);
  sun.position.set(3, 5, 4);
  scene.add(sun, new THREE.AmbientLight("#ffffff", 1.35));
}

/** Pushes a round shape in and out in soft folds: bark, or the lobes of a tree. */
export function folded<T extends THREE.BufferGeometry>(geometry: T, fold: (x: number, y: number, z: number) => number): T {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + fold(p.getX(i), p.getY(i), p.getZ(i)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  geometry.computeVertexNormals();
  return geometry;
}

function makeButterfly(hex: string) {
  const group = new THREE.Group(), shape = new THREE.Shape();
  shape.moveTo(0, 0).bezierCurveTo(0.05, 0.2, 0.26, 0.24, 0.24, 0.08).bezierCurveTo(0.23, 0.02, 0.15, 0, 0.12, -0.01).bezierCurveTo(0.2, -0.04, 0.17, -0.18, 0.08, -0.15).bezierCurveTo(0.03, -0.13, 0, -0.05, 0, 0);
  const wing = new THREE.ShapeGeometry(shape, 6), paint = new THREE.MeshBasicMaterial({ color: hex, side: THREE.DoubleSide }), edge = new THREE.MeshBasicMaterial({ color: "#211a1c", side: THREE.DoubleSide });
  const wings = [1, -1].map((side) => { const pivot = new THREE.Group(); const back = new THREE.Mesh(wing, edge); back.scale.setScalar(1.14); back.position.z = -0.004; pivot.add(new THREE.Mesh(wing, paint), back); pivot.scale.x = side; group.add(pivot); return pivot; });
  group.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.14, 3, 6), edge));
  return { group, wings, velocity: new THREE.Vector3() };
}

/** Three butterflies by day. They leave when a pointer comes close, then drift back. */
export function makeButterflies(centre: readonly [number, number, number], reach: readonly [number, number, number], size = 1) {
  const all = ["#f08a4b", "#7f9fe8", "#f6d35c"].map(makeButterfly), away = new THREE.Vector3(), group = new THREE.Group();
  all.forEach(({ group: body }, i) => { body.scale.setScalar(size); body.position.set(centre[0] + (i - 1) * reach[0] * 0.7, centre[1] + i * reach[1] * 0.3, centre[2]); group.add(body); });
  return {
    group,
    step(dt: number, clock: number, awake: boolean, pointer: { x: number; y: number } | null) {
      group.visible = awake;
      if (!awake) return;
      all.forEach(({ group: body, wings, velocity }, i) => {
        away.set(centre[0] + Math.sin(clock * 0.31 + i * 2.1) * reach[0], centre[1] + Math.sin(clock * 0.53 + i) * reach[1], centre[2] + Math.sin(clock * 0.4 + i * 3) * reach[2]).sub(body.position).multiplyScalar(0.9);
        if (pointer) {
          const dx = body.position.x - pointer.x, dy = body.position.y - pointer.y, near = Math.hypot(dx, dy), scare = 0.85 * size;
          if (near < scare) { away.x += (dx / (near + 0.1)) * 9 * size; away.y += ((dy / (near + 0.1)) * 7 + 1.5) * size; }
        }
        velocity.lerp(away, 1 - Math.exp(-2.4 * dt));
        body.position.addScaledVector(velocity, Math.min(dt, 0.05));
        body.rotation.set(-0.35, 0, (-velocity.x / size) * 0.35);
        const flap = 0.35 + Math.abs(Math.sin(clock * (9 + velocity.length() * 3) + i));
        wings[0].rotation.y = -flap;
        wings[1].rotation.y = flap;
      });
    },
  };
}

/** Lights that drift about after dark. */
export function makeFireflies(count: number, width: number, low: number, high: number, depth: number, size: number) {
  const at = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) at.set([Math.sin(i * 12.9 + 1) * width, low + Math.abs(Math.sin(i * 7.7)) * (high - low), Math.sin(i * 3.1) * depth], i * 3);
  const points = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(at, 3)), new THREE.PointsMaterial({ color: "#fff0a0", size, map: softSpot(), transparent: true, depthWrite: false }));
  return {
    points,
    step(clock: number, awake: boolean) {
      points.visible = awake;
      points.material.opacity = 0.65 + Math.sin(clock * 2.1) * 0.3;
      points.position.set(Math.sin(clock * 0.3) * 0.25, Math.sin(clock * 0.5) * 0.12, 0);
    },
  };
}

/** Every blade in one draw call; the wind is worked out on the graphics card. */
export function makeGrass(count: number, place: (i: number) => readonly [number, number, number, number]) {
  const wind = { value: 0 }, material = underTheSky("#5b8f3f", toon(null));
  material.color.set("#5b8f3f");
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader = `uniform float wind;\n${shader.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; float high = position.y * position.y * 4.0; vec4 root = instanceMatrix[3]; transformed.x += high * (0.10 * sin(wind * 1.6 + root.x * 1.4 + root.z) + 0.05);")}`;
  };
  const grass = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.5, 3, 4).translate(0, 0.25, 0), material, count), spot = new THREE.Object3D(), colour = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const [x, y, z, size] = place(i);
    spot.position.set(x, y, z);
    spot.rotation.set(((i * 7) % 10) / 34 - 0.15, i * 2.4, ((i * 3) % 10) / 30 - 0.16);
    spot.scale.setScalar(size);
    spot.updateMatrix();
    grass.setMatrixAt(i, spot.matrix);
    grass.setColorAt(i, colour.set(["#ffffff", "#d9f0b4", "#a9c98c"][i % 3]));
  }
  return { grass, wind };
}

export function makeLantern() {
  const group = new THREE.Group(), iron = "#3f3a3d";
  group.add(solid(cylinder(0.27, 0.31, 0.1), iron, [0, 0.05, 0]), solid(new THREE.ConeGeometry(0.36, 0.24, 14, 2), iron, [0, 0.8, 0]), solid(cylinder(0.26, 0.26, 0.05), iron, [0, 0.67, 0]), solid(new THREE.SphereGeometry(0.055, 10, 8), "#e8b850", [0, 0.95, 0]));
  const post = cylinder(0.022, 0.022, 0.58, 6);
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.78; group.add(solid(post, iron, [Math.cos(a) * 0.22, 0.37, Math.sin(a) * 0.22])); }
  const handle = solid(new THREE.TorusGeometry(0.2, 0.018, 6, 20, Math.PI), iron, [0, 0.93, 0]);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), new THREE.MeshBasicMaterial({ color: "#ffd76e" }));
  flame.position.y = 0.41;
  const glow = patch("#ffc45e", 0, 2.7), light = new THREE.PointLight("#ffb45c", 0, 6, 1.3);
  glow.position.y = light.position.y = 0.42;
  group.add(handle, solid(cylinder(0.075, 0.085, 0.2, 10), "#fbf1da", [0, 0.2, 0]), flame, glow, light);
  let lit = 0;
  return {
    group,
    step(dt: number, clock: number, on: boolean, dark: boolean) {
      lit = ease(lit, on ? 1 : 0, 7, dt);
      const flicker = 1 + Math.sin(clock * 11) * 0.05 + Math.sin(clock * 17.3) * 0.04;
      flame.scale.set(1, 1.7 * flicker, 1).multiplyScalar(Math.max(lit, 0.001));
      light.intensity = lit * (dark ? 9 : 2.2) * flicker;
      glow.material.opacity = lit * (dark ? 0.62 : 0.22) * flicker;
      handle.rotation.x = Math.sin(clock * 0.9) * 0.05;
    },
  };
}

/** A material that shows the colours written into the geometry, for shapes merged into one. */
let mixed: THREE.MeshToonMaterial | null = null;
export function byVertex() {
  if (!mixed) { mixed = underTheSky("#ffffff", toon()); mixed.vertexColors = true; }
  return mixed;
}
export function coloured<T extends THREE.BufferGeometry>(geometry: T, hex: string): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry, c = new THREE.Color(hex), n = flat.attributes.position.count, colours = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colours.set([c.r, c.g, c.b], i * 3);
  return flat.setAttribute("color", new THREE.BufferAttribute(colours, 3));
}

