import { Metadata } from "next";
import { DEFAULT_SOCIAL_IMAGE, generateCollectionPageJsonLd } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/live";
import { ALL_RESEARCH_QUERY, RESEARCH_PAGE_QUERY } from "@/sanity/lib/queries";
import Link from "next/link";
import { initiative, researchInterests } from "@/content/profile";
import ResearchClientUI from "./ResearchClientUI";
import { ResearchHero } from "@/components/hero/meadow/ClientHeroes";

export const metadata: Metadata = {
  title: "Research — AI, Machine Learning & Data Verification",
  description:
    "Param Patel's research interests in AI, machine learning and computer vision, and a CERT-In-backed cybersecurity course research initiative.",
  alternates: {
    canonical: "/research",
  },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE],
    type: "website",
    locale: "en_US",
    siteName: "Param Patel",
    title: "Research — AI, Machine Learning & Data Verification | Param Patel",
    description:
      "Param Patel's research interests in AI, machine learning and computer vision, and a CERT-In-backed cybersecurity course research initiative.",
    url: "/research",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@param_230",
    title: "Research — AI, Machine Learning & Data Verification | Param Patel",
    description:
      "Param Patel's research interests in AI, machine learning and computer vision, and a CERT-In-backed cybersecurity course research initiative.",
  },
};

export const revalidate = 60;

export default async function CinematicResearchPage() {
  const [{ data }, { data: articles }] = await Promise.all([
    sanityFetch({ query: RESEARCH_PAGE_QUERY }),
    sanityFetch({ query: ALL_RESEARCH_QUERY }),
  ]);
  const fallbackContent = {
    roleTitle: initiative.role,
    roleDescription: `${initiative.summary} ${initiative.scope}`,
    node1: {
      title: 'Structured Intelligence Systems',
      subtitle: 'Reading course records from PDFs, spreadsheets and web pages into one consistent format.',
      content: 'Course details change often, and checking every record by hand is slow.\n\nAI Verify Agent, developed by the team as part of the initiative, reads course lists from PDFs and spreadsheets, opens each linked page, and extracts details such as fees, duration and institute so they can be compared field by field.'
    },
    node2: {
      title: 'AI-Assisted Validation',
      subtitle: 'A prototype that flags course information that may be inaccurate, inconsistent or misleading.',
      content: 'AI Verify Agent supports the team\'s verification work. The prototype measures how closely each record matches its web page, using text similarity and differences in fees and duration. An XGBoost classifier then suggests a status, such as valid, outdated or broken link.\n\nIt is still in development, and I have not published accuracy figures for it.',
      feature1Label: 'XGBoost Classifier',
      feature2Label: 'Text Similarity'
    }
  };

  const content = data || fallbackContent;
  const researchArticles = (articles || []) as Array<{
    _id: string;
    slug: string;
    title: string;
    description?: string;
  }>;
  return (
    <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-main)] overflow-x-hidden selection:bg-[var(--amber)] selection:text-bg-main font-inter transition-colors duration-1000 ease-in-out">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateCollectionPageJsonLd({
              name: "Research — Param Patel",
              description: "Param Patel's research interests in AI, machine learning and computer vision, and a CERT-In-backed cybersecurity course research initiative.",
              url: "/research",
            })
          ),
        }}
      />
      
      {/* 3D Hero Section */}
      <div className="absolute inset-x-0 top-0 h-[120vh] pointer-events-none z-0">
        <ResearchHero />
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 pt-24 pb-40 mt-[100vh]">
        <section aria-labelledby="interests-heading">
          <h2 id="interests-heading" className="font-fraunces text-4xl md:text-5xl">Research interests</h2>
          <ul className="mt-8 flex flex-wrap gap-3">
            {researchInterests.map((interest) => (
              <li key={interest} className="rounded-full border border-[var(--moss)] px-5 py-2.5 text-base">{interest}</li>
            ))}
          </ul>
          <h2 className="mt-24 font-fraunces text-4xl md:text-5xl">Current work: {initiative.name}</h2>
        </section>
        {content && <ResearchClientUI content={content} />}
        {researchArticles.length > 0 && (
          <section className="mt-24 border-t border-[var(--border-line)] pt-12">
            <h2 className="font-fraunces text-3xl mb-8">Research articles</h2>
            <ul className="space-y-8">
              {researchArticles.map((article) => (
                <li key={article._id}>
                  <Link href={`/research/${article.slug}`} className="text-xl hover:text-[var(--amber)]">
                    {article.title}
                  </Link>
                  {article.description && <p className="mt-2 text-[var(--text-dim)]">{article.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
