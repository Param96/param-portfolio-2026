"use client";

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { dayOf, type Year } from "@/lib/github/archive";
import { written } from "./stacks";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const weekday = (date: string) => new Date(date).getUTCDay();
const told = (count: number, date: string) => `${count === 0 ? "No contributions" : `${count} contribution${count === 1 ? "" : "s"}`} on ${new Date(date).toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })} ${written(date)}`;

/** One stone for every day of the year, lit by what GitHub's public calendar says was done on it. */
export default function ContributionWall({ years, asOf }: { years: Year[]; asOf: string }) {
  const [year, setYear] = useState(years[0].year);
  const { counts, levels } = years.find((one) => one.year === year) ?? years[0];
  const [day, setDay] = useState(counts.length - 1);
  const wall = useRef<HTMLDivElement>(null);
  const offset = weekday(dayOf(year, 0));
  const dates = counts.map((_, index) => dayOf(year, index));
  const months = MONTHS.map((name, month) => {
    const first = dates.findIndex((date) => Number(date.slice(5, 7)) === month + 1);
    return { name, first, total: counts.filter((_, index) => Number(dates[index].slice(5, 7)) === month + 1).reduce((sum, n) => sum + n, 0) };
  }).filter(({ first }) => first >= 0);
  const total = counts.reduce((sum, n) => sum + n, 0);
  const busiest = counts.indexOf(Math.max(...counts));

  // On a narrow screen the wall is wider than the window, so it opens at the newest stones.
  useEffect(() => { if (wall.current) wall.current.scrollLeft = wall.current.scrollWidth; }, [year]);

  const choose = (next: Year) => { setYear(next.year); setDay(next.counts.length - 1); };
  const stoneAt = (event: PointerEvent | FocusEvent) => (event.target as HTMLElement).dataset?.day;
  const look = (event: PointerEvent | FocusEvent) => { const index = stoneAt(event); if (index) setDay(Number(index)); };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7, Home: -counts.length, End: counts.length }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = Math.min(counts.length - 1, Math.max(0, day + step));
    wall.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus();
  };

  return (
    <div className="a-wall">
      <div className="a-wall-top">
        <h3 id="wall-heading">The Contribution Wall</h3>
        <div role="group" aria-label="Year" className="a-years">
          {years.map((one) => <button key={one.year} type="button" aria-pressed={one.year === year} onClick={() => choose(one)}>{one.year}</button>)}
        </div>
      </div>
      <p className="a-wall-sum"><strong>{total.toLocaleString("en-GB")}</strong> contribution{total === 1 ? "" : "s"} in {year}{year === years[0].year ? " so far" : ""}, on {counts.filter(Boolean).length} day{counts.filter(Boolean).length === 1 ? "" : "s"}. {total > 0 && <>The most in one day was {counts[busiest]}, on {written(dates[busiest])}.</>}</p>

      <div className="a-stones-frame">
        <div className="a-weekdays" aria-hidden="true"><span>Mon</span><span>Wed</span><span>Fri</span></div>
        <div ref={wall} className="a-stones" role="group" aria-label={`Every day of ${year}. Use the arrow keys to move between days.`} onKeyDown={onKeyDown} onPointerOver={look} onFocus={look} onClick={(event) => { const index = (event.target as HTMLElement).dataset?.day; if (index) setDay(Number(index)); }}>
          {months.map(({ name, first }) => <span key={name} className="a-month" style={{ gridColumn: Math.floor((first + offset + (weekday(dates[first]) ? 6 : 0)) / 7) + 1 }} aria-hidden="true">{name}</span>)}
          {counts.map((count, index) => (
            <button key={dates[index]} type="button" data-day={index} data-level={levels[index]} data-chosen={index === day || undefined} tabIndex={index === day ? 0 : -1} aria-label={told(count, dates[index])} style={{ gridColumn: Math.floor((index + offset) / 7) + 1, gridRow: ((index + offset) % 7) + 2 }} />
          ))}
        </div>
      </div>
      <div className="a-wall-foot">
        <p className="a-reading">{told(counts[day] ?? 0, dates[day] ?? dates[0])}</p>
        <p className="a-legend"><span>Less</span>{[0, 1, 2, 3, 4].map((level) => <i key={level} data-level={level} />)}<span>More</span></p>
      </div>
      <h4>Month by month</h4>
      <ol className="a-months">{months.map(({ name, total: sum }) => <li key={name} data-lit={sum > 0 || undefined} style={{ "--lit": sum / Math.max(1, ...months.map((month) => month.total)) } as CSSProperties}><span>{name}</span><strong>{sum.toLocaleString("en-GB")}</strong></li>)}</ol>
      <p className="a-small">{year >= 2026 && "Many of these were made automatically: Param’s own daily-bot commits maintenance checks to his repositories under his name. "}From his public GitHub contribution calendar, read on {written(asOf)}.</p>
    </div>
  );
}
