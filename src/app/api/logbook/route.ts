import { NextResponse, type NextRequest } from "next/server";
import { browse } from "@/content/logbook";
import { readLogbook } from "@/content/published";

const KEPT = { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } };

/** One page of the logbook: ?q= &category= &tag= &page= */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  const asked = (name: string) => (searchParams.get(name) ?? "").slice(0, 80);
  return NextResponse.json(browse(await readLogbook(), { q: asked("q"), category: asked("category"), tag: asked("tag"), page: Number(asked("page")) || 1 }), KEPT);
}
