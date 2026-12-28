import type { TimeOfDayTheme } from "./store";

/** When each part of the world's day begins, in the visitor's own hours. Everything that follows the time of day reads it from here. */
export const BEGINS = [["dawn", 6], ["day", 12], ["dusk", 18], ["night", 20]] as const satisfies readonly (readonly [TimeOfDayTheme, number])[];

/** The part of the day at an hour from 0 to 23. Before the first begins, it is still last night. */
export const themeAt = (hour: number): TimeOfDayTheme => BEGINS.findLast(([, from]) => hour >= from)?.[0] ?? "night";

/** The same rule as a script small enough to run before the first paint, so no page flashes the wrong light. */
export const HOUR_SCRIPT = `(function(h,t){${JSON.stringify(BEGINS)}.forEach(function(b){if(h>=b[1])t=b[0]});document.documentElement.dataset.theme=t})(new Date().getHours(),"night")`;
