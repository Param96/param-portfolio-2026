import type { ReactNode } from "react";
import type { Drawing } from "@/content/workshop";

const ink = { stroke: "#2a1d18", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
/** The thing on the floor that stands for each experiment. Drawings only: none of them shows a figure. */
export const OBJECTS: Record<Drawing, ReactNode> = {
  // A trophy that awarded itself: the five labels hang from its handle, and there is a crack in the gold.
  perfect: <>
    <path {...ink} d="M44 134H116V122H44Z" fill="#7a5230" /><path {...ink} d="M66 122C74 112 74 102 74 92H86C86 102 86 112 94 122Z" fill="#c9983f" />
    <path {...ink} d="M50 34C24 28 20 60 54 66M110 34C136 28 140 60 106 66" fill="none" strokeWidth="9" /><path d="M50 34C24 28 20 60 54 66M110 34C136 28 140 60 106 66" fill="none" stroke="#f0c968" strokeWidth="4" strokeLinecap="round" />
    <path {...ink} d="M46 22H114C116 62 106 92 80 96C54 92 44 62 46 22Z" fill="#f0c968" /><path d="M56 30C56 58 62 76 72 86" fill="none" stroke="#fff3c4" strokeWidth="6" strokeLinecap="round" /><path {...ink} d="M46 22H114" strokeWidth="6" />
    <path {...ink} d="M92 24L86 40L97 50L88 64" fill="none" stroke="#8a5a1c" /><g {...ink} strokeWidth="2.2"><path d="M127 58L122 74" /><path d="M112 74H136V100H112Z" fill="#fff6dc" /><path d="M118 82H130M118 88H130M118 94H125" stroke="#2f8583" /></g>
  </>,
  // A telephone exchange with three lines, of which one is wired and one hangs loose.
  handover: <>
    <path {...ink} d="M26 20H134V120H26Z" fill="#8a5f38" /><path {...ink} d="M36 30H124V84H36Z" fill="#1c4650" /><path {...ink} d="M20 120H140V134H20Z" fill="#5d3f25" />
    <g {...ink}><circle cx="54" cy="46" r="8" fill="#ffd36b" /><circle cx="80" cy="46" r="8" fill="#8ff5e6" /><circle cx="106" cy="46" r="8" fill="#58777a" /><g fill="#0b2028"><circle cx="54" cy="70" r="5" /><circle cx="80" cy="70" r="5" /><circle cx="106" cy="70" r="5" /></g></g>
    <path d="M54 70C54 116 80 116 80 70" fill="none" stroke="#2a1d18" strokeWidth="9" strokeLinecap="round" /><path d="M54 70C54 116 80 116 80 70" fill="none" stroke="#d9482b" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M112 134C126 150 142 134 128 104" fill="none" stroke="#2a1d18" strokeWidth="8" strokeLinecap="round" /><path d="M112 134C126 150 142 134 128 104" fill="none" stroke="#b9a5ef" strokeWidth="3.6" strokeLinecap="round" /><path {...ink} d="M122 90H133V106H122Z" fill="#c99a4e" />
    <path {...ink} d="M42 98H70M90 98H114" stroke="#f0d9a8" strokeWidth="2.4" />
  </>,
  // The knight's helmet, resting on the book he reads from, beside the seal that says "checked".
  grounded: <>
    <path {...ink} d="M20 112H124V134H20Z" fill="#6a4fa8" /><path {...ink} d="M26 112H124V126H26C20 124 20 114 26 112Z" fill="#fff6dc" /><path d="M32 117H122M32 121H122" stroke="#c9b68e" strokeWidth="1.6" />
    <path {...ink} d="M36 112C28 52 48 24 76 24C104 24 122 52 114 112Z" fill="#b8c4c8" /><path d="M48 104C44 60 54 40 68 34" fill="none" stroke="#eef4f4" strokeWidth="6" strokeLinecap="round" />
    <path {...ink} d="M48 64H112L106 80H54Z" fill="#17323a" /><path {...ink} d="M76 24V64M66 92V104M76 92V104M86 92V104" fill="none" /><path {...ink} d="M76 24C70 8 90 2 108 8C98 12 92 20 78 26Z" fill="#d9482b" />
    <path {...ink} d="M136 92C148 92 150 100 146 106C152 112 146 122 136 120C126 122 120 112 126 106C122 100 124 92 136 92Z" fill="#c23f2a" /><path d="M130 106L135 111L143 101" fill="none" stroke="#ffe3c4" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </>,
  // A letterbox with four sizes of sieve in front of it.
  spam: <>
    <path {...ink} d="M66 92H84V136H66Z" fill="#6b4a2c" /><path {...ink} d="M28 94V50C28 26 60 26 60 50V94Z" fill="#17575c" /><path {...ink} d="M44 32H104C122 32 124 42 124 52V94H60V50C60 38 54 32 44 32Z" fill="#2f8583" />
    <path {...ink} d="M34 58H54" strokeWidth="5" /><path {...ink} d="M112 32V10H132V22H112" fill="#d9482b" />
    <g {...ink}><path d="M76 50H112V74H76Z" fill="#fff6dc" /><path d="M76 50L94 64L112 50" fill="none" /></g>
    <g {...ink}><path d="M10 104H48V130H10Z" fill="#ffe0c4" transform="rotate(-9 29 117)" /><path d="M12 106L29 119L46 100" fill="none" transform="rotate(-4 29 117)" /><circle cx="42" cy="126" r="9" fill="#d9482b" /><path d="M38 122L46 130M46 122L38 130" stroke="#fff6dc" /></g>
    <g {...ink} strokeWidth="2.4"><circle cx="112" cy="116" r="17" fill="#e9dcc0" /><path d="M102 104V128M112 99V133M122 104V128M97 110H127M97 122H127" stroke="#8a7a5a" strokeWidth="1.8" /><path d="M126 126L142 138" strokeWidth="6" /></g>
  </>,
  // A pot plant that was never told to stop, and the shears.
  tree: <>
    <path {...ink} d="M50 108H110L102 136H58Z" fill="#b4623c" /><path {...ink} d="M46 100H114V110H46Z" fill="#cf7a4e" />
    <path {...ink} d="M74 100C76 78 70 70 78 54M82 100C82 80 92 74 84 52M78 78C62 74 52 66 46 56M82 74C98 70 108 62 116 50" fill="none" stroke="#5d3f25" strokeWidth="6.5" />
    <g {...ink}><path d="M80 8C98 4 112 18 106 32C116 44 100 58 86 52C74 60 56 50 60 36C52 22 64 8 80 8Z" fill="#4f9f63" /><path d="M36 34C48 26 62 36 58 48C62 60 48 70 38 62C24 66 14 54 22 44C20 34 28 30 36 34Z" fill="#3f8a56" /><path d="M118 28C132 22 146 34 140 46C146 58 130 68 120 60C108 64 100 52 106 42C104 32 110 26 118 28Z" fill="#62b06f" /></g>
    <path d="M72 20C66 24 66 30 68 34M34 42C30 44 29 48 31 52M116 36C112 38 111 43 113 46" fill="none" stroke="#b9e8b4" strokeWidth="3.4" strokeLinecap="round" />
    <g {...ink} strokeWidth="2.6"><path d="M122 132L148 100M130 100L150 130" stroke="#8fa0a4" strokeWidth="6" /><circle cx="119" cy="136" r="6" fill="none" stroke="#d9482b" strokeWidth="4.4" /><circle cx="153" cy="134" r="6" fill="none" stroke="#d9482b" strokeWidth="4.4" /></g>
    <circle cx="96" cy="40" r="3.4" fill="#ffd36b" {...ink} strokeWidth="1.8" />
  </>,
};
export const Thing = ({ of }: { of: Drawing }) => <svg className="f-thing" viewBox="0 0 160 150" aria-hidden="true">{OBJECTS[of]}</svg>;
