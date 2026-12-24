import { Metadata } from "next";
import { sanityFetch } from "@/sanity/lib/live";
import { HOMEPAGE_QUERY } from "@/sanity/lib/queries";
import ModuleRenderer from "@/components/cms/ModuleRenderer";
import { DEFAULT_SOCIAL_IMAGE, WEBSITE_JSONLD } from "@/lib/seo";

import TheClearingHero from "@/components/hero/TheClearingHero";
import FounderIntro from "@/components/FounderIntro";
import CurrentExperiments from "@/components/CurrentExperiments";
import SystemsGrowthArchitecture from "@/components/SystemsGrowthArchitecture";
import ResearchSystems from "@/components/ResearchSystems";
import Experience from "@/components/Experience";
import { BIO, HEADLINE } from "@/content/profile";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE],
    type: "website",
    locale: "en_US",
    siteName: "Param Patel",
    url: "/",
    title: `Param Patel — ${HEADLINE}`,
    description: BIO,
  },
};

export const revalidate = 60;

export default async function Home() {
  const { data } = await sanityFetch({ query: HOMEPAGE_QUERY });
  const page = data as any;

  const websiteJsonLd = WEBSITE_JSONLD;

  // If we have CMS modules, render them dynamically
  if (page?.modules && page.modules.length > 0) {
    return (
      <div className="relative">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <ModuleRenderer modules={page.modules} />
      </div>
    );
  }

  // Fallback to the original hardcoded layout if no CMS data exists
  return (
    <div className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      {/* HERO SECTION */}
      <TheClearingHero />

      {/* SECTION 2: Founder Intro */}
      <FounderIntro />

      {/* SECTION 3: Experience & Education */}
      <Experience />

      {/* SECTION 4: Current Experiments */}
      <CurrentExperiments />

      {/* SECTION 5: Systems Growth Architecture & Certifications */}
      <SystemsGrowthArchitecture />

      {/* SECTION 6: Research & Systems */}
      <ResearchSystems />
    </div>
  );
}
