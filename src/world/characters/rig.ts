/**
 * A small jointed puppet. A pose says where hips, hands and feet are; `solve`
 * works out elbows, knees, cloth and face from it. Origin is the ground point
 * under the hips, y points down, characters face right.
 */
export interface Pose {
  hipX: number; hipY: number; lean: number;
  tilt: number; turn: number; lookX: number; lookY: number;
  lid: number; brow: number; smile: number; open: number;
  handAx: number; handAy: number; handBx: number; handBy: number;
  footAx: number; footAy: number; footAr: number;
  footBx: number; footBy: number; footBr: number;
  propX: number; propY: number; propR: number; page: number;
  /** Angle of whatever the near hand is holding. */
  toolR: number;
}

export const STAND: Pose = {
  hipX: 0, hipY: 77, lean: 0,
  tilt: 0, turn: 0.35, lookX: 0, lookY: 0,
  lid: 0, brow: 0, smile: 0.6, open: 0,
  handAx: -14, handAy: -72, handBx: 21, handBy: -73,
  footAx: -9, footAy: 0, footAr: 0,
  footBx: 11, footBy: -2, footBr: 0,
  propX: 0, propY: 0, propR: 0, page: 0, toolR: 0,
};

export type Attributes = Record<string, Record<string, string>>;

const THIGH = 35;
const SHIN = 34;
const ARM = 29;
const TORSO = 60;

type Point = [number, number];

/** Where the joint sits for a two-part limb reaching from a to b. */
function joint(a: Point, b: Point, upper: number, lower: number, bend: 1 | -1): [Point, Point] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const full = Math.hypot(dx, dy) || 0.001;
  const reach = Math.min(full, upper + lower - 0.5);
  const end: Point = [a[0] + (dx / full) * reach, a[1] + (dy / full) * reach];
  const cos = Math.max(-1, Math.min(1, (upper * upper + reach * reach - lower * lower) / (2 * upper * reach)));
  const angle = Math.atan2(dy, dx) - bend * Math.acos(cos);
  return [[a[0] + Math.cos(angle) * upper, a[1] + Math.sin(angle) * upper], end];
}

const f = (n: number) => n.toFixed(1);
const move = (p: Point, r = 0) => `translate(${f(p[0])} ${f(p[1])}) rotate(${f(r)})`;

function limb(a: Point, j: Point, b: Point): string {
  // Rounded joint: straight runs with a soft bend through the elbow or knee.
  const near = (p: Point, k: number): Point => [j[0] + (p[0] - j[0]) * k, j[1] + (p[1] - j[1]) * k];
  const p = near(a, 0.32);
  const q = near(b, 0.32);
  return `M${f(a[0])} ${f(a[1])}L${f(p[0])} ${f(p[1])}Q${f(j[0])} ${f(j[1])} ${f(q[0])} ${f(q[1])}L${f(b[0])} ${f(b[1])}`;
}

export function solve(p: Pose, time: number, wind = 1): Attributes {
  const breath = Math.sin(time * 1.9);
  const hip: Point = [p.hipX, -p.hipY];
  const lean = (p.lean * Math.PI) / 180;
  const onTorso = (x: number, y: number): Point => [
    hip[0] + x * Math.cos(lean) - y * Math.sin(lean),
    hip[1] + x * Math.sin(lean) + y * Math.cos(lean),
  ];
  const neck = onTorso(1, -TORSO - breath * 0.7);
  const shoulderA = onTorso(-10, -49 - breath * 0.6);
  const shoulderB = onTorso(14, -49 - breath * 0.6);

  const [elbowA, handA] = joint(shoulderA, [p.handAx, p.handAy], ARM, ARM, -1);
  const [elbowB, handB] = joint(shoulderB, [p.handBx, p.handBy], ARM, ARM, -1);
  const hipA = onTorso(-7, 0);
  const hipB = onTorso(8, 0);
  const [kneeA, ankleA] = joint(hipA, [p.footAx, p.footAy - 11], THIGH, SHIN, 1);
  const [kneeB, ankleB] = joint(hipB, [p.footBx, p.footBy - 11], THIGH, SHIN, 1);

  const sway = (k: number) => Math.sin(time * 2.3 - k * 0.9) * 3.4 * wind * k * 0.42;
  const tail = (x: number, y: number, length: number, spread: number) => {
    const points = [0, 1, 2, 3].map((k) => `${f(x - k * spread + sway(k) * 0.5)} ${f(y + (k * length) / 3 + sway(k))}`);
    return `M${points[0]}C${points[1]} ${points[2]} ${points[3]}`;
  };

  const face = p.turn * 13;
  const smile = p.smile * 5;
  const half = 8.5;
  const mouth =
    p.open > 0.08
      ? `M${-half} -13Q0 ${f(-13 + smile * 0.5)} ${half} -13Q${f(half * 0.8)} ${f(-13 + 11 * p.open + smile)} 0 ${f(-13 + 12 * p.open + smile)}Q${f(-half * 0.8)} ${f(-13 + 11 * p.open + smile)} ${-half} -13Z`
      : `M${-half} -13Q0 ${f(-13 + smile)} ${half} -13`;
  const open = Math.max(0.06, 1 - p.lid);

  return {
    armA: { d: limb(shoulderA, elbowA, handA) }, armB: { d: limb(shoulderB, elbowB, handB) },
    handA: { transform: move(handA, p.toolR) }, handB: { transform: move(handB) },
    legA: { d: limb(hipA, kneeA, ankleA) }, legB: { d: limb(hipB, kneeB, ankleB) },
    shoeA: { transform: move(ankleA, p.footAr) }, shoeB: { transform: move(ankleB, p.footBr) },
    torso: { transform: move(hip, p.lean) },
    chest: { transform: `scale(1 ${(1 + breath * 0.012).toFixed(3)})` },
    tailA: { d: tail(-9, -53, 40, 6) }, tailB: { d: tail(-14, -53, 27, 10) },
    head: { transform: move(neck, p.tilt + breath * 0.5) },
    hairBack: { transform: `translate(${f(-face * 0.22)} 0)` },
    hairFront: { transform: `translate(${f(face * 0.3)} 0)` },
    face: { transform: `translate(${f(face)} ${f(p.lookY * 1.8)})` },
    eyes: { transform: `translate(${f(p.lookX * 2.6)} ${f(-29 + p.lookY * 1.6)}) scale(1 ${open.toFixed(2)})` },
    browA: { transform: `translate(-15 ${f(-42 - p.brow * 4)}) rotate(${f(-p.brow * 5)})` },
    browB: { transform: `translate(15 ${f(-42 - p.brow * 4)}) rotate(${f(p.brow * 5)})` },
    mouth: { d: mouth },
    prop: { transform: move([p.propX, p.propY], p.propR) },
    page: { transform: `scale(${(1 - p.page * 2).toFixed(2)} 1)`, opacity: p.page > 0.02 && p.page < 0.98 ? "1" : "0" },
  };
}

/** Move every joint towards the target; frame-rate independent. */
export function follow(current: Pose, target: Pose, dt: number, rate: number): void {
  const k = 1 - Math.exp(-dt * rate);
  for (const key of Object.keys(current) as (keyof Pose)[]) current[key] += (target[key] - current[key]) * k;
}
