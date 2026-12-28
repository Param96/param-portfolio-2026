import { v } from "../colours";

const ink = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const DARK = "#2e2c2a", CREAM = "#f4ede4";

/** The panda from the old letter, given joints. Its feet are at 0, 0 and it stands about 125 units tall; `data-j` marks what can be moved. */
export default function Panda({ apple = false }: { apple?: boolean }) {
  return (
    <>
      <ellipse data-j="shade" cx="0" cy="2" rx="38" ry="6" fill="#120d18" opacity=".3" />
      <g data-j="whole">
        <g data-j="legA"><path d="M-30 0C-33-15-26-24-14-24C-4-24-3-10-5 0Z" fill={DARK} {...ink} /></g>
        <g data-j="legB"><path d="M30 0C33-15 26-24 14-24C4-24 3-10 5 0Z" fill={DARK} {...ink} /></g>
        <g data-j="body"><path d="M-33-30C-36-56-22-72 0-72C22-72 36-56 33-30C31-12 16-8 0-8C-16-8-31-12-33-30Z" fill={CREAM} {...ink} /><path d="M-31-50C-28-66-16-73 0-73C16-73 28-66 31-50C16-60-16-60-31-50Z" fill={DARK} /><ellipse cx="0" cy="-30" rx="18" ry="14" fill="#fffaf2" /></g>
        <g data-j="head">
          <circle cx="-24" cy="-122" r="11" fill={DARK} {...ink} /><circle cx="24" cy="-122" r="11" fill={DARK} {...ink} />
          <path d="M-35-94C-36-118-20-130 0-130C20-130 36-118 35-94C34-74 18-64 0-64C-18-64-34-74-35-94Z" fill={CREAM} {...ink} />
          <path d="M-33-86C-28-72-16-66 0-66C16-66 28-72 33-86C22-78-22-78-33-86Z" fill="#d9cdbd" opacity=".55" />
          <ellipse cx="-14" cy="-96" rx="9.5" ry="12.5" transform="rotate(16 -14 -96)" fill={DARK} /><ellipse cx="14" cy="-96" rx="9.5" ry="12.5" transform="rotate(-16 14 -96)" fill={DARK} />
          <g data-j="eyes"><circle cx="-12" cy="-97" r="4.4" fill="#fff" /><circle cx="12" cy="-97" r="4.4" fill="#fff" /><g data-j="pupils"><circle cx="-11.4" cy="-96.6" r="2.3" fill="#140f12" /><circle cx="11.4" cy="-96.6" r="2.3" fill="#140f12" /></g></g>
          <path d="M-5-87C-5-91 5-91 5-87C4-83-4-83-5-87Z" fill={DARK} /><path data-j="smile" d="M-7-79C-3-75 3-75 7-79" fill="none" stroke={DARK} strokeWidth="2.6" strokeLinecap="round" /><ellipse data-j="mouth" cx="0" cy="-77" rx="7" ry="6" fill="#7c2f2f" stroke={DARK} strokeWidth="2.2" opacity="0" />
          <ellipse cx="-25" cy="-84" rx="5" ry="3" fill="#e8a0a0" opacity=".6" /><ellipse cx="25" cy="-84" rx="5" ry="3" fill="#e8a0a0" opacity=".6" />
        </g>
        {apple && <g className="o-bite"><Apple bitten /></g>}
        <g data-j="armA"><path d="M-22-62C-36-62-44-46-42-30C-40-22-28-22-26-30C-26-40-22-46-16-52Z" fill={DARK} {...ink} /></g>
        <g data-j="armB"><path d="M22-62C36-62 44-46 42-30C40-22 28-22 26-30C26-40 22-46 16-52Z" fill={DARK} {...ink} /></g>
      </g>
    </>
  );
}

/** The apple, with its middle at 0, 0. */
export const Apple = ({ bitten = false }: { bitten?: boolean }) => (
  <>
    <path d={bitten ? "M0-9C-6-15-17-11-17 0C-17 11-8 16 0 13C6 16 11 13 14 7C8 6 6 1 9-3C6-5 6-9 9-12C5-13 2-11 0-9Z" : "M0-9C-6-15-17-11-17 0C-17 11-8 16 0 13C8 16 17 11 17 0C17-11 6-15 0-9Z"} fill="#c8372f" {...ink} strokeWidth="2.6" />
    <path d="M-11-4C-10-8-7-9-4-9" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.6" strokeLinecap="round" /><path d="M0-9C0-14 2-17 5-19" fill="none" {...ink} strokeWidth="2.8" /><path d="M3-14C8-20 15-19 17-15C12-11 7-11 3-14Z" fill="#7fa354" {...ink} strokeWidth="1.8" />
  </>
);
