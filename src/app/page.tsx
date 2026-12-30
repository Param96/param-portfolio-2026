import { Metadata } from "next";
import { pageMetadata, PROFILE_PAGE_JSONLD, SITE_TITLE, WEBSITE_JSONLD } from "@/lib/seo";

import HomeHero from "@/world/home/HomeHero";
import { worldColourCss } from "@/world/colours";
import About from "@/world/journey/About";
import Fair from "@/world/journey/Fair";
import FieldStation from "@/world/journey/FieldStation";
import Milestones from "@/world/journey/Milestones";
import PostOffice from "@/world/journey/PostOffice";
import { Crossing } from "@/world/journey/scenery";
import Schoolhouse from "@/world/journey/Schoolhouse";
import SkillTree from "@/world/journey/SkillTree";
import Workshop from "@/world/journey/Workshop";
import Kingdom from "@/world/kingdom/Kingdom";
import "@/world/journey/journey.css";
import { BIO } from "@/content/profile";

export const metadata: Metadata = pageMetadata({ title: SITE_TITLE, description: BIO, path: "/" });

export default function Home() {
  const websiteJsonLd = [WEBSITE_JSONLD, PROFILE_PAGE_JSONLD];

  return (
    <div className="world j-journey j-path relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <HomeHero />
      <About />
      <Kingdom />
      <Crossing over="hedge" />
      <Milestones />
      <Schoolhouse />
      <Crossing over="stream" />
      <SkillTree />
      <Workshop />
      <Crossing over="hedge" fox />
      <FieldStation />
      <Fair />
      <Crossing over="stream" bridge />
      <PostOffice />
    </div>
  );
}
