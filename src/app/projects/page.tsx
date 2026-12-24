import { Metadata } from "next";
import { projects } from "@/content/projects";
import EvolvingSystemsList from "@/components/EvolvingSystemsList";
import { ProjectsHero } from "@/components/hero/meadow/ClientHeroes";

import { DEFAULT_SOCIAL_IMAGE, generateCollectionPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Projects — AI, Machine Learning & Software",
  description:
    "AI, machine learning and software projects by Param Patel, with how each one works and how finished it is.",
  alternates: {
    canonical: "/projects",
  },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE],
    type: "website",
    locale: "en_US",
    siteName: "Param Patel",
    title: "Projects — AI, Machine Learning & Software | Param Patel",
    description:
      "AI, machine learning and software projects by Param Patel, with how each one works and how finished it is.",
    url: "/projects",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@param_230",
    title: "Projects — AI, Machine Learning & Software | Param Patel",
    description:
      "AI, machine learning and software projects by Param Patel, with how each one works and how finished it is.",
  },
};

export default function ProjectsPage() {
  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] overflow-x-hidden selection:bg-[var(--amber)] selection:text-bg-main font-inter transition-colors duration-1000 ease-in-out">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateCollectionPageJsonLd({
              name: "Projects — Param Patel",
              description: "AI, machine learning and software projects by Param Patel, with how each one works and how finished it is.",
              url: "/projects",
            })
          ),
        }}
      />
      {/* 3D Immersive Hero */}
      <ProjectsHero />

      {/* Projects */}
      <EvolvingSystemsList projects={projects} />
    </div>
  );
}
