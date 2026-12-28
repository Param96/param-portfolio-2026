import { type NextRequest } from "next/server";
import { mayChange, say } from "@/lib/cms/answer";
import { administrator } from "@/lib/cms/gate";
import { describe, one, remove } from "@/lib/cms/media";

export const dynamic = "force-dynamic";
type Given = { params: Promise<{ id: string }> };
const idOf = async ({ params }: Given) => { const { id } = await params; return /^[0-9a-f-]{36}$/.test(id) ? id : "00000000-0000-0000-0000-000000000000"; };
const gone = () => say("That picture is no longer here.", 404);
const trouble = (error: unknown) => { console.error("A picture could not be reached.", error instanceof Error ? error.message : ""); return say("The media library could not be reached just now.", 502); };

/** One picture, with everywhere it is used. */
export async function GET(_: NextRequest, given: Given) {
  if (!(await administrator())) return say("Not allowed.", 401);
  try { const item = await one(await idOf(given)); return item ? say("", 200, { item }) : gone(); } catch (error) { return trouble(error); }
}
/** Its name, and the description and caption offered when it is chosen. */
export async function PATCH(request: NextRequest, given: Given) {
  const { admin, no } = await mayChange(request, "change");
  if (no) return no;
  const told = (await request.json().catch(() => null)) as Record<string, unknown> | null, text = (name: string, most: number) => (typeof told?.[name] === "string" ? (told[name] as string).trim().slice(0, most) : "");
  const words = { name: text("name", 160), alt: text("alt", 400), caption: text("caption", 300) };
  if (!words.name) return say("Give it a name.", 400);
  if (Object.values(words).some((one) => one.includes("\u2014"))) return say("It contains a long dash. Use a comma, a colon or a full stop instead.", 400);
  try { return (await describe(await idOf(given), words, admin)) ? say("Saved.", 200) : gone(); } catch (error) { return trouble(error); }
}
export async function DELETE(request: NextRequest, given: Given) {
  const { admin, no } = await mayChange(request, "change");
  if (no) return no;
  try {
    const done = await remove(await idOf(given), admin);
    return done === "gone" ? gone() : done === "in use" ? say("It is in use, so it was not deleted. Take it out of the places listed first.", 409) : say("Deleted for good.", 200);
  } catch (error) { return trouble(error); }
}
