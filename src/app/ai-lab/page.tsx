import { worldColourCss } from "@/world/colours";
import Grove from "@/world/nexus/Grove";
import Laboratory from "@/world/nexus/Laboratory";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/castle/leaving.css";
import "@/world/library/reading.css";
import "@/world/nexus/nexus.css";
import "@/world/nexus/machines.css";
import "@/world/nexus/workshop.css";
import { readLogbook } from "@/content/published";

import { Metadata } from "next";

import { generateBreadcrumbJsonLd, generateCollectionPageJsonLd, pageMetadata, descriptionOf } from "@/lib/seo";

const DESCRIPTION = descriptionOf("ai-lab");
export const metadata: Metadata = pageMetadata({ title: "AI Lab", description: DESCRIPTION, path: "/ai-lab", image: "ai-lab" });

/** Looked at again every minute, for a note dated to appear later. */
export const revalidate = 60;

export default async function AILabPage() {
  return (
    <div className="world j-journey x-nexus relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            generateCollectionPageJsonLd({ name: "AI Lab by Param Patel", description: DESCRIPTION, url: "/ai-lab" }),
            generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "AI Lab", href: "/ai-lab" }]),
          ]),
        }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Grove />
      <Laboratory log={await readLogbook()} />
    </div>
  );
}
