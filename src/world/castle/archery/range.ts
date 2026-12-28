/**
 * The archery range, in drawing units: x runs from the archer to the target, y points down, and
 * GROUND is the grass. Nothing here touches the page, so every shot can be tested without a browser.
 */
export const GROUND = 452;
export const ARCHER = { x: 150, shoulder: 126 };
export const ARROW = 80;
const GRAVITY = 620, SLOWEST = 420, FASTEST = 900;
/** Fractions of a pull shorter than this put the arrow back. */
export const LEAST_PULL = 0.12;
export const ARROWS = 3;

/** Angle in degrees above level; power from 0 to 1. */
export interface Aim { angle: number; power: number }
export interface Point { x: number; y: number }
export const FIRST_AIM: Aim = { angle: 12, power: 0.4 };
export const ANGLES = [-8, 70] as const;
export const keep = ({ angle, power }: Aim): Aim => ({ angle: Math.min(ANGLES[1], Math.max(ANGLES[0], angle)), power: Math.min(1, Math.max(0, power)) });

/** The target is moved a little for each new round. */
const STANDS = [720, 620, 790];
export const targetFor = (round: number): Point => ({ x: STANDS[round % STANDS.length], y: GROUND - 142 });

/** From the middle outwards: how far each ring reaches, and what it is worth. */
export const RINGS = [
  { zone: "bullseye", reach: 15, points: 100 },
  { zone: "inner", reach: 42, points: 50 },
  { zone: "outer", reach: 74, points: 25 },
] as const;
export type Zone = (typeof RINGS)[number]["zone"] | "miss";
export type Ending = "target" | "hay" | "ground" | "away";
export const score = (offset: number): { zone: Zone; points: number } => RINGS.find(({ reach }) => Math.abs(offset) <= reach) ?? { zone: "miss", points: 0 };

/** Straw stacked behind the target. */
export const hayBehind = (target: Point) => ({ left: target.x + 34, right: target.x + 164, top: GROUND - 96 });

const radians = (degrees: number) => (degrees * Math.PI) / 180;
/** Where the bow is held, and where the string is, for an aim. */
export function hold({ angle, power }: Aim): { grip: Point; nock: Point } {
  const a = radians(angle), grip = { x: ARCHER.x + 14 + 54 * Math.cos(a), y: GROUND - ARCHER.shoulder - 54 * Math.sin(a) }, back = 14 + 48 * power;
  return { grip, nock: { x: grip.x - back * Math.cos(a), y: grip.y + back * Math.sin(a) } };
}

export interface Flight {
  /** Tip of the arrow, and the way it points in degrees clockwise, `t` seconds after release. */
  at: (t: number) => Point & { turn: number };
  seconds: number;
  end: Ending;
  zone: Zone;
  points: number;
}
/** Follows one arrow until it meets something. */
export function shoot(aim: Aim, target: Point): Flight {
  const a = radians(aim.angle), speed = SLOWEST + (FASTEST - SLOWEST) * aim.power, { nock } = hold(aim);
  const from = { x: nock.x + ARROW * Math.cos(a), y: nock.y - ARROW * Math.sin(a) }, vx = speed * Math.cos(a), vy = -speed * Math.sin(a);
  const at = (t: number) => ({ x: from.x + vx * t, y: from.y + vy * t + (GRAVITY * t * t) / 2, turn: (Math.atan2(vy + GRAVITY * t, vx) * 180) / Math.PI });
  const missed = (seconds: number, end: Ending): Flight => ({ at, seconds, end, zone: "miss", points: 0 });

  // Level with the target there is exactly one moment to check, so a fast arrow cannot slip through it.
  const meets = (target.x - from.x) / vx, offset = at(meets).y - target.y, falls = (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * (GROUND + 8 - from.y))) / GRAVITY;
  const ring = score(offset);
  if (meets < falls && ring.zone !== "miss") return { at, seconds: meets + 14 / Math.hypot(vx, vy + GRAVITY * meets), end: "target", zone: ring.zone, points: ring.points };

  const hay = hayBehind(target);
  for (let t = Math.max(0, (hay.left - from.x) / vx); t < Math.min(falls, (hay.right - from.x) / vx); t += 1 / 480) if (at(t).y >= hay.top) return missed(Math.min(falls, t + 16 / speed), "hay");
  return at(falls).x > 1300 ? missed((1300 - from.x) / vx, "away") : missed(falls, "ground");
}

/** The first part of the way, shown while aiming. The rest is up to the archer. */
export const hint = (aim: Aim, target: Point): Point[] => {
  const { at } = shoot(aim, target);
  return Array.from({ length: 7 }, (_, i) => at(0.045 + i * 0.05));
};

/** Pulling back like a real string: down and to the left sends the arrow up and to the right. */
export const PULL = 230;
export function aimFrom(start: Point, now: Point): Aim {
  const x = start.x - now.x, y = now.y - start.y, length = Math.hypot(x, y);
  // Pushing forwards is not a pull; it only lowers the bow.
  return keep({ angle: x <= 0 && y <= 0 ? 0 : (Math.atan2(y, Math.max(x, 0.001)) * 180) / Math.PI, power: x <= 0 && y <= 0 ? 0 : length / PULL });
}

const SAYINGS: Record<Zone, readonly string[]> = {
  bullseye: ["By the kingdom! A perfect shot!", "Right in the middle! The cat is applauding.", "Dead centre. I shall say I taught you."],
  inner: ["Well aimed, traveller!", "Oh, very tidy. A finger’s width off!"],
  outer: ["Well aimed, traveller! It counts!", "On the edge, but the target felt it."],
  miss: ["Even the finest archers miss sometimes!", "The target ducked. I saw it.", "A bold choice. The grass never saw it coming."],
};
const ABOUT: Partial<Record<Ending, string>> = { away: "Over the wall! Somebody’s laundry has a new hole.", hay: "Even the finest archers miss sometimes! The hay is hurt, though." };
/** `nth` counts shots, so that nobody repeats themselves straight away. */
export const remark = ({ zone, end }: Pick<Flight, "zone" | "end">, nth: number) => (zone === "miss" && nth > 0 && ABOUT[end]) || SAYINGS[zone][nth % SAYINGS[zone].length];
export const FAREWELL = "Your trial is complete. The workshop awaits!";
