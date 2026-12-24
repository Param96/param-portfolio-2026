import { Metadata } from "next";
import { DEFAULT_SOCIAL_IMAGE, generateCollectionPageJsonLd } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/live";
import { ALL_RESEARCH_QUERY, RESEARCH_PAGE_QUERY } from "@/sanity/lib/queries";
import Link from "next/link";
import ResearchClientUI from "./ResearchClientUI";
import { ResearchHero } from "@/components/hero/meadow/ClientHeroes";

export const metadata: Metadata = {
  title: "Research — AI Verification & Agentic Workflows",
  description:
    "Param Patel's research on AI verification systems, agentic workflows, structured intelligence, and machine learning applications.",
  alternates: {
    canonical: "/research",
  },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE],
    type: "website",
    locale: "en_US",
    siteName: "Param Patel",
    title: "Research — AI Verification & Agentic Workflows | Param Patel",
    description:
      "Param Patel's research on AI verification systems, agentic workflows, and structured intelligence.",
    url: "/research",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@param_230",
    title: "Research — AI Verification & Agentic Workflows | Param Patel",
    description:
      "Research on AI verification, agentic workflows, and structured intelligence by Param Patel.",
  },
};

export const revalidate = 60;

export default async function CinematicResearchPage() {
  const [{ data }, { data: articles }] = await Promise.all([
    sanityFetch({ query: RESEARCH_PAGE_QUERY }),
    sanityFetch({ query: ALL_RESEARCH_QUERY }),
  ]);
  const fallbackContent = {
    roleTitle: 'Lead — Data Analysis & Verification Team',
    roleDescription: 'I lead the team that checks cybersecurity course data for an education research initiative. We design the verification workflow and build tools that compare each course record with its source.',
    node1: {
      title: 'Structured Intelligence Systems',
      subtitle: 'Reading course records from PDFs, spreadsheets and web pages into one consistent format.',
      content: 'Course details change often, and checking every record by hand is slow.\n\nAI Verify Agent reads course lists from PDFs and spreadsheets, opens each linked page, and extracts details such as fees, duration and institute so they can be compared field by field.'
    },
    node2: {
      title: 'AI-Assisted Validation',
      subtitle: 'A prototype that flags course records which no longer match their source.',
      content: 'The prototype measures how closely each record matches its web page, using text similarity and differences in fees and duration. An XGBoost classifier then suggests a status, such as valid, outdated or broken link.\n\nIt is still in development, and I have not published accuracy figures for it.',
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
              description: "Research on AI verification systems, agentic workflows, and structured intelligence.",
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
