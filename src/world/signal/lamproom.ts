import type { WorldTime } from "../palette";

/** The space the lamp's light is drawn in: left, top, width and height round the lamp, in the tower's own drawing units. */
export const LAMPROOM = [-700, -230, 1400, 460] as const;
/** How strongly the lamp shines at each hour. It fades with the morning and is a small spark by day. */
export const SHINE: Record<WorldTime, number> = { dawn: 0.34, day: 0.1, dusk: 0.78, night: 1 };
/** Seconds that a lit signal lasts. */
export const FLARE = 7;
