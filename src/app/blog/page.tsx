import { Metadata } from "next";
import { generateBreadcrumbJsonLd, generateCollectionPageJsonLd, pageMetadata, descriptionOf } from "@/lib/seo";
import { readJournal, readShelves, readTravels } from "@/content/published";
import { worldColourCss } from "@/world/colours";
import Clearing from "@/world/haven/Clearing";
import Notebook from "@/world/haven/Notebook";
import Shelves from "@/world/haven/Shelves";
import Travels from "@/world/haven/Travels";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/castle/leaving.css";
import "@/world/haven/haven.css";

const DESCRIPTION = descriptionOf("blog");
export const metadata: Metadata = pageMetadata({ title: "Blog", description: DESCRIPTION, path: "/blog", image: "blog" });

/** Looked at again every minute, for anything dated to appear later. */
export const revalidate = 60;

export default async function BlogPage() {
  return (
    <div className="world j-journey h-woods relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            generateCollectionPageJsonLd({ name: "Blog by Param Patel", description: DESCRIPTION, url: "/blog" }),
            generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }]),
          ]),
        }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Clearing />
      <div className="h-under">
        <Shelves stories={await readShelves()} />
        <Travels cards={(await readTravels()).map(({ id, slug, title, destination, country, when, intro, note, count, cover, featured }) => ({ id, slug, title, destination, country, when, intro, note, count, cover, featured }))} />
        <Notebook leaves={await readJournal()} />
      </div>
    </div>
  );
}
