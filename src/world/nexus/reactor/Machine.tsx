import { v } from "../../colours";

const line = { stroke: v("line"), strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const gear = (r: number, teeth: number, tall: number) => {
  const at = (angle: number, out: number) => `${(Math.cos(angle) * out).toFixed(1)} ${(Math.sin(angle) * out).toFixed(1)}`, turn = (Math.PI * 2) / teeth;
  return `M${Array.from({ length: teeth }, (_, i) => { const a = i * turn; return [at(a - turn * 0.3, r), at(a - turn * 0.18, r + tall), at(a + turn * 0.18, r + tall), at(a + turn * 0.3, r)].join("L"); }).join("L")}Z`;
};
const COG = gear(30, 10, 9), RING = gear(100, 24, 11), INNER = gear(72, 16, -9);
/** In from the left, out to the right, and power from below. */
const PIPES = { feed: "M-286-196V-336C-286-356-276-366-256-366H-96", drain: "M-262-52H-150", out: "M150-52H262", steam: "M96-366H256C276-366 286-356 286-336V-196", left: "M-120 22C-190 60-300 20-330 42S-396 40-420 34", right: "M120 22C190 62 290 22 330 42S396 40 420 32" };
const PUFFS = [-22, 4, 26, -8] as const, MOTES = Array.from({ length: 12 }, (_, i) => [((i * 53) % 170) - 85, -110 - ((i * 71) % 210), i * -0.7] as const);

const RIBS = "M-250 40V-430M250 40V-430M-394-150H-250M394-150H250M-394-280H-250M394-280H250";

const Cog = ({ x, y, s, back }: { x: number; y: number; s: number; back?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className={`r-spin ${back ? "r-back" : ""}`}><path d={COG} fill={v("bronze")} {...line} /><circle r="17" fill={v("plateDark")} {...line} strokeWidth="3" /><path d="M0-27V27M-27 0H27" stroke={v("line")} strokeWidth="3" /><circle r="6" fill={v("gold")} {...line} strokeWidth="2.6" /></g></g>
);
const Vessel = ({ x, level, colour }: { x: number; level: number; colour: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-52 4H52L44-24H-44Z" fill={v("plateDark")} {...line} /><path d="M-40-24V-170C-40-192-24-200 0-200S40-192 40-170V-24Z" fill="#0f3540" />
    <rect className="r-level" x="-36" y="-186" width="72" height="162" fill={colour} style={{ transform: `scaleY(${level.toFixed(3)})` }} />
    <path d="M-40-24V-170C-40-192-24-200 0-200S40-192 40-170V-24Z" fill="#c9fff4" fillOpacity=".14" {...line} /><path d="M-26-150V-60" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".5" /><path d="M40-60H28M40-96H28M40-132H28" stroke={v("line")} strokeWidth="3" />
    <path d="M-30-198H30V-212H-30Z" fill={v("bronze")} {...line} />
  </g>
);
const Pipe = ({ d, cable }: { d: string; cable?: boolean }) => <><path d={d} fill="none" stroke={v("line")} strokeWidth={cable ? 13 : 28} strokeLinecap="round" /><path d={d} fill="none" stroke={cable ? "#5b4a86" : "#7f9b94"} strokeWidth={cable ? 6 : 20} strokeLinecap="round" /><path className="r-flow" d={d} fill="none" strokeWidth={cable ? 4 : 8} strokeLinecap="round" /></>;

/** The machine itself. Its colours and movement come from the data attributes around it (machines.css). */
export default function Machine({ made, flow }: { made: number; flow: number }) {
  return (
    <svg className="r-machine" viewBox="-458 -500 916 570" aria-hidden="true">
      <defs>
        <radialGradient id="r-core"><stop stopColor="#fff" /><stop className="r-tint" offset=".4" /><stop className="r-tint" offset="1" stopOpacity=".5" /></radialGradient>
        <radialGradient id="r-glow"><stop className="r-tint" stopOpacity=".75" /><stop className="r-tint" offset="1" stopOpacity="0" /></radialGradient>
      </defs>
      {/* The alcove it stands in: iron ribs, and glass between them. */}
      <path d="M-424 40V-250C-424-400-250-486 0-486S424-400 424-250V40Z" fill="#0b2028" fillOpacity=".55" stroke={v("line")} strokeWidth="5" />
      <path d="M-394 40V-246C-394-380-236-458 0-458S394-380 394-246V40Z" fill="#7fd8cd" fillOpacity=".16" />
      <g fill="none"><path d={RIBS} stroke={v("line")} strokeWidth="15" /><path d={RIBS} stroke="#6f8f88" strokeWidth="8" /><path d="M-409 40V-248C-409-390-243-472 0-472S409-390 409-248V40" stroke={v("bronze")} strokeWidth="20" /><path d="M-394 40V-246C-394-380-236-458 0-458S394-380 394-246V40" stroke={v("line")} strokeWidth="4" /></g>
      <g fill={v("gold")} stroke={v("line")} strokeWidth="2">{[[-409, -20], [-409, -130], [-409, -240], [-330, -384], [-170, -452], [0, -472], [170, -452], [330, -384], [409, -240], [409, -130], [409, -20]].map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="5" />)}</g>
      <path d="M-360-60L-250-350M-338-40L-216-360M250-20L350-300" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".1" />
      <path d="M-436 30H436L452 62H-452Z" fill="#33565a" {...line} /><path d="M-420 46H420" stroke="#8fb3aa" strokeWidth="3" strokeDasharray="30 16" opacity=".6" />
      <ellipse cx="0" cy="34" rx="400" ry="30" fill="#08161c" opacity=".45" />
      <Pipe cable d={PIPES.left} /><Pipe cable d={PIPES.right} />
      <Pipe d={PIPES.feed} /><Pipe d={PIPES.steam} /><Pipe d={PIPES.drain} /><Pipe d={PIPES.out} />
      {[-262, 262].map((x) => <path key={x} d={`M${x - Math.sign(x) * 32}-72V-32`} stroke={v("line")} strokeWidth="12" strokeLinecap="round" />)}
      <Vessel x={-300} level={0.96 - made * 0.9} colour="#ffc65c" /><Vessel x={300} level={0.04 + made * 0.92} colour="#8ff5e6" />
      {/* The chamber: back frame, moving parts, core, then the glass over them. */}
      <path d="M-138-62V-300C-138-372-84-404 0-404S138-372 138-300V-62Z" fill="#0d2c36" {...line} />
      <g transform="translate(0 -222)">
        <circle className="r-glow" r="168" fill="url(#r-glow)" />
        <g className="r-spin"><path d={RING} fill="none" stroke={v("line")} strokeWidth="17" /><path d={RING} fill="none" stroke={v("bronze")} strokeWidth="9" /></g>
        <g className="r-spin r-back"><path d={INNER} fill="none" stroke={v("line")} strokeWidth="13" /><path d={INNER} fill="none" stroke="#7fb8ae" strokeWidth="6" />{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-62V-44" stroke={v("line")} strokeWidth="13" strokeLinecap="round" />)}{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-62V-44" stroke={v("gold")} strokeWidth="6" strokeLinecap="round" />)}</g>
        <path d="M0-176V-120M0 116V160" stroke={v("line")} strokeWidth="22" /><path d="M0-176V-120M0 116V160" stroke="#8fb3aa" strokeWidth="13" />
        <g className="r-orbit"><ellipse rx="56" ry="17" fill="none" strokeWidth="3.4" /><ellipse rx="56" ry="17" fill="none" strokeWidth="3.4" transform="rotate(60)" /><ellipse rx="56" ry="17" fill="none" strokeWidth="3.4" transform="rotate(120)" /></g>
        <g className="r-core" style={{ transform: `scale(${(0.86 + flow * 0.3).toFixed(3)})` }}><circle r="38" fill="url(#r-core)" stroke={v("line")} strokeWidth="3.4" /><circle cx="-12" cy="-14" r="7" fill="#fff" /></g>
        <circle className="r-burst" r="44" fill="none" stroke="#fff3c4" strokeWidth="7" />
      </g>
      <g className="r-motes">{MOTES.map(([x, y, after]) => <circle key={y} cx={x} cy={y} r="3.4" style={{ animationDelay: `${after}s` }} />)}</g>
      <path d="M-138-62V-300C-138-372-84-404 0-404S138-372 138-300V-62Z" fill="#c9fff4" fillOpacity=".1" stroke="#c99a4e" strokeWidth="10" /><path d="M-138-62V-300C-138-372-84-404 0-404S138-372 138-300V-62Z" fill="none" {...line} strokeWidth="2.6" />
      <path d="M-112-104V-290M-92-94V-222" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".42" /><path d="M84-346C104-330 112-312 114-290" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".42" />
      <path d="M-76-392H76L58-432H-58Z" fill={v("bronze")} {...line} /><path d="M-40-432H40V-446H-40Z" fill={v("plateDark")} {...line} />
      {/* Warning lamps on the shoulders. */}
      {[-108, 108].map((x) => <g key={x} transform={`translate(${x} -396)`}><path d="M-15 12H15V2H-15Z" fill={v("plateDark")} {...line} strokeWidth="3" /><path className="r-alarm" d="M-11 2V-8A11 11 0 0 1 11-8V2Z" {...line} strokeWidth="3" /></g>)}
      <path d="M-176 26H176L156-66H-156Z" fill={v("plateDark")} {...line} /><path d="M-158 8H158L146-48H-146Z" fill="#27505a" stroke={v("line")} strokeWidth="2.6" />
      {/* These come on one after the other as it wakes. */}
      {[-100, -50, 0, 50, 100].map((x, i) => <g key={x} transform={`translate(${x} -20)`}><circle r="15" fill={v("bronze")} {...line} strokeWidth="3" /><circle className="r-lamp" data-lamp={i} r="8.5" stroke={v("line")} strokeWidth="2.4" /></g>)}
      <Cog x={-196} y={-14} s={1} /><Cog x={196} y={-14} s={1} back /><Cog x={-232} y={24} s={0.62} back /><Cog x={232} y={24} s={0.62} />
      <g className="r-steam">{PUFFS.map((x, i) => <circle key={x} cx={x} cy="-450" r="13" style={{ animationDelay: `${i * -0.8}s` }} />)}</g>
    </svg>
  );
}
