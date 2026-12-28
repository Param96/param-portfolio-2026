import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export function Sails() {
  return (
    <g className="w-sails">
      {[0, 90, 180, 270].map((turn) => (
        <g key={turn} transform={`rotate(${turn})`}>
          <path d="M0 0V-50" stroke={v("line")} strokeWidth="5" strokeLinecap="round" /><path d="M0 0V-50" stroke={v("wood")} strokeWidth="2.4" />
          <path d="M1-14H14L16-48H1Z" fill={v("sail")} stroke={v("line")} strokeWidth="1.8" /><path d="M2-25H15M2-36H15M8-14V-48" stroke={v("wood")} strokeWidth="1" />
        </g>
      ))}
      <circle r="4.5" fill={v("woodDark")} stroke={v("line")} strokeWidth="1.8" />
    </g>
  );
}

export function Lantern() {
  return (
    <>
      <path d="M0 0V34" stroke={v("line")} strokeWidth="2.6" strokeDasharray="5 2" />
      <path d="M-7 40C-9 28 9 28 7 40" fill="none" stroke={v("line")} strokeWidth="3" />
      <path d="M-19 52L-10 40H10L19 52Z" fill={v("iron")} {...line} />
      <path className="w-lit" d="M-15 53H15L12 92H-12Z" fill="#ffc65c" /><path className="w-unlit" d="M-15 53H15L12 92H-12Z" fill={v("page")} opacity=".55" />
      <path className="w-lit w-flame" d="M0 88C-9 82-6 73 0 64C6 73 9 82 0 88Z" fill="#fff4c4" />
      <path d="M-15 53L-12 92H12L15 53M0 53V92M-14 66H14" fill="none" {...line} strokeWidth="2.6" />
      <path d="M-16 92H16L13 100H-13Z" fill={v("iron")} {...line} />
    </>
  );
}

export function Sign() {
  return (
    <>
      <path d="M-46-26L-38-4M44-30L38-10" stroke={v("line")} strokeWidth="3" />
      <path d="M-62-6L-48-9L52-14L61-7L58 8L63 17L50 21L-54 27L-63 20L-59 8Z" fill={v("wood")} {...line} />
      <path d="M-54 2C-20-4 20-2 52-7M-52 20C-10 13 20 17 50 13" fill="none" stroke={v("woodDark")} strokeWidth="1.6" opacity=".6" />
      <text x="0" y="12" transform="rotate(-3)" textAnchor="middle" fontSize="23" fontWeight="700" fill={v("line")} style={{ fontFamily: "var(--font-caveat)" }}>parampatel.in</text>
      <circle cx="-54" cy="4" r="2" fill={v("line")} /><circle cx="53" cy="0" r="2" fill={v("line")} />
    </>
  );
}

export function Knapsack() {
  return (
    <>
      <path d="M-14-58C-15-76 15-76 14-58" fill="none" {...line} strokeWidth="5" />
      <path d="M-31 0C-37-28-32-60 0-60C32-60 37-28 31 0C14 5-14 5-31 0Z" fill={v("khaki")} {...line} />
      <path d="M-32-34C-28-64 28-64 32-34C18-26-18-26-32-34Z" fill={v("roll")} {...line} />
      <path d="M-19-18H19V-2C8 1-8 1-19-2Z" fill={v("roll")} {...line} strokeWidth="2.4" /><path d="M-5-34H5V-23H-5Z" fill={v("gold")} stroke={v("line")} strokeWidth="2.2" />
      <circle cx="-17" cy="-44" r="6" fill={v("scarf")} stroke={v("line")} strokeWidth="2" /><path d="M16-51L18-46L23-46L19-43L21-38L16-41L11-38L13-43L9-46L14-46Z" fill={v("gold")} stroke={v("line")} strokeWidth="1.6" />
    </>
  );
}

export function Fish() {
  return <path d="M-16 0C-8-9 6-8 12 0L21-6V7L12 1C5 8-9 8-16 0Z" fill={v("fish")} {...line} strokeWidth="2.2" />;
}

