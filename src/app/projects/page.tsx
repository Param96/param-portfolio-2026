import { Metadata } from "next";
import { projects } from "@/content/projects";
import { getArchive } from "@/lib/github/fetch";
import Archives from "@/world/castle/archives/Archives";
import Chronicle from "@/world/castle/Chronicle";
import Courtyard from "@/world/castle/Courtyard";
import Hall from "@/world/castle/Hall";
import { worldColourCss } from "@/world/colours";
import "@/world/journey/journey.css";
import "@/world/castle/castle.css";
import "@/world/castle/archives/archives.css";
import "@/world/castle/leaving.css";

import { generateBreadcrumbJsonLd, generateCollectionPageJsonLd, generateProjectsJsonLd, pageMetadata, descriptionOf } from "@/lib/seo";

const DESCRIPTION = descriptionOf("projects");
export const metadata: Metadata = pageMetadata({ title: "Projects", description: DESCRIPTION, path: "/projects", image: "projects" });

/** GitHub is asked again every six hours. */
export const revalidate = 21600;

export default async function ProjectsPage() {
  const archive = await getArchive();
  return (
    <div className="world j-journey c-castle relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            generateCollectionPageJsonLd({ name: "Projects by Param Patel", description: DESCRIPTION, url: "/projects" }),
            generateBreadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Projects", href: "/projects" }]),
            generateProjectsJsonLd(projects),
          ]),
        }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <Courtyard />
      <Hall projects={projects} />
      <Archives archive={archive} />
      <Chronicle />
    </div>
  );
}
