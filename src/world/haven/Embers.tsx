"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Color, InstancedBufferAttribute, InstancedMesh, LinearSRGBColorSpace, MathUtils, Matrix4, NormalBlending, PlaneGeometry, ShaderMaterial, SphereGeometry } from "three";
import { whileVisible } from "../behaviour/ticker";
import { HEARTH } from "./hearth";

/**
 * The one 3D scene on the page: the campfire, over the painted stones and logs. Five tongues of flame drawn as
 * inked shapes, one inside another, with sparks and smoke above them. Six draws a frame, all of it moved on the
 * graphics card, so nothing is calculated here but the time.
 */
const paint = (hex: string) => new Color().setStyle(hex, LinearSRGBColorSpace);
/** Where each tongue stands, how wide and tall it is, and when it sways. */
const TONGUES = [[-30, -2, 15, 58, 0], [30, -1, 14, 52, 2.1], [-13, 4, 19, 88, 4.2], [15, 5, 18, 78, 1.2], [0, 9, 23, 108, 3]] as const;
const LAYERS = [["#5b2417", 1.12, 1.05, -3], ["#f2742b", 1, 1, 0], ["#ffb43d", 0.68, 0.72, 2], ["#fff0b0", 0.36, 0.42, 3]] as const;
const SPARKS = 24, PUFFS = 7;

const flame = (tint: string, wide: number, tall: number, sink: number) => new ShaderMaterial({
  uniforms: { time: { value: 0 }, heat: { value: 0.7 }, tint: { value: paint(tint) } }, depthTest: false, depthWrite: false, transparent: true,
  vertexShader: `attribute vec4 tongue; attribute float beat; uniform float time; uniform float heat;
    void main() {
      float h = clamp(position.y * .5 + .5, 0., 1.); vec2 around = normalize(position.xz + vec2(1e-5));
      float breath = 1. + .1 * sin(time * 5.3 + beat * 3.) + .06 * sin(time * 9.1 + beat);
      float r = pow(h, .42) * pow(1. - h, .82) * 1.86 * tongue.z * ${wide.toFixed(2)};
      float up = h * tongue.w * ${tall.toFixed(2)} * heat * breath + ${sink.toFixed(1)};
      float sway = (sin(h * 4.6 - time * 5.2 + beat) * 8. + sin(h * 8. - time * 8.4 + beat * 2.) * 3.4) * h * h;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(tongue.x + around.x * r + sway, up - tongue.y, 0., 1.);
    }`,
  fragmentShader: "uniform vec3 tint; void main() { gl_FragColor = vec4(tint, 1.); }",
});
const drifting = (body: string, colour: string) => new ShaderMaterial({
  uniforms: { time: { value: 0 }, heat: { value: 0.7 }, burst: { value: 9 } }, depthTest: false, depthWrite: false, transparent: true, blending: NormalBlending,
  vertexShader: `attribute float seed; uniform float time; uniform float heat; uniform float burst; varying vec2 vUv; varying float fade; void main() { vUv = uv - .5; float age, size; vec2 at; ${body} gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * size + at, 0., 1.); }`,
  fragmentShader: `varying vec2 vUv; varying float fade; void main() { float d = length(vUv) * 2.; if (d > 1.) discard; ${colour} }`,
});

const seeded = (count: number) => { const plane = new PlaneGeometry(1, 1); plane.setAttribute("seed", new InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => (i * 0.618034) % 1), 1)); return plane; };
function build() {
  const still = (mesh: InstancedMesh, order: number) => { const matrix = new Matrix4(); for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, matrix); mesh.frustumCulled = false; mesh.renderOrder = order; return mesh; };
  const flames = LAYERS.map(([tint, wide, tall, sink], i) => {
    const shape = new SphereGeometry(1, 20, 22);
    shape.setAttribute("tongue", new InstancedBufferAttribute(Float32Array.from(TONGUES.flatMap(([x, y, w, h]) => [x, y, w, h])), 4));
    shape.setAttribute("beat", new InstancedBufferAttribute(Float32Array.from(TONGUES.map((tongue) => tongue[4])), 1));
    return still(new InstancedMesh(shape, flame(tint, wide, tall, sink), TONGUES.length), i + 1);
  });
  const smoke = still(new InstancedMesh(seeded(PUFFS), drifting("age = fract(time * .085 + seed); size = mix(16., 74., age); at = vec2(sin(age * 5. + seed * 20.) * 13. + age * 34., 82. * heat + age * 170.); fade = smoothstep(0., .18, age) * (1. - age) * .26;", "gl_FragColor = vec4(.93, .9, .86, fade * smoothstep(1., .55, d));"), PUFFS), 0);
  const sparks = still(new InstancedMesh(seeded(SPARKS), drifting("age = fract(time * mix(.22, .46, fract(seed * 7.)) + seed); float lift = exp(-burst * 1.6); size = mix(7., 2., age) * (1. + lift); at = vec2((fract(seed * 13.) - .5) * mix(46., 120., age) * (1. + lift * .8) + sin(age * 9. + seed * 30.) * 8., 18. + age * (150. + lift * 60.) * (.5 + heat * .5)); fade = step(fract(seed * 5.), .35 + heat * .5 + lift) * (1. - age);", "gl_FragColor = vec4(mix(vec3(1., .45, .16), vec3(1., .92, .6), 1. - d), fade * smoothstep(1., .5, d));"), SPARKS), 6);
  const all = [smoke, ...flames, sparks];
  return { all, dispose: () => all.forEach((mesh) => { mesh.geometry.dispose(); (mesh.material as ShaderMaterial).dispose(); mesh.dispose(); }) };
}

interface Props { /** How high it burns, 0 to 1. */ heat: number; /** When it was last stirred, by performance.now(). */ stirred: RefObject<number>; onReady: () => void }

function Scene({ heat, stirred, onReady }: Props) {
  const [made] = useState(build), held = useRef(made), clock = useRef(0), frames = useRef(0), high = useRef(heat);
  const advance = useThree((state) => state.advance), canvas = useThree((state) => state.gl.domElement);
  useEffect(() => made.dispose, [made]);
  // The world's own scheduler draws the frames, so the fire rests with everyone else: off screen, paused, or in another tab.
  useEffect(() => whileVisible(canvas, (_, seconds) => advance(seconds)), [canvas, advance]);
  useFrame((_, passed) => {
    const dt = Math.min(passed, 0.05), since = stirred.current ? (performance.now() - stirred.current) / 1000 : 9;
    clock.current += dt;
    high.current = MathUtils.damp(high.current, heat + 0.3 * Math.exp(-since * 1.3), 5, dt);
    for (const { material } of held.current.all) {
      const { time, heat: hot, burst } = (material as ShaderMaterial).uniforms;
      time.value = clock.current;
      hot.value = high.current;
      if (burst) burst.value = since;
    }
    if (++frames.current === 2) onReady();
  });
  return <>{made.all.map((mesh, i) => <primitive key={i} object={mesh} />)}</>;
}

export default function Embers(scene: Props) {
  const [left, top, width, height] = HEARTH;
  return (
    <Canvas
      orthographic flat linear dpr={[1, 1.5]} frameloop="never" aria-hidden="true" gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} style={{ pointerEvents: "none" }}
      camera={{ left, right: left + width, top: -top, bottom: -(top + height), near: 1, far: 100, position: [0, 0, 50] }}
    >
      <Scene {...scene} />
    </Canvas>
  );
}
