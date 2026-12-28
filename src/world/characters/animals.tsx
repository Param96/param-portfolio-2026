import { v } from "../colours";

const line = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Golden dog lying down. `data-a` groups are moved by the animal routines. */
export function Dog() {
  return (
    <>
      <g data-a="ball"><circle r="9" fill={v("scarf")} {...line} strokeWidth="2.4" /><path d="M-8-3C-3 1 3 1 8-3" fill="none" stroke={v("page")} strokeWidth="2.4" /></g>
      <g data-a="tail"><path d="M-50-14C-72-16-84-30-79-44C-70-40-62-32-46-28Z" fill={v("dog")} {...line} /><path d="M-74-36C-68-29-60-24-52-21" fill="none" stroke={v("dogLight")} strokeWidth="4" strokeLinecap="round" /></g>
      <g data-a="body">
        <path d="M-55 0C-66-20-54-44-24-46C8-48 36-46 48-28C56-14 54 0 46 0Z" fill={v("dog")} {...line} />
        <path d="M-42-34C-22-43 12-43 34-34" fill="none" stroke={v("dogLight")} strokeWidth="5" strokeLinecap="round" />
        <path d="M-52-2C-58-22-40-34-24-28C-10-22-10-6-18 0Z" fill={v("dog")} {...line} />
        <path d="M-36-19C-28-22-20-17-19-9M4-14C2-9 3-5 5-2" fill="none" stroke={v("dogDark")} strokeWidth="2.6" strokeLinecap="round" />
      </g>
      <path d="M-34 0C-34-9-14-10-6-6C-2-3-4 1-10 1H-32Z" fill={v("dogLight")} {...line} />
      <path d="M34 1C30-10 52-16 74-11C84-8 84 1 76 1Z" fill={v("dogLight")} {...line} /><path d="M68-9V-4M75-8V-3" stroke={v("line")} strokeWidth="1.8" />
      <g data-a="head">
        <path d="M-20-13C-26-34-10-46 8-44C26-43 35-32 34-22C46-22 50-10 42-4C32 4 14 4 0 2C-12 1-18-5-20-13Z" fill={v("dog")} {...line} />
        <path d="M24-22C36-25 49-19 47-10C45 0 26 4 14 0C10-8 14-20 24-22Z" fill={v("dogLight")} />
        <path d="M37-23C44-25 49-20 47-15C43-13 37-16 37-23Z" fill={v("nose")} />
        <path d="M45-14C44-6 36-3 28-6" fill="none" stroke={v("line")} strokeWidth="2.2" strokeLinecap="round" />
        <path data-a="tongue" d="M31-5C32 6 42 7 42-6Z" fill={v("tongue")} stroke={v("line")} strokeWidth="2" />
        <g data-a="awake"><ellipse cx="18" cy="-24" rx="3.8" ry="5" fill={v("eye")} /><circle cx="19.4" cy="-26" r="1.6" fill={v("shine")} /></g>
        <path data-a="asleep" d="M12-23C15-19 21-19 24-23" fill="none" stroke={v("line")} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M14-34C17-36 21-36 23-34" fill="none" stroke={v("dogDark")} strokeWidth="2.4" strokeLinecap="round" />
        <g data-a="ear"><path d="M-6-42C-24-42-32-24-26-6C-22 2-10-2-8-14C-6-24-2-32 4-40Z" fill={v("dogDark")} {...line} /></g>
        <path d="M-19-10C-14 2-4 6 4 4" fill="none" stroke={v("scarf")} strokeWidth="6" strokeLinecap="round" />
        <circle cx="0" cy="8" r="4.4" fill={v("gold")} stroke={v("line")} strokeWidth="2" />
      </g>
    </>
  );
}

export function Bird() {
  return (
    <g data-a="flip">
      <path d="M-14-10L-31-5L-29-13Z" fill={v("birdDark")} stroke={v("line")} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-5-3V4M2-3V4M-8 4H-2M-1 4H6" stroke={v("beak")} strokeWidth="2" strokeLinecap="round" />
      <path d="M-18-9C-18-23-2-27 5-20C12-12 8-1-3-1C-11-1-18-3-18-9Z" fill={v("bird")} stroke={v("line")} strokeWidth="2.4" />
      <path d="M8-13C9-4 2-1-4-2C-5-8 0-14 8-13Z" fill={v("birdLight")} />
      <g data-a="head"><path d="M-6-20C-7-33 12-36 14-23C15-14-3-12-6-20Z" fill={v("bird")} stroke={v("line")} strokeWidth="2.4" /><path d="M13-25L22-21L13-19Z" fill={v("beak")} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" /><g className="n-open"><circle cx="6.5" cy="-24.5" r="2.3" fill={v("eye")} /><circle cx="7.2" cy="-25.3" r=".9" fill={v("shine")} /></g><path className="n-shut" d="M3.6-25C5-22.6 8-22.6 9.4-25" fill="none" stroke={v("line")} strokeWidth="1.8" strokeLinecap="round" /></g>
      <g data-a="wing"><path d="M-3-17C-14-20-24-12-26-6C-16-4-5-6-1-12Z" fill={v("birdDark")} stroke={v("line")} strokeWidth="2.2" strokeLinejoin="round" /></g>
    </g>
  );
}

