import { timingSafeEqual } from "node:crypto";
import { loadAll, moved } from "@/lib/cms/archive";
import { note } from "@/lib/cms/audit";
import { connected } from "@/lib/cms/db";
import { listed } from "@/lib/cms/media";
import { storage } from "@/lib/cms/storage";

export const dynamic = "force-dynamic";
/** Vercel calls this once a day (vercel.json) with CRON_SECRET, a secret only it and the site know. */
function known(request: Request) {
  const secret = process.env.CRON_SECRET ?? "", told = Buffer.from(request.headers.get("authorization") ?? ""), wanted = Buffer.from(`Bearer ${secret}`);
  return secret.length >= 16 && told.length === wanted.length && timingSafeEqual(told, wanted);
}
/** Keeps every word, drafts included, and the list of pictures, in private storage: one copy for each of the last 31 days, and one for each month of the year. */
export async function GET(request: Request) {
  if (!known(request)) return new Response("Not allowed.", { status: 401 });
  const shelf = storage();
  if (!shelf || !connected()) return new Response("Not connected.", { status: 503 });
  try {
    if (!(await moved())) return new Response("Nothing to keep yet.", { status: 503 });
    const now = new Date().toISOString(), data = Buffer.from(JSON.stringify({ at: now, ...(await loadAll()), pictures: await listed() }));
    await shelf.put(`backups/day-${now.slice(8, 10)}.json`, data, "application/json"); await shelf.put(`backups/month-${now.slice(5, 7)}.json`, data, "application/json");
    await note("cron", "daily backup");
    return new Response("Kept.", { headers: { "Cache-Control": "no-store" } });
  } catch (error) { console.error("The daily backup failed.", error instanceof Error ? error.message : ""); return new Response("It could not be kept.", { status: 502 }); }
}
