import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { administrator } from "./gate";
import { kindOf } from "./kinds";
import { allowed, type LIMITS } from "./limits";
import { tagOf } from "./live";
import { fromHere } from "./sameSite";
import { place, rebuild } from "./store";

export const say = (message: string, status: number, more: object = {}) => NextResponse.json({ message, ...more }, { status, headers: { "Cache-Control": "no-store" } });
/** Asked before anything is changed: is this an administrator, on this site, not too often, and can it be saved? */
export async function mayChange(request: NextRequest, bucket: keyof typeof LIMITS): Promise<{ admin: string; no: null } | { admin: null; no: NextResponse }> {
  const no = (message: string, status: number) => ({ admin: null, no: say(message, status) }), admin = await administrator();
  if (!admin) return no("Not allowed.", 401);
  if (!fromHere(request)) return no("Not allowed from another site.", 403);
  if (!(await allowed(admin, bucket))) return no("That is a lot in one minute. Wait a moment, then try again.", 429);
  const where = await place();
  return where.canSave ? { admin, no: null } : no(where.about, 503);
}

const NOTE = { "not needed": "", started: " The site is being built again and will show it in a few minutes.", "by hand": " The live site shows it after its next deployment." };
/** Lets go of the pages that show these kinds, so the next visitor gets the new words. Returns what to tell the editor. */
export async function refresh(kinds: string[]): Promise<string> {
  for (const id of kinds) {
    const kind = kindOf(id)!;
    revalidateTag(tagOf(id), { expire: 0 });
    for (const route of new Set([kind.page.split("#")[0], ...(kind.routes ?? [])])) revalidatePath(route, route.includes("[") ? "page" : undefined);
  }
  return NOTE[await rebuild(kinds)];
}
