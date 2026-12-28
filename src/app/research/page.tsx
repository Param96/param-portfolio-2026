import { Metadata } from "next";
import { generateBreadcrumbJsonLd, generateCollectionPageJsonLd, pageMetadata, descriptionOf } from "@/lib/seo";
import { readLetters, readReports } from "@/content/published";
import { worldColourCss } from "@/world/colours";
import Halls from "@/world/library/Halls";
import Nave from "@/world/library/Nave";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/library/library.css";
import "@/world/library/reading.css";

const DESCRIPTION = descriptionOf("research");
export const metadata: Metadata = pageMetadata({ title: "Research", description: DESCRIPTION, path: "/research", image: "research" });

export const revalidate = 60;

export default async function ResearchPage() {
  return (
    <div className="world j-journey l-library relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            generateCollectionPageJsonLd({ name: "Research by Param Patel", description: DESCRIPTION, url: "/research" }),
            generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Research", href: "/research" }]),
          ]),
        }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Nave />
      <Halls articles={await readReports()} notes={await readLetters()} />
    </div>
  );
}
