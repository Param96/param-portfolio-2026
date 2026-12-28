/**
 * The nine boughs of the skill oak, trunk to tip, in the painting's 900 by 860 units.
 * scripts/world/places.js paints them and SkillTree lights them, so the two always match.
 * After changing a point: node scripts/world/bake.mjs oak
 */
export const BRANCHES: Record<string, [number, number][]> = {
  ai: [[438, 600], [408, 430], [366, 260], [330, 122]],
  softdev: [[430, 604], [350, 440], [262, 330], [185, 246]],
  data: [[420, 610], [310, 480], [190, 420], [86, 396]],
  aitools: [[432, 596], [392, 480], [348, 400], [318, 330]],
  cloud: [[462, 600], [492, 430], [532, 260], [570, 114]],
  lead: [[470, 604], [550, 440], [640, 330], [716, 240]],
  business: [[480, 610], [590, 480], [712, 416], [814, 390]],
  design: [[468, 596], [508, 480], [556, 396], [590, 322]],
  research: [[450, 600], [446, 460], [454, 330], [450, 214]],
};
