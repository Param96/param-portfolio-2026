import type { CSSProperties, ReactNode } from "react";
import { Light, type LightKind } from "../environment/lights";

type Spot = readonly [x: number, y: number, scale?: number];

/** Puts someone who draws themselves (a person, the cat, a light) at a point in the picture: `at` on wide screens, `tall` on narrow ones. */
export function Stand({ at, tall, className = "", children }: { at: Spot; tall: Spot; className?: string; children: ReactNode }) {
  const style = { "--dx": at[0], "--dy": at[1], "--ds": at[2] ?? 1, "--do": "50%", "--mx": tall[0], "--my": tall[1], "--ms": tall[2] ?? 1, "--mo": "50%" } as CSSProperties;
  return <div className={`w-at c-stand ${className}`} style={style}>{children}</div>;
}
export const lamp = (kind: LightKind, at: Spot, tall: Spot, after: number) => <Stand key={`${kind} ${at[0]}`} at={at} tall={tall}><Light kind={kind} x="0" y="0" after={after} /></Stand>;
export const Smoke = () => <>{[0, 1, 2, 3].map((i) => <circle key={i} className="w-smoke" style={{ animationDelay: `${i * -1.75}s` }} r="9" />)}</>;
