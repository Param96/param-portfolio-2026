import { readReport, readReports } from "@/content/published";
import { headings } from "@/content/stories";
import { readWriting } from "@/content/writing";
import Prose from "@/world/haven/Prose";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReadershipTracker from "@/components/analytics/ReadershipTracker";
import { getPostHogClient } from "@/lib/posthog-server";
import { Metadata } from "next";
import { generateArticleJsonLd, generateBreadcrumbJsonLd, socialImage } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";

import "@/world/journey/journey.css";
import "@/world/haven/haven.css";
import "@/world/plain/plain.css";

export const revalidate = 60;

/** Every article is made ready when the site is built. One dated to appear later is made when it is first asked for. */
export async function generateStaticParams() {
  return (await readReports()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const resolvedParams = await params;
  const research = await readReport(resolvedParams.slug);

  if (!research) notFound();

  return {
    title: research.seo?.metaTitle || research.title,
    description: research.seo?.metaDescription?.trim() || research.description?.trim() || `Research on ${research.title}`,
    alternates: {
      canonical: `/research/${resolvedParams.slug}`,
    },
    openGraph: {
      locale: "en_US",
      siteName: "Param Patel",
      title: `${research.seo?.metaTitle || research.title} | Param Patel`,
      description: research.seo?.metaDescription?.trim() || research.description?.trim() || `Research on ${research.title}`,
      url: `/research/${resolvedParams.slug}`,
      type: "article",
      images: [research.seo?.image ? { url: research.seo.image.src, alt: research.title } : socialImage("research")],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@param_230",
      title: `${research.seo?.metaTitle || research.title} | Param Patel`,
      description: research.seo?.metaDescription?.trim() || research.description?.trim() || `Research on ${research.title}`,
    }
  };
}

export default async function ResearchDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const research = await readReport(resolvedParams.slug);

  if (!research) {
    notFound();
  }

  const blocks = readWriting(research.text);

  // Track research view server-side for a reliable count
  const posthog = getPostHogClient();
  posthog?.capture({
    distinctId: "anonymous",
    event: "article_viewed",
    properties: {
      article_id: research.id,
      article_title: research.title,
      article_type: "research",
      article_slug: resolvedParams.slug,
    },
  });

  const articleJsonLd = generateArticleJsonLd({
    title: research.seo?.metaTitle || research.title,
    description: research.description,
    publishedAt: research.publishedAt,
    updatedAt: research.updatedAt,
    slug: resolvedParams.slug,
  });

  const breadcrumbsJsonLd = generateBreadcrumbJsonLd([
    { name: "Home", href: "/" },
    { name: "Research", href: "/research" },
    { name: research.title, href: `/research/${resolvedParams.slug}` },
  ]);

  return (
    <div className="world j-journey y-ground" data-place="library">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleJsonLd, breadcrumbsJsonLd]) }}
      />
      <ReadershipTracker articleId={research.id} articleType="research" />
      <article className="y-sheet">
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Research Index", href: "/research" },
            { name: "Report", href: `/research/${resolvedParams.slug}` }
          ]}
        />
        <header>
          <h1>{research.title}</h1>
          <ul className="y-tags" aria-label="Status and fields">
            {[research.status, ...(research.domains ?? [])].filter(Boolean).map((tag: string) => <li key={tag}>{tag}</li>)}
          </ul>
          <p className="y-lead">{research.description}</p>
        </header>

        {/* Only what the record says. Nothing is filled in for a missing role or institution. */}
        {(research.role || research.institution || research.contributions?.length > 0) && (
          <dl className="y-facts">
            {research.role && <div><dt>Role</dt><dd>{research.role}</dd></div>}
            {research.institution && <div><dt>Institution or partner</dt><dd>{research.institution}</dd></div>}
            {research.contributions?.length > 0 && <div><dt>Key contributions</dt><dd><ul>{research.contributions.map((text: string) => <li key={text}>{text}</li>)}</ul></dd></div>}
          </dl>
        )}

        <Prose blocks={blocks} titles={headings(blocks)} />
      </article>
    </div>
  );
}
