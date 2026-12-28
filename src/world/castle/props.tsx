import { useEffect, useRef } from "react";
import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Outline of a cog with `teeth` teeth, centred on nothing. */
const cog = (r: number, teeth: number) =>
  Array.from({ length: teeth * 4 }, (_, i) => {
    const a = ((i + 0.5) / (teeth * 4)) * Math.PI * 2, reach = i % 4 < 2 ? r : r * 0.79;
    return `${i ? "L" : "M"}${(Math.cos(a) * reach).toFixed(1)} ${(Math.sin(a) * reach).toFixed(1)}`;
  }).join("") + "Z";

/** The works behind the opening in the clock tower. The two cogs mesh, so they turn opposite ways. */
export function Works() {
  return (
    <>
      {([[-13, 9, 25, 12, "bronze", ""], [19, -19, 18.6, 9, "gold", "c-cog-back"]] as const).map(([x, y, r, teeth, colour, way]) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className={`c-cog ${way}`}><path d={cog(r, teeth)} fill={v(colour)} {...line} strokeWidth="2.6" /><circle r={r * 0.34} fill={v("woodDark")} {...line} strokeWidth="2.2" /><path d={`M0 ${-r * 0.66}V${-r * 0.4}M0 ${r * 0.4}V${r * 0.66}M${-r * 0.66} 0H${-r * 0.4}M${r * 0.4} 0H${r * 0.66}`} {...line} strokeWidth="2" /></g></g>
      ))}
    </>
  );
}

