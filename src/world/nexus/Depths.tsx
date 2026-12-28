"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Color, CustomBlending, CylinderGeometry, DoubleSide, InstancedBufferAttribute, InstancedMesh, LinearSRGBColorSpace, MathUtils, Matrix4, OneFactor, PlaneGeometry, Quaternion, ShaderMaterial, SphereGeometry, Vector3, ZeroFactor, type Group } from "three";
import { whileVisible } from "../behaviour/ticker";
import { FLOAT, FRAME, ORDER, hue, LINKS, NODES, PITCH, WATER } from "./network";
import type { Drop } from "./useWater";

/**
 * The one 3D scene on the page: the network, its light, and the water moving under it, over the painted pool.
 * Six draws a frame. The camera is flat (orthographic) and looks down exactly as steeply as the painting does.
 */
const DROPS = 6, THOUGHTS = 26, FAR = 1500;
const [SIN, COS] = [Math.sin(PITCH), Math.cos(PITCH)];
/** The shaders write colours straight to the screen, so they are kept exactly as they are written here. */
const paint = (hex: string) => new Color().setStyle(hex, LinearSRGBColorSpace);
const INK = paint("#0e2a33");

const orb = () => new ShaderMaterial({
  uniforms: { ink: { value: INK } },
  vertexShader: "attribute vec3 tint; varying vec3 vTint; varying vec3 vN; void main() { vTint = tint; vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
  // Drawn like everything else here: an inked rim, a flat colour with one soft shade, and a spot of light.
  fragmentShader: "uniform vec3 ink; varying vec3 vTint; varying vec3 vN; void main() { vec3 n = normalize(vN); vec3 col = mix(vTint * .74, mix(vTint, vec3(1.), .25), smoothstep(-.3, .7, dot(n, vec3(-.45, .62, .64)))); col = mix(col, vec3(1.), smoothstep(.93, .96, dot(n, normalize(vec3(-.42, .5, .76))))); gl_FragColor = vec4(mix(ink, col, smoothstep(.4, .5, n.z)), 1.); }",
});
const halo = () => new ShaderMaterial({
  uniforms: { glow: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false,
  // Adds light and leaves the canvas see-through: the painting behind it is what gets brighter.
  blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
  vertexShader: "attribute vec3 tint; varying vec3 vTint; varying vec2 vUv; void main() { vTint = tint; vUv = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform float glow; varying vec3 vTint; varying vec2 vUv; void main() { float d = max(0., 1. - length(vUv) * 2.); gl_FragColor = vec4(vTint * d * d * glow, 1.); }",
});
const lake = () => new ShaderMaterial({
  uniforms: { time: { value: 0 }, glow: { value: 1 }, drops: { value: Array.from({ length: DROPS }, () => new Vector3(0, 0, 99)) } },
  transparent: true, depthWrite: false, side: DoubleSide,
  vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform float time; uniform float glow; uniform vec3 drops[${DROPS}]; varying vec2 at;
    void main() {
      float out_ = length(at) / ${WATER[0]}.; float wave = 0.;
      for (int i = 0; i < ${DROPS}; i++) { float age = drops[i].z, d = distance(at, drops[i].xy); wave += sin(d * .15 - age * 11.) * exp(-age * 1.5) * exp(-pow((d - age * 88.) / 34., 2.)); }
      vec2 p = at * .021; float light = sin(p.x * 1.7 + time * .5 + sin(p.y * 1.3 + time * .4)) + sin(p.y * 2.1 - time * .43 + sin(p.x * 1.9 - time * .3)); light = pow(max(0., 1. - abs(light) * 1.5), 3.);
      float bright = light * (.12 + .16 * glow) + max(0., wave) * .85; float dark = max(0., -wave) * .3; float edge = smoothstep(1., .9, out_);
      vec3 col = mix(vec3(.02, .2, .27), mix(vec3(.55, 1., .93), vec3(1.), max(0., wave)), bright / max(.001, bright + dark));
      gl_FragColor = vec4(col, clamp(bright + dark, 0., .9) * edge);
    }`,
});

const tinted = <T extends PlaneGeometry | SphereGeometry>(geometry: T, tints: string[]) => {
  geometry.setAttribute("tint", new InstancedBufferAttribute(new Float32Array(tints.flatMap((tint) => paint(tint).toArray())), 3));
  return geometry;
};
const point = ([x, y, z]: (typeof NODES)[number]) => new Vector3(x, -y / COS, z);

/** Everything is made once and moved by hand, so React never renders during the animation. */
function build() {
  const at = NODES.map(point), up = new Vector3(0, 1, 0), matrix = new Matrix4(), turn = new Quaternion(), size = new Vector3();
  const balls = new InstancedMesh(tinted(new SphereGeometry(1, 28, 18), NODES.map((_, i) => hue(i))), orb(), NODES.length);
  at.forEach((spot, i) => balls.setMatrixAt(i, matrix.makeScale(NODES[i][3], NODES[i][3], NODES[i][3]).setPosition(spot)));
  const rod = (wide: number, tint: string, order: number) => {
    const rods = new InstancedMesh(tinted(new CylinderGeometry(wide, wide, 1, 6, 1, true) as unknown as SphereGeometry, LINKS.map(() => tint)), new ShaderMaterial({ uniforms: { tint: { value: paint(tint) } }, vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }", fragmentShader: "uniform vec3 tint; void main() { gl_FragColor = vec4(tint, 1.); }", depthWrite: order > 0 }), LINKS.length);
    LINKS.forEach(([a, b], i) => {
      const along = at[b].clone().sub(at[a]), long = along.length();
      rods.setMatrixAt(i, matrix.compose(at[a].clone().add(at[b]).multiplyScalar(0.5), turn.setFromUnitVectors(up, along.divideScalar(long)), size.set(1, long, 1)));
    });
    rods.renderOrder = order;
    return rods;
  };
  const inked = rod(3, "#0e2a33", 0), lines = rod(1.5, "#a8efe6", 1);
  balls.renderOrder = 2;
  const thoughts = new InstancedMesh(tinted(new SphereGeometry(1, 10, 8), Array.from({ length: THOUGHTS }, (_, i) => ["#ffffff", "#fff3c4", "#e6dcff"][i % 3])), orb(), THOUGHTS);
  thoughts.renderOrder = 2;
  const halos = new InstancedMesh(tinted(new PlaneGeometry(1, 1), NODES.map((_, i) => hue(i))), halo(), NODES.length);
  halos.renderOrder = 3;
  const water = lake();
  const all = [balls, inked, lines, thoughts, halos];
  all.forEach((mesh) => { mesh.frustumCulled = false; });
  return { at, balls, inked, lines, thoughts, halos, water, dispose: () => { all.forEach((mesh) => { mesh.geometry.dispose(); (mesh.material as ShaderMaterial).dispose(); mesh.dispose(); }); water.dispose(); } };
}

interface Props { tall: boolean; glow: number; chosen: number; drops: RefObject<Drop[]>; buttons: RefObject<(HTMLElement | null)[]>; onReady: () => void }

function Scene({ tall, glow, chosen, drops, buttons, onReady }: Props) {
  const [made] = useState(build), held = useRef(made);
  const group = useRef<Group>(null), clock = useRef(0), frames = useRef(0), matrix = useRef(new Matrix4()), spot = useRef(new Vector3()), reach = useRef(new Vector3()), facing = useRef(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -PITCH));
  const { lift, size } = FLOAT[tall ? "tall" : "wide"];
  const advance = useThree((state) => state.advance), canvas = useThree((state) => state.gl.domElement);
  useEffect(() => made.dispose, [made]);
  // The world's own scheduler draws the frames, so the pool rests with everyone else: off screen, paused, or in another tab.
  useEffect(() => whileVisible(canvas, (_, seconds) => advance(seconds)), [canvas, advance]);

  useFrame((_, passed) => {
    const net = group.current, world = held.current;
    if (!net) return;
    const dt = Math.min(passed, 0.05), t = (clock.current += dt), sway = Math.sin(t * 0.26) * 0.3;
    if (++frames.current === 2) onReady();
    net.rotation.y = sway;
    net.position.y = lift / COS + Math.sin(t * 0.9) * 4;
    net.updateMatrixWorld();

    for (let i = 0; i < THOUGHTS; i++) {
      const trip = t * 0.32 + i * 0.377, [a, b] = LINKS[(i * 7 + Math.floor(trip) * 5) % LINKS.length], u = trip % 1, r = Math.sin(u * Math.PI) * 4.4;
      spot.current.lerpVectors(world.at[i % 2 ? a : b], world.at[i % 2 ? b : a], u);
      world.thoughts.setMatrixAt(i, matrix.current.makeScale(r, r, r).setPosition(spot.current));
    }
    world.thoughts.instanceMatrix.needsUpdate = true;
    world.at.forEach((node, i) => {
      const beat = 0.8 + 0.2 * Math.sin(t * 1.1 + i * 1.7), wide = NODES[i][3] * (i === chosen ? 9 : 5.4) * beat * size;
      net.localToWorld(spot.current.copy(node));
      world.halos.setMatrixAt(i, matrix.current.compose(spot.current, facing.current, reach.current.set(wide, wide, 1)));
    });
    world.halos.instanceMatrix.needsUpdate = true;
    const light = (world.halos.material as ShaderMaterial).uniforms;
    light.glow.value = MathUtils.damp(light.glow.value, glow * 0.8, 2, dt);

    const { time, glow: shine, drops: rings } = world.water.uniforms;
    time.value = t;
    shine.value = MathUtils.damp(shine.value, glow, 2, dt);
    const now = performance.now();
    (rings.value as Vector3[]).forEach((ring, i) => { const drop = drops.current[drops.current.length - 1 - i]; if (drop) ring.set(drop.x, -drop.y / SIN, (now - drop.at) / 1000); else ring.z = 99; });

    // The buttons ride along with their lights. They sway slowly, so every other frame is plenty.
    if (frames.current % 2) ORDER.forEach((_, i) => {
      const [x, , z] = NODES[i], button = buttons.current[i];
      button?.style.setProperty("--ox", (x * Math.cos(sway) + z * Math.sin(sway) - x).toFixed(1));
      button?.style.setProperty("--oy", ((z * Math.cos(sway) - x * Math.sin(sway)) * SIN - Math.sin(t * 0.9) * 4 * COS / size).toFixed(1));
    });
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} renderOrder={-1}><circleGeometry args={[WATER[0], 64]} /><primitive object={made.water} attach="material" /></mesh>
      <group ref={group} scale={size}><primitive object={made.inked} /><primitive object={made.lines} /><primitive object={made.balls} /><primitive object={made.thoughts} /></group>
      <primitive object={made.halos} />
    </>
  );
}

export default function Depths(scene: Props) {
  const [left, top, width, height] = FRAME[scene.tall ? "tall" : "wide"];
  return (
    <Canvas
      key={scene.tall ? "tall" : "wide"} orthographic flat linear dpr={[1, 1.5]} frameloop="never" aria-hidden="true"
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} style={{ pointerEvents: "none" }}
      camera={{ left, right: left + width, top: -top, bottom: -(top + height), near: 1, far: FAR * 2, position: [0, SIN * FAR, COS * FAR], rotation: [-PITCH, 0, 0] }}
    >
      <Scene {...scene} />
    </Canvas>
  );
}
