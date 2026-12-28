import { type NextRequest } from "next/server";
import { mayChange, refresh, say } from "@/lib/cms/answer";
import { administrator } from "@/lib/cms/gate";
import { add, browse, originalKey, replace } from "@/lib/cms/media";
import { storage } from "@/lib/cms/storage";
import { copy, load } from "@/lib/cms/store";
import { asPicture } from "@/lib/cms/webp";

export const dynamic = "force-dynamic";
/** Hosted sites turn away anything over 4.5 MB before it arrives here. */
const MOST = 4 * 1024 * 1024;
const trouble = (error: unknown) => { console.error("The media library could not be reached.", error instanceof Error ? error.message : ""); return say("The media library could not be reached just now.", 502); };

/** What is in the library: ?q= words, &unused=1, &page= */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  if (!(await administrator())) return say("Not allowed.", 401);
  try { return say("", 200, await browse({ words: searchParams.get("q")?.slice(0, 200), unused: searchParams.has("unused"), page: Number(searchParams.get("page")) || 0 })); } catch (error) { return trouble(error); }
}

/** Keeps one picture: ?name= and, to put it in the place of another, &replace= its id. &type= is what the original is, if it is to follow. */
export async function POST(request: NextRequest) {
  const { admin, no } = await mayChange(request, "picture");
  if (no) return no;
  if (!storage()) return say("There is nowhere to keep pictures yet. Health and activity says what is missing.", 503);
  if (Number(request.headers.get("content-length")) > MOST) return say("The picture is too large.", 413);
  const { searchParams } = request.nextUrl, name = (searchParams.get("name") ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, 160) || "Picture", instead = searchParams.get("replace"), type = searchParams.get("type") ?? "";
  const data = Buffer.from(await request.arrayBuffer());
  if (data.length > MOST) return say("The picture is too large.", 413);
  const picture = await asPicture(data);
  if (typeof picture === "string") return say(picture, 400);
  try {
    const coming = { ...picture, name, admin };
    const follow = async (id: string) => { const key = originalKey(id, type), shelf = storage()!; return key ? { key, to: shelf.sign ? await shelf.sign(key, type) : `/api/admin/media/${id}/original?key=${encodeURIComponent(key)}` } : null; };
    if (instead) {
      const done = /^[0-9a-f-]{36}$/.test(instead) ? await replace(instead, coming) : null;
      if (!done) return say("That picture is no longer here.", 404);
      if (done.kinds.length) await copy(await load(), done.kinds);
      return say(`Replaced everywhere it is used.${await refresh(done.kinds)}`, 200, { item: done.item, original: await follow(done.item.id) });
    }
    const { item, already } = await add(coming);
    return say(already ? "It was already in the library." : "Added to the library.", 200, { item, already, original: already ? null : await follow(item.id) });
  } catch (error) { return trouble(error); }
}
