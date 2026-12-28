import type { CSSProperties, ReactNode } from "react";

export interface Spot { x: number; y: number; s?: number; edge?: "left" | "middle" }

interface PlaceProps {
  at: Spot;
  /** Position in the portrait composition; omit to hide it there. */
  tall?: Spot;
  /** Drawing box: left, top, width, height around the ground point. */
  box: [number, number, number, number];
  actor?: string;
  className?: string;
  flip?: boolean;
  children: ReactNode;
  overlay?: ReactNode;
}

/** Puts a drawing at a point in the world, for both compositions. */
export default function Place({ at, tall, box, actor, className = "", flip, children, overlay }: PlaceProps) {
  const spot = (prefix: string, { x, y, s = 1, edge = "middle" }: Spot) => ({ [`--${prefix}x`]: x, [`--${prefix}y`]: y, [`--${prefix}s`]: s, [`--${prefix}o`]: edge === "left" ? "0%" : "50%" });
  const style = { ...spot("d", at), ...spot("m", tall ?? at), "--bx": box[0], "--by": box[1], "--bw": box[2], "--bh": box[3] } as CSSProperties;
  return (
    <div className={`w-at ${tall ? "" : "w-wide-only"} ${className}`} style={style}>
      <div data-actor={actor} className="w-actor">
        <svg viewBox={box.join(" ")} className={flip ? "w-flip" : undefined} aria-hidden="true">{children}</svg>
        {overlay}
      </div>
    </div>
  );
}
