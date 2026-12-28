import { nowAt } from "@/lib/cms/media";
import { storage } from "@/lib/cms/storage";

export const dynamic = "force-dynamic";
/** A picture from the media library. Its name cannot be guessed and never means another picture, so it can be kept for good. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params, gone = () => new Response("There is no such picture.", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  if (!/^[a-z0-9][a-z0-9-]{0,120}\.webp$/.test(name)) return gone();
  try {
    const data = await storage()?.get(`media/${name}`);
    if (data) return new Response(new Uint8Array(data), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable" } });
    const now = await nowAt(`media/${name}`).catch(() => null);
    return now ? new Response(null, { status: 307, headers: { Location: `/${now}`, "Cache-Control": "public, max-age=300" } }) : gone();
  } catch { return new Response("The picture could not be fetched just now.", { status: 503, headers: { "Cache-Control": "no-store" } }); }
}
