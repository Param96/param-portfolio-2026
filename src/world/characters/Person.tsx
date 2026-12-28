import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { v, type Colour } from "../colours";
import { solve, type Pose } from "./rig";
import { Snack } from "./slumber";

export interface Look {
  skin: Colour; skinShade: Colour;
  /** Gauntlets. Bare hands if left out. */
  glove?: Colour;
  sleeve: Colour; sleeveShade: Colour;
  legs: Colour; shoe: Colour; shoeLight: Colour;
  scarf?: boolean;
  hairBack: ReactNode; hairFront: ReactNode;
  body: ReactNode; behind?: ReactNode; faceExtra?: ReactNode;
  prop?: ReactNode; propOver?: ReactNode;
  lashes?: boolean;
}

const LINE = v("line");

function Limb({ part, width, fill, shade, line }: { part: string; width: number; fill: string; shade?: string; line?: number }) {
  const common = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <>
      <path data-p={part} {...common} stroke={LINE} strokeWidth={width + (line ?? 6)} />
      <path data-p={part} {...common} stroke={shade ?? fill} strokeWidth={width} />
      <path data-p={part} {...common} stroke={fill} strokeWidth={width * 0.62} transform="translate(-1.4 -1)" />
    </>
  );
}

function Shoe({ part, look }: { part: string; look: Look }) {
  return (
    <g data-p={part}>
      <path d="M-9-11C-10-3-10 4-9 9C-3 11 13 11 20 10C23 9 22 2 15 0C9-2 8-6 8-11C3-13-5-13-9-11Z" fill={v(look.shoe)} stroke={LINE} strokeWidth="3" strokeLinejoin="round" />
      <path d="M-9 6.5C0 8.5 12 8.5 21 7" fill="none" stroke={LINE} strokeWidth="1.6" />
      <path d="M-5-8C-1-6 3-6 6-8M-1-3L7-4" fill="none" stroke={v(look.shoeLight)} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

function Hand({ part, look }: { part: string; look: Look }) {
  return (
    <g data-p={part}>
      <path d="M-6-3C-7-8 5-9 7-3C9 0 7 7 1 7.5C-5 8-7 3-6-3Z" fill={v(look.glove ?? look.skin)} stroke={LINE} strokeWidth="2.6" />
      <path d="M2-2C5-1 6 1 5 3" fill="none" stroke={v(look.glove ? "plateDark" : look.skinShade)} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function Eye({ x, lashes }: { x: number; lashes?: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse rx="5.7" ry="8.4" fill={v("eye")} />
      <ellipse cy="3.6" rx="3.7" ry="3.6" fill={v("hairExplorer")} opacity=".45" />
      <circle cx="1.9" cy="-3.4" r="2.6" fill={v("shine")} />
      <circle cx="-1.8" cy="2.6" r="1.1" fill={v("shine")} opacity=".8" />
      <path d={lashes ? "M-7-4C-4-10 4-10 6.5-5M-7-4L-10-6M-5.6-7L-8-10" : "M-6-5C-3-9 3-9 6-5"} fill="none" stroke={LINE} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

const HEAD = "M-41-42C-43-76 42-78 43-41C44-15 25-1 3-1C-22-1-40-15-41-42Z";

/** Draws one puppet in its starting pose; `animate` moves the `data-p` parts. */
export function Person({ look, pose }: { look: Look; pose: Pose }) {
  const markup = (
    <>
      <Limb part="armB" width={11.5} fill={v(look.sleeveShade)} />
      <Hand part="handB" look={look} />
      <Limb part="legB" width={14} fill={v(look.legs)} />
      <Shoe part="shoeB" look={look} />
      <g data-p="torso">{look.behind}</g>
      <Limb part="legA" width={14.5} fill={v(look.legs)} />
      <Shoe part="shoeA" look={look} />
      <g data-p="torso">
        <g data-p="chest">{look.body}</g>
      </g>
      <g data-p="head">
        <g data-p="hairBack">{look.hairBack}</g>
        <path d={HEAD} fill={v(look.skin)} stroke={LINE} strokeWidth="3.2" />
        <path d="M-40-34C-38-14-22-3 3-3C24-3 40-16 42-34C38-20 24-12 4-12C-18-12-34-20-40-34Z" fill={v(look.skinShade)} opacity=".45" />
        <g data-p="face">
          <ellipse cx="-24" cy="-18" rx="7" ry="4.2" fill={v("blush")} opacity=".42" />
          <ellipse cx="24" cy="-18" rx="7" ry="4.2" fill={v("blush")} opacity=".42" />
          <g data-p="eyes"><Eye x={-15} lashes={look.lashes} /><Eye x={15} lashes={look.lashes} /></g>
          <path d="M1-24C4-22 4-20 1-19.5" fill="none" stroke={v(look.skinShade)} strokeWidth="2.4" strokeLinecap="round" />
          <path data-p="mouth" fill={v("mouth")} stroke={LINE} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path data-p="browA" d="M-6 1C-3-2 3-2 6 0" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
          <path data-p="browB" d="M-6 0C-3-2 3-2 6 1" fill="none" stroke={LINE} strokeWidth="3" strokeLinecap="round" />
          {look.faceExtra}
        </g>
        <g data-p="hairFront">{look.hairFront}</g>
      </g>
      {look.scarf && (
        <g data-p="torso">
          {(["tailB", "tailA"] as const).map((part) => (
            <g key={part}>
              <path data-p={part} fill="none" stroke={LINE} strokeWidth="16" strokeLinecap="butt" />
              <path data-p={part} fill="none" stroke={v(part === "tailB" ? "scarfDark" : "scarf")} strokeWidth="10.5" strokeLinecap="butt" />
              <path data-p={part} fill="none" stroke={v("scarfDark")} strokeWidth="10.5" strokeDasharray="2.4 8" opacity=".55" />
            </g>
          ))}
          <path d="M-22-56C-24-66-12-70 2-69C16-70 25-65 23-56C21-47 10-45 0-45C-11-45-20-47-22-56Z" fill={v("scarf")} stroke={LINE} strokeWidth="3" />
          <path d="M-17-58C-6-52 9-52 19-59M-19-52C-7-47 8-47 20-53" fill="none" stroke={v("scarfDark")} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {look.prop && (
        <g data-p="prop">{look.prop}<g data-p="page"><path d="M0-19C8-27 18-27 25-24V-4C17-7 8-6 0 0Z" fill={v("page")} stroke={LINE} strokeWidth="1.6" /></g></g>
      )}
      <g data-p="handB"><Snack /></g>
      <Limb part="armA" width={12} fill={v(look.sleeve)} shade={v(look.sleeveShade)} />
      <Hand part="handA" look={look} />
      {look.propOver && <g data-p="handA">{look.propOver}</g>}
    </>
  );
  // Server-rendered in the starting pose, so there is a picture before any script runs.
  return <PosedParts attributes={solve(pose, 0)}>{markup}</PosedParts>;
}

function PosedParts({ attributes, children }: { attributes: ReturnType<typeof solve>; children: ReactNode }): ReactNode {
  const expand = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (!isValidElement(child)) return child;
      const element = child as ReactElement<Record<string, unknown> & { children?: ReactNode }>;
      if (typeof element.type === "function") {
        return expand((element.type as (props: unknown) => ReactNode)(element.props));
      }
      const part = element.props["data-p"] as string | undefined;
      const own = part ? attributes[part] : undefined;
      return cloneElement(element, own, element.props.children ? expand(element.props.children) : undefined);
    });
  return expand(children);
}

/** Returns a function that applies a solved pose to the drawn parts. */
export function bindPerson(root: SVGElement): (pose: Pose, time: number, wind?: number) => void {
  const parts = Array.from(root.querySelectorAll<SVGElement>("[data-p]"), (node) => [node, node.dataset.p ?? ""] as const);
  return (pose, time, wind) => {
    const attributes = solve(pose, time, wind);
    for (const [node, part] of parts) {
      const next = attributes[part];
      for (const name in next) node.setAttribute(name, next[name]);
    }
  };
}
