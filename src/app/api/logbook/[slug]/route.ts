import { NextResponse } from "next/server";
import { relatives } from "@/content/logbook";
import { readEntry, readLogbook } from "@/content/published";

/** One whole entry, with the notes it is tied to. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const entry = await readEntry(slug);
    if (!entry) return NextResponse.json({ message: "There is no such note." }, { status: 404 });
    return NextResponse.json({ entry, ties: relatives(await readLogbook(), entry) }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("A logbook entry could not be read.", error instanceof Error ? error.message : "");
    return NextResponse.json({ message: "The note could not be read." }, { status: 502 });
  }
}
