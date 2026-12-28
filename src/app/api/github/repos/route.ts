import { NextResponse } from "next/server";
import { getArchive } from "@/lib/github/fetch";

export const revalidate = 3600;

/** Every public repository, as the Builder's Archives show them. `saved` is true when GitHub could not be reached. */
export async function GET() {
  const { repositories, asOf, saved } = await getArchive();
  return NextResponse.json({ success: true, data: repositories, asOf: asOf.repositories, saved: saved.repositories });
}
