import type { Painting } from "../journey/scenery";

export interface Room {
  name: string;
  painting: Painting;
  /** Laid thinly over the stone, so that each storey has its own light. */
  tint: string;
}

/** Which room of the castle each project is shown in. Decoration only: what a project does is written in content/projects.ts. */
export const ROOMS: Record<string, Room> = {
  synphi: { name: "The Examination Room", painting: "examination", tint: "#5fa8a4" },
  himdrishti: { name: "The Chart Room", painting: "chartroom", tint: "#5b8fc4" },
  "ai-verify-agent": { name: "The Records Room", painting: "records", tint: "#d9a441" },
  jarvis: { name: "The Tinkerer's Bench", painting: "tinkering", tint: "#c26a4a" },
  pactify: { name: "The Drawing Studio", painting: "easel", tint: "#9a78b8" },
  "drilex-oil": { name: "The Shopfront", painting: "shopfront", tint: "#6a9a58" },
};
/** A project with no room of its own yet still gets a good one. */
export const SPARE_ROOM: Room = { name: "The Studio", painting: "easel", tint: "#a89c8a" };