/** The sign that greets people, with a lantern that is lit at any hour. */
export function WelcomeSign() {
  return (
    <>
      <ellipse cx="4" cy="2" rx="46" ry="7" fill="#120d18" opacity=".26" />
      <path d="M-7 3L-6-172C-6-177 6-177 6-172L8 3Z" fill={v("wood")} {...line} />
      <path d="M2-160H58M4-138L34-159" fill="none" {...line} strokeWidth="7" /><path d="M2-160H58M4-138L34-159" fill="none" stroke={v("wood")} strokeWidth="2.6" />
      <path d="M52-157V-146" {...line} strokeWidth="2.6" />
      <circle className="w-lamplight" cx="52" cy="-122" r="62" fill="url(#w-lamplight)" />
      <radialGradient id="w-lamplight"><stop offset="0" stopColor="#ffd070" stopOpacity=".75" /><stop offset=".4" stopColor="#ffbe58" stopOpacity=".28" /><stop offset="1" stopColor="#ffb54a" stopOpacity="0" /></radialGradient>
      <path d="M36-134L45-146H59L68-134Z" fill={v("iron")} {...line} strokeWidth="2.8" /><path d="M39-133H65L62-106H42Z" fill="#ffcf6e" />
      <path className="w-flame" d="M52-108C44-113 47-121 52-128C57-121 60-113 52-108Z" fill="#fff6d0" /><path d="M39-133L42-106H62L65-133M52-133V-106" fill="none" {...line} strokeWidth="2.4" /><path d="M38-106H66L63-99H41Z" fill={v("iron")} {...line} strokeWidth="2.8" />
      <path d="M-62-92L-46-95L44-99L70-81L46-62L-54-58L-63-64L-58-77Z" fill={v("wood")} {...line} />
      <path d="M-52-87C-20-92 14-88 48-93M-50-65C-14-69 16-65 44-69" fill="none" stroke={v("woodDark")} strokeWidth="1.6" opacity=".6" />
      <text x="0" y="-70" transform="rotate(-2 0 -70)" textAnchor="middle" fontSize="29" fontWeight="700" fill={v("line")} style={{ fontFamily: "var(--font-caveat)" }}>Welcome</text>
      <circle cx="-52" cy="-79" r="2.2" fill={v("line")} /><circle cx="50" cy="-81" r="2.2" fill={v("line")} />
      <path d="M-20 3C-24-8-22-14-26-20M-14 3C-14-6-10-12-11-18M15 3C16-8 22-10 22-19" fill="none" stroke={v("line")} strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

export function Petal({ dark }: { dark?: boolean }) {
  return <path d="M0-6C6-7 9 0 4 6L1 4L-1 7C-8 3-7-5 0-6Z" fill={v(dark ? "petalDark" : "petal")} stroke={v("line")} strokeWidth="1" strokeOpacity=".5" />;
}

/** Ink drawings for the four paths, in the same pen as the rest of the world. */
export const TIME_ICONS = {
  dawn: <><path d="M-10 5A10 10 0 0 1 10 5Z" fill="#ffc46b" /><path d="M-15 5H15M0-11V-8M-11-6L-9-4M11-6L9-4M-9 10H9" /></>,
  day: <><circle r="6.5" fill="#ffd34d" /><path d="M0-13V-10M0 10V13M-13 0H-10M10 0H13M-9-9L-7-7M9-9L7-7M-9 9L-7 7M9 9L7 7" /></>,
  dusk: <><path d="M-9 3A9 9 0 0 1 9 3Z" fill="#f0834a" /><path d="M-14 3H14M-10 7.5H10M-5 12H5" /></>,
  night: <><path d="M5-11A11 11 0 1 0 10 6A9.5 9.5 0 0 1 5-11Z" fill="#cfd9f5" /><path d="M9-7L10-5L12-4L10-3L9-1L8-3L6-4L8-5Z" fill="#fff" strokeWidth="1" /></>,
};

/** The far and near sides of a nest, so that a bird can sit down in it. */
export const NestBack = () => <path d="M-27-7C-20-14 20-14 27-7C24 2-24 2-27-7Z" fill={v("woodDark")} {...line} strokeWidth="2.4" />;
export const NestFront = () => (
  <>
    <path d="M-28-7C-16-1 16-1 28-7C28 8 14 14 0 14C-14 14-28 8-28-7Z" fill={v("wood")} {...line} strokeWidth="2.4" />
    <path d="M-31-4L-12 2M-24 6L-2 3M-14 11L10 5M30-5L10 1M24 6L6 10M-6 0L18 9" stroke={v("woodDark")} strokeWidth="2" strokeLinecap="round" /><path d="M-20 2C-8 7 8 7 20 1M-30-8L-36-12M29-8L36-11" fill="none" stroke={v("woodLight")} strokeWidth="2" strokeLinecap="round" />
  </>
);

/** A lamp with an arm. Its nest, and whoever lives there, are in journey/NestLamp.tsx. */
export function LampPost() {
  return (
    <>
      {/* A gradient, not a blur: Safari ignores filters on shapes inside an SVG. */}
      <radialGradient id="lamp-glow"><stop stopColor="#ffc65c" stopOpacity=".72" /><stop offset=".45" stopColor="#ffc65c" stopOpacity=".34" /><stop offset="1" stopColor="#ffc65c" stopOpacity="0" /></radialGradient>
      <circle className="w-lit" cx="-36" cy="-166" r="84" fill="url(#lamp-glow)" />
      <path d="M-14 4L-9-8H9L14 4Z" fill={v("iron")} {...line} /><path d="M-4-8V-206H4V-8Z" fill={v("iron")} {...line} strokeWidth="2.6" />
      <path d="M0-204C-10-218-36-214-36-198" fill="none" {...line} strokeWidth="7" /><path d="M0-204C-10-218-36-214-36-198" fill="none" stroke={v("iron")} strokeWidth="3" />
      <path d="M-52-182L-44-196H-28L-20-182Z" fill={v("iron")} {...line} strokeWidth="2.6" />
      <path className="w-lit" d="M-49-181H-23L-27-154H-45Z" fill="#ffd98a" /><path className="w-unlit" d="M-49-181H-23L-27-154H-45Z" fill={v("page")} opacity=".7" />
      <path d="M-49-181H-23L-27-154H-45ZM-36-181V-154" fill="none" {...line} strokeWidth="2.4" />
    </>
  );
}

export function Bench() {
  return (
    <>
      <ellipse cx="0" cy="1" rx="84" ry="6" fill="#120d18" opacity=".26" />
      <path d="M-68 2V-72H-60V2ZM60 2V-72H68V2Z" fill={v("woodDark")} {...line} />
      {[-70, -52].map((y) => <path key={y} d={`M-80 ${y}L80 ${y - 2}V${y + 11}L-80 ${y + 12}Z`} fill={v("wood")} {...line} />)}
      <path d="M-84-30L84-32L88-20L-88-18Z" fill={v("woodLight")} {...line} />
    </>
  );
}

export function Postbox() {
  return (
    <>
      <ellipse cx="0" cy="2" rx="46" ry="7" fill="#120d18" opacity=".28" />
      <path d="M-36 2L-33-14H33L36 2Z" fill={v("iron")} {...line} />
      <path d="M-30-14V-140C-30-150 30-150 30-140V-14Z" fill={v("scarf")} {...line} /><path d="M18-144V-14H30V-140Z" fill={v("scarfDark")} opacity=".6" />
      <path d="M-38-138C-40-150-32-156-26-158C-18-180 18-180 26-158C32-156 40-150 38-138C20-131-20-131-38-138Z" fill={v("scarf")} {...line} />
      <path d="M-19-120H19V-110H-19Z" fill={v("line")} /><path d="M-17-100H17V-62H-17Z" fill={v("page")} {...line} strokeWidth="2.4" />
      <path d="M-11-91H11M-11-82H11M-11-73H4" stroke={v("pageShade")} strokeWidth="2.6" strokeLinecap="round" /><path d="M-17-50H17V-24H-17Z" fill="none" stroke={v("scarfDark")} strokeWidth="2.6" /><circle cx="11" cy="-37" r="2.6" fill={v("gold")} />
      <path d="M-6-148C-6-156 8-156 8-148" fill="none" stroke={v("gold")} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

export function Medal() {
  return (
    <>
      <path d="M-26 34L-42 118L-20 104L-4 122L4 40Z" fill={v("scarfDark")} {...line} /><path d="M26 34L42 118L20 104L4 122L-4 40Z" fill={v("scarf")} {...line} />
      <path d={Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 46 : 55; return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join("") + "Z"} fill={v("gold")} {...line} />
      <circle r="35" fill={v("page")} {...line} strokeWidth="2.6" />
      <text y="-4" textAnchor="middle" fontSize="17" fontWeight="700" fill={v("line")} style={{ fontFamily: "var(--font-fraunces)" }}>Top</text>
      <text y="19" textAnchor="middle" fontSize="25" fontWeight="700" fill={v("scarfDark")} style={{ fontFamily: "var(--font-fraunces)" }}>10</text>
    </>
  );
}

/** Strings of flags across the whole width. */
export function Bunting() {
  const flags = ["scarf", "gold", "dress", "page"] as const;
  return (
    <svg className="j-bunting" viewBox="0 0 1600 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      {[[0, 540], [530, 1070], [1060, 1600]].map(([from, to]) => {
        const at = (u: number): [number, number] => [from + (to - from) * u, 12 + Math.sin(Math.PI * u) * 58];
        return (
          <g key={from}>
            <path d={`M${from} 12Q${(from + to) / 2} 128 ${to} 12`} fill="none" stroke={v("line")} strokeWidth="3" />
            {Array.from({ length: 11 }, (_, i) => { const [x, y] = at((i + 0.5) / 11); return <path key={i} className="j-flag" style={{ animationDelay: `${-i * 0.37}s` }} d={`M${x - 17} ${y - 2}H${x + 17}L${x} ${y + 36}Z`} fill={v(flags[i % 4])} {...line} strokeWidth="2.4" />; })}
          </g>
        );
      })}
    </svg>
  );
}
