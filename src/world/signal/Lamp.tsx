"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { AddEquation, Color, CustomBlending, CylinderGeometry, DoubleSide, Group, LinearSRGBColorSpace, MathUtils, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, ZeroFactor } from "three";
import { whileVisible } from "../behaviour/ticker";
import { FLARE, LAMPROOM } from "./lamproom";
import { useOutpost } from "./finds";

/**
 * The one 3D scene on the page: the lantern turning in the painted lamp room, and its two beams going round with it,
 * towards the visitor and away. Six draws a frame.
 */
const paint = (hex: string) => new Color().setStyle(hex, LinearSRGBColorSpace);
const LONG = 620, FOV = 30;
const [left, top, width, height] = LAMPROOM;
const DISTANCE = height / 2 / Math.tan(((FOV / 2) * Math.PI) / 180);
/** Adds light and leaves the canvas see-through, so it is the painting behind it that gets brighter. */
const light = { transparent: true, depthWrite: false, depthTest: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor } as const;

const metal = (tint: string) => new ShaderMaterial({
  uniforms: { tint: { value: paint(tint) } },
  vertexShader: "varying vec3 vN; void main() { vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "uniform vec3 tint; varying vec3 vN; void main() { float k = smoothstep(-.4, .8, dot(normalize(vN), vec3(-.5, .5, .7))); gl_FragColor = vec4(tint * mix(.5, 1.18, k), 1.); }",
});
/** Eight panes: two clear lenses, and coloured glass and brass between them, so its turning can be seen. */
const glass = () => new ShaderMaterial({
  uniforms: { shine: { value: 0 } },
  vertexShader: "varying vec2 vUv; varying vec3 vN; void main() { vUv = uv; vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `uniform float shine; varying vec2 vUv; varying vec3 vN;
    void main() {
      float pane = vUv.x * 8.; float edge = min(fract(pane), 1. - fract(pane)); float lens = step(.5, mod(floor(pane), 4.)) < .5 ? 1. : 0.;
      float ring = lens * smoothstep(.12, 0., abs(fract(length(vec2((fract(pane) - .5) * .9, (vUv.y - .5) * 1.6)) * 5.) - .5));
      vec3 cold = mix(vec3(.62, .74, .76), vec3(.86, .93, .92), lens), warm = mix(vec3(1., .62, .2), vec3(1., .95, .72), lens);
      vec3 col = mix(cold, warm, clamp(shine * 1.4, 0., 1.)) * mix(.72, 1.1, max(0., vN.z)); col = mix(col, col * .7, ring); col = mix(vec3(.2, .13, .1), col, smoothstep(.02, .07, edge));
      gl_FragColor = vec4(col, 1.);
    }`,
});
const beam = () => new ShaderMaterial({
  uniforms: { shine: { value: 0 } }, ...light, side: DoubleSide,
  vertexShader: `varying float along; varying float facing; void main() { along = clamp(position.x / ${LONG}., 0., 1.); vec3 n = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal); vec4 at = modelViewMatrix * vec4(position, 1.); facing = abs(dot(n, normalize(at.xyz))); gl_Position = projectionMatrix * at; }`,
  fragmentShader: "uniform float shine; varying float along; varying float facing; void main() { float body = pow(facing, 1.7) * pow(1. - along, 1.7); gl_FragColor = vec4(vec3(1., .86, .56) * body * shine, 1.); }",
});
const halo = () => new ShaderMaterial({
  uniforms: { shine: { value: 0 } }, ...light,
  vertexShader: "varying vec2 at; void main() { at = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: "uniform float shine; varying vec2 at; void main() { float d = max(0., 1. - length(at) * 2.); float star = max(0., 1. - abs(at.y) * 26.) * d + max(0., 1. - abs(at.x) * 40.) * d * .5; gl_FragColor = vec4(vec3(1., .84, .5) * (d * d * .62 + star * star * .7) * shine, 1.); }",
});

function build() {
  const turning = new Group(), all: Mesh<CylinderGeometry | PlaneGeometry, ShaderMaterial>[] = [];
  const add = (geometry: CylinderGeometry | PlaneGeometry, material: ShaderMaterial, order: number) => { const mesh = new Mesh(geometry, material); mesh.renderOrder = order; mesh.frustumCulled = false; all.push(mesh); return mesh; };
  const lens = add(new CylinderGeometry(17, 17, 46, 8, 1, true), glass(), 1), brass = metal("#c08a34");
  const cap = add(new CylinderGeometry(6, 20, 13, 8), brass, 2), foot = add(new CylinderGeometry(20, 23, 9, 8), brass, 2);
  cap.position.y = 29; foot.position.y = -27;
  // A cone lying along x, its narrow end in the lamp.
  const cone = new CylinderGeometry(70, 5, LONG, 28, 1, true).rotateZ(-Math.PI / 2).translate(LONG / 2, 0, 0), ray = beam();
  const near = add(cone, ray, 3), far = add(cone, ray, 3);
  far.rotation.y = Math.PI;
  turning.add(lens, cap, foot, near, far);
  const glare = add(new PlaneGeometry(330, 330), halo(), 4);
  glare.position.z = 24;
  return { turning, lens, ray, glare, dispose: () => all.forEach((mesh) => { mesh.geometry.dispose(); mesh.material.dispose(); }) };
}

interface Props { /** 0 to 1. */ shine: number; onReady: () => void }

function Scene({ shine, onReady }: Props) {
  const [made] = useState(build), held = useRef(made), frames = useRef(0), bright = useRef(shine);
  const advance = useThree((state) => state.advance), canvas = useThree((state) => state.gl.domElement);
  useEffect(() => made.dispose, [made]);
  // The world's own scheduler draws the frames, so the lamp rests with everyone else: off screen, paused, or in another tab.
  useEffect(() => whileVisible(canvas, (_, seconds) => advance(seconds)), [canvas, advance]);
  useFrame((_, passed) => {
    const dt = Math.min(passed, 0.05), { flared } = useOutpost.getState(), since = flared ? (performance.now() - flared) / 1000 : FLARE;
    const flare = since < FLARE ? Math.min(1, since * 3) * (1 - since / FLARE) : 0, { turning, lens, ray, glare } = held.current;
    bright.current = MathUtils.damp(bright.current, shine, 2, dt);
    turning.rotation.y += dt * (0.42 + flare * 2.4);
    // Brightest when a beam comes round to face the visitor.
    const facing = Math.abs(Math.sin(turning.rotation.y)) ** 14, level = Math.min(1.25, bright.current + flare * 0.9);
    lens.material.uniforms.shine.value = level;
    ray.uniforms.shine.value = Math.max(0, level - 0.08) * 0.62;
    glare.material.uniforms.shine.value = level * (0.5 + facing * 0.7);
    if (++frames.current === 2) onReady();
  });
  return <><primitive object={made.turning} /><primitive object={made.glare} /></>;
}

export default function Lamp(scene: Props) {
  return (
    <Canvas
      flat linear dpr={[1, 1.25]} frameloop="never" aria-hidden="true" gl={{ alpha: true, antialias: true, powerPreference: "low-power" }} style={{ pointerEvents: "none" }}
      camera={{ fov: FOV, near: 10, far: 2400, position: [left + width / 2, -(top + height / 2), DISTANCE] }}
    >
      <Scene {...scene} />
    </Canvas>
  );
}