export function Owl() {
  return (
    <>
      <path d="M-17 0C-23-18-18-41 0-41C18-41 23-18 17 0C9 5-9 5-17 0Z" fill={v("owl")} {...line} strokeWidth="2.6" />
      <path d="M-15-34L-17-47L-5-41ZM15-34L17-47L5-41Z" fill={v("owlDark")} {...line} strokeWidth="2.4" />
      <path d="M-9-1C-13-13-7-19 0-19C7-19 13-13 9-1C4 2-4 2-9-1Z" fill={v("owlLight")} />
      <path d="M-5-13L-2-11L1-13L4-11M-6-8L-3-6L0-8L3-6L6-8" fill="none" stroke={v("owlDark")} strokeWidth="1.6" />
      <circle cx="-7" cy="-29" r="8" fill={v("owlLight")} stroke={v("line")} strokeWidth="2" /><circle cx="7" cy="-29" r="8" fill={v("owlLight")} stroke={v("line")} strokeWidth="2" />
      <g className="w-owl-eyes"><circle cx="-7" cy="-29" r="4.6" fill={v("eye")} /><circle cx="7" cy="-29" r="4.6" fill={v("eye")} /><circle cx="-5.5" cy="-31" r="1.6" fill={v("shine")} /><circle cx="8.5" cy="-31" r="1.6" fill={v("shine")} /></g>
      <path d="M-2.5-26L0-20L2.5-26Z" fill={v("beak")} stroke={v("line")} strokeWidth="1.6" />
      <path d="M-17-24C-26-14-23 0-15 2C-12-6-13-16-17-24ZM17-24C26-14 23 0 15 2C12-6 13-16 17-24Z" fill={v("owlDark")} {...line} strokeWidth="2.4" />
    </>
  );
}

export function Rabbit() {
  return (
    <g data-a="flip">
      <circle cx="-25" cy="-13" r="7" fill={v("rabbitLight")} stroke={v("line")} strokeWidth="2.2" />
      <path d="M-24 0C-30-19-14-31 2-26C14-22 20-10 15 0Z" fill={v("rabbit")} {...line} strokeWidth="2.6" />
      <path d="M-19 0C-23-13-10-19-2-13C3-8 1 0-3 1Z" fill={v("rabbit")} stroke={v("line")} strokeWidth="2.2" /><path d="M4 1C4-6 16-7 21-2C22 1 19 2 16 2Z" fill={v("rabbitLight")} stroke={v("line")} strokeWidth="2.2" />
      <g data-a="ear"><path d="M9-36C-2-46-9-61-4-68C6-64 14-50 15-38Z" fill={v("rabbitDark")} stroke={v("line")} strokeWidth="2.4" /><path d="M15-37C11-50 14-66 21-69C27-60 25-46 21-36Z" fill={v("rabbit")} stroke={v("line")} strokeWidth="2.4" /><path d="M18-42C17-51 18-58 20-61" stroke={v("petalDark")} strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      <path d="M2-24C1-38 14-42 23-37C32-32 34-22 26-17C16-13 4-15 2-24Z" fill={v("rabbit")} {...line} strokeWidth="2.6" />
      <g className="n-open"><circle cx="19" cy="-29" r="2.8" fill={v("eye")} /><circle cx="19.9" cy="-30" r="1.1" fill={v("shine")} /></g><path className="n-shut" d="M15.6-30C17-27 21-27 22.4-30" fill="none" stroke={v("line")} strokeWidth="2.2" strokeLinecap="round" /><path d="M30-27L27-25.5L30-24" fill={v("petalDark")} stroke={v("line")} strokeWidth="1.4" />
      <ellipse cx="21" cy="-20" rx="5" ry="3" fill={v("rabbitLight")} />
    </g>
  );
}

export function Butterfly({ colour }: { colour: "wingA" | "wingB" | "wingC" | "page" }) {
  const wing = <path d="M0 0C5-15 19-16 18-6C17 0 9 1 3 1C11 2 13 11 7 12C2 12 0 5 0 0Z" fill={v(colour)} stroke={v("line")} strokeWidth="1.8" strokeLinejoin="round" />;
  return (
    <g transform="rotate(14)">
      <g className="w-flap">{wing}</g><g transform="scale(-1 1)"><g className="w-flap">{wing}</g></g>
      <path d="M0-5V8M0-5L-4-11M0-5L4-11" stroke={v("line")} strokeWidth="2" strokeLinecap="round" fill="none" />
    </g>
  );
}
