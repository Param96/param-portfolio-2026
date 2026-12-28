import { type NextRequest } from "next/server";
import { mayChange, say } from "@/lib/cms/answer";
import { administrator } from "@/lib/cms/gate";
import { arrived, keepOriginal, MOST_ORIGINAL, originalOf, OWN_ORIGINAL } from "@/lib/cms/media";
import { slugFrom } from "@/lib/cms/kinds";
import { storage } from "@/lib/cms/storage";

export const dynamic = "force-dynamic";
type Given = { params: Promise<{ id: string }> };

/** Downloads the original, for an administrator only. It may still say where it was taken. */
export async function GET(_: NextRequest, { params }: Given) {
  if (!(await administrator())) return say("Not allowed.", 401);
  const { id } = await params, held = /^[0-9a-f-]{36}$/.test(id) ? await originalOf(id).catch(() => null) : null, shelf = storage();
  if (!held?.original || !shelf) return say("The original was not kept.", 404);
  const name = `${slugFrom(held.name) || "original"}.${held.original.split(".").pop()}`;
  if (shelf.link) return new Response(null, { status: 302, headers: { Location: await shelf.link(held.original, name), "Cache-Control": "no-store" } });
  const data = await shelf.get(held.original);
  return data ? new Response(new Uint8Array(data), { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } }) : say("The original was not found.", 404);
}
/** Looks at an original that has arrived, and notes it: ?key=. While working on this computer the file itself is sent here too. */
export async function PUT(request: NextRequest, { params }: Given) {
  const { no } = await mayChange(request, "picture");
  if (no) return no;
  const { id } = await params, key = request.nextUrl.searchParams.get("key") ?? "", shelf = storage();
  if (!shelf || !/^[0-9a-f-]{36}$/.test(id) || !OWN_ORIGINAL(id, key)) return say("That could not be read.", 400);
  if (Number(request.headers.get("content-length")) > MOST_ORIGINAL) return say("The original is too large.", 413);
  try {
    if (!shelf.sign) { const data = Buffer.from(await request.arrayBuffer()); if (data.length > MOST_ORIGINAL) return say("The original is too large.", 413); await shelf.put(key, data, "application/octet-stream"); }
    if (!(await arrived(key, shelf))) return say("The original did not arrive as a picture, so it was not kept.", 400);
    return (await keepOriginal(id, key)) ? say("The original is kept, in private.", 200) : say("That picture is no longer here.", 404);
  } catch (error) { console.error("An original could not be kept.", error instanceof Error ? error.message : ""); return say("The original could not be kept just now.", 502); }
}
