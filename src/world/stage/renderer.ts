import * as THREE from "three";

/**
 * One WebGL context for the whole page. Each scene is drawn here and copied onto its own
 * plain canvas, so several small scenes never mean several graphics contexts.
 */
let renderer: THREE.WebGLRenderer | null | undefined;
const size = { width: 0, height: 0 };
const listeners = new Set<() => void>();

function shared(): THREE.WebGLRenderer | null {
  if (renderer !== undefined) return renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    renderer.setScissorTest(true);
    renderer.domElement.addEventListener("webglcontextlost", () => { renderer = null; listeners.forEach((tell) => tell()); });
  } catch {
    renderer = null;
  }
  return renderer;
}

export const canDraw = () => shared() !== null;
/** Tells you if the graphics context goes away, so the painting can come back. */
export function whenLost(tell: () => void) { listeners.add(tell); return () => { listeners.delete(tell); }; }

/** Draws one frame of a scene onto `target`, which is `width` by `height` CSS pixels. */
export function paint(target: HTMLCanvasElement, scene: THREE.Scene, camera: THREE.Camera, width: number, height: number) {
  const gl = shared(), brush = target.getContext("2d");
  if (!gl || !brush) return;
  const ratio = Math.min(devicePixelRatio, matchMedia("(pointer: coarse)").matches ? 1.5 : 2);
  const w = Math.round(width * ratio), h = Math.round(height * ratio);
  if (w > size.width || h > size.height) { size.width = Math.max(w, size.width); size.height = Math.max(h, size.height); gl.setSize(size.width, size.height, false); }
  if (target.width !== w || target.height !== h) { target.width = w; target.height = h; } else brush.clearRect(0, 0, w, h);
  gl.setViewport(0, 0, w, h);
  gl.setScissor(0, 0, w, h);
  gl.render(scene, camera);
  brush.drawImage(gl.domElement, 0, size.height - h, w, h, 0, 0, w, h);
}
