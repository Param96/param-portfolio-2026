import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { worldColourCss } from "@/world/colours";
import FieldStation from "@/world/journey/FieldStation";
import SkillTree from "@/world/journey/SkillTree";
import Workshop from "@/world/journey/Workshop";
import MusicBox from "@/world/sound/MusicBox";
import "@/world/world.css";
import "@/world/journey/journey.css";

export const metadata: Metadata = { title: "Prototype", robots: { index: false, follow: false } };

/**
 * The homepage's interactive pieces on their own, for testing on this computer.
 * A 404 unless the server was started with WORLD_PROTOTYPE=1.
 */
export default async function PrototypePage() {
  await connection();
  if (process.env.WORLD_PROTOTYPE !== "1") notFound();
  return (
    <div className="world j-journey relative">
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <SkillTree />
      <Workshop />
      <FieldStation />
      <MusicBox realm="meadow" />
    </div>
  );
}
