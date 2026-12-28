import { guessing, percent, type Group, type Run } from "@/content/workshop";

const about = (rows: number) => (rows < 100 ? String(Math.round(rows)) : (Math.round(rows / 100) * 100).toLocaleString("en"));
/** What two recorded runs of the same test say about each other. Everything in it follows from the records. */
export function compare(group: Group, a: Run, b: Run): string[] {
  if (a.id === b.id) return ["Both stations hold the same run. Put a different one in."];
  const guess = guessing(group), gap = Math.abs(a.accuracy - b.accuracy), rows = Math.round(gap * group.tested), [good, bad] = a.accuracy >= b.accuracy ? ["A", "B"] : ["B", "A"], lines: string[] = [];
  if (!rows) lines.push(`They scored the same: ${percent(a.accuracy)}.`);
  else if (rows === 1) lines.push(`The gap is one ${group.thing.replace(/s$/, "")} out of ${group.tested.toLocaleString("en")}. That is too close to call.`);
  else lines.push(`${good} got about ${about(rows)} more ${group.thing} right than ${bad}, out of ${group.tested.toLocaleString("en")}.${gap < 0.002 ? " That is a very small gap." : ""}`);
  for (const [name, run] of [["A", a], ["B", b]] as const) if (run.accuracy < guess) lines.push(`${name} scored less than always answering “${group.guess}”.`);
  if (a.ms && b.ms) { const [slow, fast, name, other] = a.ms > b.ms ? [a.ms, b.ms, "A", "B"] : [b.ms, a.ms, "B", "A"], times = slow / fast; lines.push(times < 1.1 ? "They took about as long as each other to train." : `${name} took ${times.toFixed(1)} times as long to train as ${other}.`); }
  if (a.found && b.found) {
    const [x, y] = [a.found[0], b.found[0]], by = x.share > y.share ? "A" : "B";
    if (x.share !== y.share) lines.push(`${by} found more of the rare “${x.kind}” rows: ${Math.round(Math.max(x.share, y.share) * 100)}% against ${Math.round(Math.min(x.share, y.share) * 100)}%.${by !== good ? " So the better score hides the worse blind spot." : ""}`);
  }
  return lines;
}
