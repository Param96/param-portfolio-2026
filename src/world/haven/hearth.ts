/** The box the campfire is drawn in: left, top, width and height around the middle of the painted logs. */
export const HEARTH = [-130, -270, 260, 300] as const;
/** How high it burns at each hour. After dark it is the light of the clearing. */
export const HEAT = { dawn: 0.62, day: 0.5, dusk: 0.86, night: 1 } as const;
