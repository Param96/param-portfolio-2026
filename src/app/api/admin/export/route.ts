import { type NextRequest } from "next/server";
import { note } from "@/lib/cms/audit";
import { administrator } from "@/lib/cms/gate";
import { allowed } from "@/lib/cms/limits";
import { fromHere } from "@/lib/cms/sameSite";
import { listed } from "@/lib/cms/media";
import { load } from "@/lib/cms/store";

export const dynamic = "force-dynamic";
/** Everything the CMS holds, drafts, archive and the picture list included, as one file to keep. */
export async function POST(request: NextRequest) {
  const admin = await administrator();
  if (!admin) return new Response("Not allowed.", { status: 401 });
  if (!fromHere(request)) return new Response("Not allowed from another site.", { status: 403 });
  if (!(await allowed(admin, "export"))) return new Response("Wait a moment, then try again.", { status: 429 });
  try {
    const [desk, pictures] = await Promise.all([load(), listed()]), at = new Date().toISOString();
    await note(admin, "download backup");
    return new Response(JSON.stringify({ at, ...desk, pictures }, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="portfolio-backup-${at.slice(0, 10)}.json"`, "Cache-Control": "no-store" } });
  } catch { return new Response("The content could not be read just now.", { status: 502 }); }
}
