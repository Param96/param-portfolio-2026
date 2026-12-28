import type { Doing } from "./day";

/** The golden dog: dozes, wakes, plays with a ball, and is very pleased to be petted. */
export function createDog(part: (name: string, transform: string) => void) {
  let up = 0;
  let petted = 0;
  let roll = 0;
  return {
    pet() { petted = 4.5; },
    update(dt: number, clock: number, doing: Doing) {
      petted = Math.max(0, petted - dt);
      const playing = doing === "playing", stretching = doing === "waking";
      const goal = petted > 0 || playing || stretching || doing === "idle" || doing === "interacting" ? 1 : doing === "preparing_to_sleep" ? 0.4 : 0;
      // With no time to pass there is nobody watching, so be there already.
      up += (goal - up) * (dt ? 1 - Math.exp(-dt * 4) : 1);
      roll += ((playing ? 1 : 0) - roll) * (dt ? 1 - Math.exp(-dt * 2) : 1);
      const breath = Math.sin(clock * (up > 0.5 ? 2.6 : 1.4));
      const glance = Math.sin(clock * 0.7) * 5 * up;
      const pace = petted > 0 || playing ? 17 : 8;
      const bounce = roll * Math.abs(Math.sin(clock * 5)) * 5;
      const ball = 104 + Math.sin(clock * 2.1) * 16;
      part("body", `translate(${(stretching ? -4 * up : 0).toFixed(1)} 0) scale(${(1 + (stretching ? 0.06 * up : 0)).toFixed(3)} ${(1 + breath * 0.018 - (stretching ? 0.1 * up : 0)).toFixed(3)})`);
      part("head", `translate(${(52 - 8 * up + (stretching ? 12 * up : 0)).toFixed(1)} ${(-10 - 38 * up - breath * 0.9 - bounce).toFixed(1)}) rotate(${(7 - 9 * up + glance + roll * Math.sin(clock * 2.1) * 8).toFixed(1)})`);
      part("ear", `rotate(${(Math.sin(clock * 1.7) ** 12 * 12 + up * -4).toFixed(1)} -4 -40)`);
      part("tail", `rotate(${(up * Math.sin(clock * pace) * pace).toFixed(1)} -48 -20)`);
      part("awake", up > 0.35 && !stretching ? "scale(1)" : "scale(0)");
      part("asleep", up > 0.35 && !stretching ? "scale(0)" : "scale(1)");
      part("tongue", up > 0.8 ? `translate(0 ${(breath * 0.8).toFixed(1)})` : "scale(0)");
      part("ball", roll > 0.02 ? `translate(${ball.toFixed(1)} -9) scale(${roll.toFixed(2)}) rotate(${(ball * 6).toFixed(0)})` : "scale(0)");
    },
  };
}
