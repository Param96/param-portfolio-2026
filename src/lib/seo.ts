/**
 * Central SEO Constants & Structured Data Helpers
 * Single source of truth for all SEO-related configuration across the portfolio.
 */

import type { Metadata } from "next";
import PAGES from "../../content/pages.json";
import SITE from "../../content/site.json";
import type { Project } from "../content/projects";
import { achievement, BIO, COLLEGE, researchInterests } from "../content/profile";

export const SITE_URL = "https://parampatel.in";
export const SITE_NAME = "Param Patel";
export const AUTHOR_NAME = "Param Patel";
export const AUTHOR_EMAIL = SITE.links.email;
export const SITE_TITLE = "Param Patel | The Unfolding Mind";

/** The pictures shown when a page is shared, painted by scripts/world/brand.mjs. */
const SOCIAL = {
  home: "a painted meadow with mountains behind it",
  projects: "the Inventor's Kingdom, a castle courtyard of workshops",
  research: "the Ancient Library, a hall of tall bookshelves",
  "ai-lab": "the Nexus, a glowing pool among old trees",
  blog: "the Storyteller's Haven, a clearing in the forest",
  contact: "the Signal, a messenger's outpost on a hill",
} as const;
export type SocialImage = keyof typeof SOCIAL;
type PageText = { description?: string; picture?: { src: string; alt: string; width?: number; height?: number } };
/** Descriptions and sharing pictures chosen in the admin area, under Search and sharing. */
const pageText = (name: string) => (PAGES as Record<string, PageText>)[name];
export const descriptionOf = (name: Exclude<SocialImage, "home">) => PAGES[name].description;
export const socialImage = (name: SocialImage) => {
  const own = pageText(name)?.picture;
  return own ? { url: own.src, width: own.width, height: own.height, alt: own.alt } : { url: `/social/${name}.jpg`, width: 1200, height: 630, alt: `Param Patel: ${SOCIAL[name]}` };
};
export const DEFAULT_SOCIAL_IMAGE = socialImage("home");

/** One page's metadata: the same words for search results and for shared links. */
export function pageMetadata({ title, description, path, image = "home", index = true }: { title: string; description: string; path: string; image?: SocialImage; index?: boolean }): Metadata {
  const shown = path === "/" ? title : `${title} | ${SITE_NAME}`;
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "en_US", siteName: SITE_NAME, url: path, title: shown, description, images: [socialImage(image)] },
    twitter: { card: "summary_large_image", creator: "@param_230", title: shown, description, images: [socialImage(image)] },
    ...(!index && { robots: { index: false, follow: false } }),
  };
}

export const SOCIAL_PROFILES = { github: SITE.links.github, linkedin: SITE.links.linkedin, instagram: SITE.links.instagram };

/**
 * Complete Person JSON-LD schema: used globally in the root layout.
 * Enriched for Google Knowledge Panel and E-E-A-T signals.
 */
export const PERSON_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: AUTHOR_NAME,
  url: SITE_URL,
  image: `${SITE_URL}/founder-portrait.webp`,
  description: BIO,
  jobTitle: "Computer Science student",
  knowsAbout: [
    ...researchInterests,
    "Software development",
    "Python",
    "TypeScript",
    "Next.js",
    "React",
  ],
  sameAs: [
    SOCIAL_PROFILES.github,
    SOCIAL_PROFILES.linkedin,
    SOCIAL_PROFILES.instagram,
  ],
  nationality: {
    "@type": "Country",
    name: "India",
  },
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: COLLEGE,
  },
  award: `${achievement.title}, ${achievement.event}`,
};

/**
 * ProfilePage JSON-LD, for the homepage: it is the authoritative profile page.
 */
export const PROFILE_PAGE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${SITE_URL}/#profilepage`,
  mainEntity: { "@id": `${SITE_URL}/#person` },
  name: SITE_TITLE,
  url: SITE_URL,
  description:
    BIO,
};

/**
 * WebSite JSON-LD: used on the homepage for sitelinks eligibility.
 */
export const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  alternateName: "The Unfolding Mind",
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#person` },
  inLanguage: "en-US",
};

/**
 * Generates BreadcrumbList JSON-LD from an array of breadcrumb items.
 */
export function generateBreadcrumbJsonLd(
  items: Array<{ name: string; href: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.href.startsWith("http") ? item.href : `${SITE_URL}${item.href}`,
    })),
  };
}

/**
 * Generates BlogPosting JSON-LD for a blog article.
 */
export function generateBlogPostingJsonLd(article: {
  title: string;
  summary?: string;
  publishedAt?: string;
  updatedAt?: string;
  slug: string;
  coverImageUrl?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.summary || article.title,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${article.slug}`,
    },
    url: `${SITE_URL}/blog/${article.slug}`,
    ...(article.coverImageUrl && {
      image: {
        "@type": "ImageObject",
        url: article.coverImageUrl,
      },
    }),
  };
}

/**
 * Generates Article JSON-LD for a research article.
 */
export function generateArticleJsonLd(research: {
  title: string;
  description?: string;
  publishedAt?: string;
  updatedAt?: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: research.title,
    description: research.description || research.title,
    datePublished: research.publishedAt,
    dateModified: research.updatedAt || research.publishedAt,
    author: { "@id": `${SITE_URL}/#person` },
    publisher: { "@id": `${SITE_URL}/#person` },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/research/${research.slug}`,
    },
    url: `${SITE_URL}/research/${research.slug}`,
  };
}

/**
 * Generates CollectionPage JSON-LD for listing pages.
 */
export function generateCollectionPageJsonLd(page: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.name,
    description: page.description,
    url: page.url.startsWith("http") ? page.url : `${SITE_URL}${page.url}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#person` },
  };
}

/** The projects as a list. Only what the page itself says; teammates' work is not claimed as Param's alone. */
export function generateProjectsJsonLd(projects: Project[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Projects by Param Patel",
    itemListElement: projects.map(({ title, summary, status, techStack, githubUrl, liveUrl }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": githubUrl ? "SoftwareSourceCode" : "CreativeWork",
        name: title,
        description: summary,
        keywords: techStack.join(", "),
        [/team/i.test(status) ? "contributor" : "creator"]: { "@id": `${SITE_URL}/#person` },
        ...(githubUrl && { codeRepository: githubUrl }),
        url: liveUrl ?? githubUrl ?? `${SITE_URL}/projects`,
      },
    })),
  };
}
