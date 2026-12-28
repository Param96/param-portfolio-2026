import { type NextRequest } from "next/server";
import { mayChange, refresh, say } from "@/lib/cms/answer";
import { earlierHere } from "@/lib/cms/archive";
import { find, versionOf, type Act, type Order } from "@/lib/cms/desk";
import { administrator } from "@/lib/cms/gate";
import { kindOf } from "@/lib/cms/kinds";
import { carryOutAndCopy } from "@/lib/cms/store";

export const dynamic = "force-dynamic";
const ACTS: readonly Act[] = ["save", "publish", "unpublish", "discard", "up", "down", "archive", "restore", "delete"];
const trouble = (error: unknown) => {
  console.error("The content could not be reached.", error instanceof Error ? error.message : "");
  return say("It could not be saved or read just now. Your words are still in this window.", 502);
};

/** Earlier versions of one entry: ?kind= &key= */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  if (!(await administrator())) return say("Not allowed.", 401);
  const kind = kindOf(searchParams.get("kind") ?? ""), key = searchParams.get("key") ?? "";
  if (!kind || !key) return say("There is nothing of that kind here.", 404);
  try { return say("", 200, { earlier: await earlierHere(kind.id, key) }); } catch (error) { return trouble(error); }
}

export async function POST(request: NextRequest) {
  const { admin, no } = await mayChange(request, "change");
  if (no) return no;
  const text = await request.text();
  if (text.length > 1_000_000) return say("This is too long to save.", 413);
  let order: Order;
  try { order = JSON.parse(text) as Order; } catch { return say("That could not be read.", 400); }
  if (typeof order?.kind !== "string" || typeof order.key !== "string" || !ACTS.includes(order.act)) return say("That could not be read.", 400);
  try {
    const { done, desk } = await carryOutAndCopy(order, admin);
    if (done.ok === false) return say(done.message, done.status, { problems: done.problems });
    const after = order.act === "delete" ? null : find(desk, kindOf(order.kind)!, done.key).now;
    return say(done.message + (await refresh(done.kinds)), 200, { key: done.key, entry: after, version: versionOf(after) });
  } catch (error) { return trouble(error); }
}