/** The tower clock keeps the visitor's own time. */
export function Hands() {
  const hour = useRef<SVGPathElement>(null), minute = useRef<SVGPathElement>(null);
  useEffect(() => {
    const tell = () => {
      const now = new Date(), minutes = now.getMinutes();
      hour.current?.setAttribute("transform", `rotate(${((now.getHours() % 12) + minutes / 60) * 30})`);
      minute.current?.setAttribute("transform", `rotate(${minutes * 6})`);
    };
    tell();
    const timer = window.setInterval(tell, 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return <g stroke="#2a1d18" strokeLinecap="round" fill="none"><path ref={hour} d="M0 5V-23" strokeWidth="6" transform="rotate(300)" /><path ref={minute} d="M0 7V-35" strokeWidth="4" transform="rotate(48)" /><circle r="4.4" fill="#a5351f" strokeWidth="2" /></g>;
}

/** Fire in the forge. It is never let out. */
export const Fire = () => (
  <>
    {([[-17, 0.8], [15, 0.72], [0, 1.1]] as const).map(([x, s], i) => (
      <g key={x} transform={`translate(${x} 0) scale(${s})`}><path className="w-flame" style={{ animationDelay: `${-i * 0.4}s` }} d="M0-40C13-24 17-10 10 2H-10C-17-8-13-18-7-24C-5-17-3-16-1-19C-5-28-4-34 0-40Z" fill="#ff8f2e" stroke="#5b2417" strokeWidth="2" strokeLinejoin="round" /><path d="M0-19C6-11 6-3 3 1H-3C-7-3-5-10 0-19Z" fill="#ffe59a" /></g>
    ))}
  </>
);

/** A small clockwork helper on one wheel, with a lamp for a hat. */
export function Helper() {
  return (
    <>
      <ellipse cy="2" rx="25" ry="5" fill="#120d18" opacity=".26" />
      <g className="c-cog"><circle cy="-13" r="13" fill={v("woodDark")} {...line} /></g><circle cy="-13" r="5" fill={v("gold")} {...line} strokeWidth="2.2" /><path d="M-9-24H9L6-14H-6Z" fill={v("steel")} {...line} strokeWidth="2.4" />
      <g className="c-nod">
        <path d="M-24-28C-28-50-22-62 0-62C22-62 28-50 24-28C14-22-14-22-24-28Z" fill={v("bronze")} {...line} /><path d="M-24-34C-12-28 12-28 24-34" fill="none" stroke={v("bronzeDark")} strokeWidth="2.6" /><circle cx="0" cy="-41" r="7.6" fill={v("page")} {...line} strokeWidth="2.2" /><path d="M0-41L3-46" {...line} strokeWidth="2" />
        <path className="c-wave" d="M24-46C36-50 40-60 38-70" fill="none" {...line} strokeWidth="7.4" /><path className="c-wave" d="M24-46C36-50 40-60 38-70" fill="none" stroke={v("steel")} strokeWidth="3" strokeLinecap="round" /><path d="M-24-46C-35-42-37-34-35-28" fill="none" {...line} strokeWidth="7.4" /><path d="M-24-46C-35-42-37-34-35-28" fill="none" stroke={v("steel")} strokeWidth="3" strokeLinecap="round" />
        <path d="M-6-62V-68H6V-62Z" fill={v("steel")} {...line} strokeWidth="2.2" /><path d="M-21-70C-25-96-13-104 0-104C13-104 25-96 21-70C10-65-10-65-21-70Z" fill={v("bronze")} {...line} /><path d="M-15-75C-18-92-10-95 0-95C10-95 18-92 15-75C7-72-7-72-15-75Z" fill="#2b3442" stroke={v("line")} strokeWidth="2.2" />
        <g className="w-owl-eyes"><circle cx="-6" cy="-84" r="3.6" fill="#8fe6f2" /><circle cx="7" cy="-84" r="3.6" fill="#8fe6f2" /></g><path d="M-4-77C-1-75 3-75 5-77" fill="none" stroke="#8fe6f2" strokeWidth="2" strokeLinecap="round" />
        <circle cy="-116" r="19" className="w-lit" fill="#ffc65c" opacity=".4" /><path d="M-9-104H9L6-110H-6Z" fill={v("scarf")} {...line} strokeWidth="2.2" /><circle cy="-116" r="6.4" fill="#ffd76e" {...line} strokeWidth="2.2" />
      </g>
    </>
  );
}

/** A drawing that has worked out how to float. */
export function Drift({ kind }: { kind: 0 | 1 | 2 }) {
  return (
    <g className="c-drift" style={{ animationDelay: `${-kind * 2.7}s` }}>
      <path d="M-36-24C-18-29 14-19 37-25L35 23C14 28-14 19-37 25Z" fill="#27507a" {...line} strokeWidth="2.6" />
      <g fill="none" stroke="#dbe8fa" strokeWidth="1.9" strokeLinecap="round">
        {kind === 0 && <><circle cx="-10" r="13" /><circle cx="-10" r="4.5" /><path d="M12-9H27M12 0H24M12 9H27" /></>}
        {kind === 1 && <path d="M-26 12L-8-12L4 4L14-8L27 12ZM-26 17H27" />}
        {kind === 2 && <><path d="M-27 8C-14-16 12-16 26-4C12 2 6 10-2 14C-10 12-18 10-27 8ZM-6-8L-2 14M10-9L6 7" /></>}
      </g>
    </g>
  );
}

export const Pennant = ({ colour }: { colour: "scarf" | "gold" | "dress" }) => <path className="c-flag" d="M0 2C16-4 28 9 50 4C43 11 43 16 49 25C29 31 16 17 0 26Z" fill={v(colour)} {...line} strokeWidth="2.6" />;

/** Birds a long way off. */
export const Flock = () => (
  <div className="c-flock" aria-hidden="true"><svg viewBox="-80 -20 110 70">{[[0, 0], [-34, 16], [-62, 4], [-52, 34]].map(([x, y], i) => <path key={i} style={{ animationDelay: `${-i * 0.17}s` }} d={`M${x - 13} ${y - 6}Q${x - 5} ${y - 9} ${x} ${y}Q${x + 5} ${y - 9} ${x + 13} ${y - 6}`} fill="none" stroke={v("line")} strokeWidth="3" strokeLinecap="round" />)}</svg></div>
);
