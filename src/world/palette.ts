/**
 * One set of local colours, lit four ways. The scenery painter and the live
 * characters both use `tone`, so everything in a scene shares the same light.
 */
export type WorldTime = "dawn" | "day" | "dusk" | "night";
export const WORLD_TIMES: WorldTime[] = ["dawn", "day", "dusk", "night"];

interface Light {
  /** Ambient colour, multiplied over every local colour. */
  mul: [number, number, number];
  /** Shadow colour that lifts the darks, and how much of it. */
  lift: [number, number, number];
  amount: number;
  saturation: number;
}

export const LIGHT: Record<WorldTime, Light> = {
  dawn: { mul: [1.03, 0.94, 0.84], lift: [255, 214, 170], amount: 0.1, saturation: 0.95 },
  day: { mul: [1, 1, 0.97], lift: [255, 255, 235], amount: 0.02, saturation: 1.05 },
  dusk: { mul: [0.84, 0.74, 0.78], lift: [84, 50, 110], amount: 0.12, saturation: 1.18 },
  night: { mul: [0.46, 0.57, 0.76], lift: [22, 42, 92], amount: 0.16, saturation: 1 },
};

export function toRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function tone(hex: string, time: WorldTime): string {
  const light = LIGHT[time];
  const rgb = toRgb(hex);
  const grey = rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
  const out = rgb.map((channel, i) => {
    const saturated = grey + (channel - grey) * light.saturation;
    const lit = saturated * light.mul[i];
    const lifted = lit + (light.lift[i] - lit) * light.amount;
    return Math.max(0, Math.min(255, Math.round(lifted)));
  });
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export function mix(a: string, b: string, amount: number): string {
  const [from, to] = [toRgb(a), toRgb(b)];
  return `#${from.map((v, i) => Math.round(v + (to[i] - v) * amount).toString(16).padStart(2, "0")).join("")}`;
}
