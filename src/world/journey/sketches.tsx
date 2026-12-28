import type { ReactNode } from "react";

/** Chalk sketches on the project blueprints: what each one is about, not a picture of its interface. */
const SKETCHES: Record<string, ReactNode> = {
  // A voice, a picture and a film strip under the glass.
  synphi: (
    <>
      {[14, 34, 54, 26, 44, 18, 36].map((h, i) => <path key={i} className="j-wave" style={{ animationDelay: `${-i * 0.23}s` }} d={`M${18 + i * 11} ${52 - h / 2}V${52 + h / 2}`} />)}
      <path d="M116 26L170 24L171 79L117 81ZM124 68L138 50L148 61L156 53L166 70M154 36A4 4 0 1 0 155 36" /><path d="M196 24H262V80H196ZM206 24V80M252 24V80M196 38H206M196 52H206M196 66H206M252 38H262M252 52H262M252 66H262" />
      <g className="j-glass"><circle cx="150" cy="54" r="27" fill="#cfe0f722" /><path d="M170 73L190 95" strokeWidth="6" /></g>
    </>
  ),
  // An iceberg, its keel, and a ship going round it.
  himdrishti: (
    <>
      <g className="j-berg"><path d="M112 56L128 26L146 14L160 30L176 24L192 56Z" fill="#cfe0f733" /><path d="M146 14L142 38L152 56M176 24L170 42" /><path d="M108 60L122 86L148 98L178 88L196 60" strokeDasharray="4 5" /></g>
      <path d="M8 58Q18 52 28 58T48 58T68 58T88 58T108 58M196 58Q206 52 216 58T236 58T256 58T276 58" /><path d="M36 34C80 2 220-8 256 32" strokeDasharray="2 8" stroke="#ffd98a" />
      <g className="j-ship"><path d="M14 44H58L50 57H22ZM26 44V34H44V44M35 34V24" fill="#27507a" /></g><path d="M250 26L262 38M262 26L250 38" stroke="#ffd98a" />
    </>
  ),
  // One record checked against its source.
  "ai-verify-agent": (
    <>
      <path d="M40 12H96L108 25V94H40ZM96 12V25H108M50 38H96M50 52H88M50 66H96M50 80H80" /><path d="M180 16H254V90H180ZM180 30H254M187 23H189M194 23H196M190 44H244M190 58H232M190 72H244" />
      <path d="M114 52H174M122 44L114 52L122 60M166 44L174 52L166 60" stroke="#ffd98a" /><g className="j-tick"><circle cx="144" cy="52" r="15" fill="#27507a" /><path d="M137 52L143 58L152 45" stroke="#ffd98a" strokeWidth="4" /></g>
    </>
  ),
  // A voice comes in, one agent decides who answers.
  jarvis: (
    <>
      <path d="M34 26A10 10 0 0 1 54 26V46A10 10 0 0 1 34 46ZM26 44A18 18 0 0 0 62 44M44 62V74M34 74H54" /><path className="j-flow" d="M70 50H112M156 44L204 26M156 58L204 78" stroke="#ffd98a" strokeDasharray="5 7" />
      <circle cx="134" cy="51" r="21" fill="#27507a" /><path d="M127 47V50M141 47V50M126 58Q134 64 142 58M134 30V22" /><path d="M210 8H254V40H210ZM222 18L216 24L222 30M242 18L248 24L242 30M234 16L230 32" /><path d="M210 62H232V96H210ZM232 62H254V96H232M216 72H226M238 72H248M216 82H226M238 82H248" />
    </>
  ),
};

export default function Sketch({ slug }: { slug: string }) {
  if (!SKETCHES[slug]) return null;
  return <svg className="j-sketch" viewBox="0 0 284 104" aria-hidden="true">{SKETCHES[slug]}</svg>;
}
