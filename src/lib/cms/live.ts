import "server-only";
import { unstable_cache } from "next/cache";
import { connected, db } from "./db";
import type { Entry } from "./kinds";

export const tagOf = (kind: string) => `cms:${kind}`;
/** Only the published column is ever asked for, so a draft cannot reach a page by mistake. */
const read = async (kind: string) => {
  const sql = db();
  if (!(await sql`select 1 from switched_kinds limit 1`).length) return null;
  return (await sql<{ published: Entry }[]>`select published from entries where kind = ${kind} and published is not null and archived_at is null order by position, key`).map(({ published }) => published);
};
/**
 * What is published in the database, or null when the files in content/ are to be used. It is remembered until something
 * is published, so visitors do not keep the database awake. If it cannot be reached this throws, and Next.js goes on
 * serving the page it already has.
 */
export async function publishedIn(kind: string): Promise<Entry[] | null> {
  // The files were filled from the database just before the build.
  if (!connected() || process.env.NEXT_PHASE === "phase-production-build") return null;
  return unstable_cache(() => read(kind), ["cms", kind], { tags: [tagOf(kind)], revalidate: 6 * 3600 })();
}
