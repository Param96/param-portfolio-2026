import * as THREE from "three";
import { mix, tone, type WorldTime } from "../palette";

/**
 * The storybook look in 3D: three flat steps of light, a painted grain and an ink outline.
 * No shadow maps and no post-processing, so a whole scene stays cheap enough for a phone.
 */
type Coloured = THREE.Material & { color: THREE.Color };
let shared: { ramp: THREE.DataTexture; grain: THREE.DataTexture } | null = null;
const lit: { hex: string; material: Coloured }[] = [];
const inks = new Map<string, THREE.MeshToonMaterial>();
const lines = new Map<number, THREE.MeshBasicMaterial>();
const outlines = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();

/** A repeatable random number for a point, so corners shared by two faces move together. */
export const hash = (x: number, y: number, z: number) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); };

function kit() {
  if (shared) return shared;
  const ramp = new THREE.DataTexture(new Uint8Array([120, 196, 255]), 3, 1, THREE.RedFormat);
  ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
  ramp.needsUpdate = true;
  const size = 64, pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = Math.floor(i / size);
    // Long strokes one way, fine speckle the other.
    const value = 226 + 20 * hash(Math.floor(x / 9), y, 1) + 9 * hash(x, y, 2);
    pixels.set([value, value, value, 255], i * 4);
  }
  const grain = new THREE.DataTexture(pixels, size, size);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.magFilter = THREE.LinearFilter;
  grain.needsUpdate = true;
  shared = { ramp, grain };
  return shared;
}

/** Any material that should take the light of the hour. */
export function underTheSky<T extends Coloured>(hex: string, material: T): T {
  lit.push({ hex, material });
  return material;
}

export const toon = (map: THREE.Texture | null = kit().grain) => new THREE.MeshToonMaterial({ gradientMap: kit().ramp, map });

/** One material per colour, shared by everything that uses it. */
export function ink(hex: string): THREE.MeshToonMaterial {
  let material = inks.get(hex);
  if (!material) { material = underTheSky(hex, toon()); material.color.set(hex); inks.set(hex, material); }
  return material;
}

/** Give every colour the light of this time of day, the same way the paintings get it. */
export function relight(time: WorldTime, amount: number) {
  const own = time === "night" ? 0.2 : 0;
  for (const { hex, material } of lit) material.color.lerp(new THREE.Color(mix(tone(hex, time), hex, own)), amount);
}

/** Nudge every corner a little, so nothing looks machined. */
export function handmade<T extends THREE.BufferGeometry>(geometry: T, amount = 0.03): T {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => Math.round(n * 1000) / 1000);
    p.setXYZ(i, x + (hash(x, y, z) - 0.5) * amount, y + (hash(y, z, x) - 0.5) * amount, z + (hash(z, x, y) - 0.5) * amount);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The same shape with its seams closed, so the ink line has no gaps at the corners. */
function outlineOf(geometry: THREE.BufferGeometry) {
  const known = outlines.get(geometry);
  if (known) return known;
  const source = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = source.attributes.position;
  const corners = new Map<string, number>(), points: number[] = [], index: number[] = [];
  for (let i = 0; i < p.count; i++) {
    const at = [p.getX(i), p.getY(i), p.getZ(i)];
    const key = at.map((n) => Math.round(n * 500)).join();
    if (!corners.has(key)) { corners.set(key, points.length / 3); points.push(...at); }
    index.push(corners.get(key)!);
  }
  const closed = new THREE.BufferGeometry();
  closed.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  closed.setIndex(index);
  closed.computeVertexNormals();
  outlines.set(geometry, closed);
  return closed;
}

function line(width: number) {
  let material = lines.get(width);
  if (!material) {
    material = new THREE.MeshBasicMaterial({ color: "#211a1c", side: THREE.BackSide });
    material.onBeforeCompile = (shader) => { shader.vertexShader = shader.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${width.toFixed(4)};`); };
    material.customProgramCacheKey = () => `line${width}`;
    lines.set(width, material);
  }
  return material;
}

type Spot = readonly [number, number, number];
/** A solid with an ink outline. A width of 0 leaves the outline off. */
export function solid(geometry: THREE.BufferGeometry, look: string | THREE.Material, at: Spot = [0, 0, 0], width = 0.017): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, typeof look === "string" ? ink(look) : look);
  mesh.position.set(...at);
  if (width) mesh.add(new THREE.Mesh(outlineOf(geometry), line(width)));
  return mesh;
}

/** A texture painted on a small canvas. */
export function painted(width: number, height: number, draw: (g: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

let soft: THREE.DataTexture | null = null;
/**
 * A white spot that fades to nothing. Worked out byte by byte rather than painted on a canvas:
 * private windows in Safari add noise to canvas pixels, which showed up as coloured specks.
 */
export function softSpot(): THREE.DataTexture {
  if (soft) return soft;
  const size = 64, bytes = new Uint8Array(size * size * 4).fill(255);
  for (let i = 0; i < size * size; i++) {
    const far = Math.hypot((i % size) - 31.5, Math.floor(i / size) - 31.5) / 32;
    const alpha = far < 0.35 ? 1 - (far / 0.35) * 0.467 : 0.533 * Math.max(0, 1 - (far - 0.35) / 0.65);
    bytes[i * 4 + 3] = Math.round(alpha * 255);
  }
  soft = new THREE.DataTexture(bytes, size, size);
  soft.colorSpace = THREE.SRGBColorSpace;
  soft.magFilter = soft.minFilter = THREE.LinearFilter;
  soft.needsUpdate = true;
  return soft;
}

/** A soft round patch of light or shade. */
export function patch(hex: string, opacity: number, size: number): THREE.Sprite {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSpot(), color: hex, opacity, transparent: true, depthWrite: false }));
  sprite.scale.setScalar(size);
  return sprite;
}
