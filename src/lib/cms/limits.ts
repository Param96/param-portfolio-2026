import "server-only";
import { connected, db } from "./db";

/** How often one administrator may do something. A stolen session should not be able to empty the site in a second. */
export const LIMITS = { change: 60, picture: 120, export: 10 } as const;
const SECONDS = 60, counted = new Map<string, { start: number; count: number }>();

/** Counted in the database, where every copy of the site sees it. Without one, or if it is down, each copy counts for itself. */
export async function allowed(who: string, bucket: keyof typeof LIMITS, now = Date.now()): Promise<boolean> {
  const start = Math.floor(now / 1000 / SECONDS) * SECONDS, most = LIMITS[bucket];
  if (connected()) {
    try {
      const [{ count }] = await db()`insert into rate_limits (who, bucket, start, count) values (${who}, ${bucket}, to_timestamp(${start}), 1) on conflict (who, bucket, start) do update set count = rate_limits.count + 1 returning count`;
      if (count === 1) await db()`delete from rate_limits where start < now() - interval '1 day'`;
      return count <= most;
    } catch { /* Counted here instead. */ }
  }
  const name = `${bucket}:${who}`, old = counted.get(name), count = old?.start === start ? old.count + 1 : 1;
  counted.set(name, { start, count });
  return count <= most;
}
