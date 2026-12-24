import Link from "next/link";
import {
  Terminal,
  Cpu,
  BarChart3,
  Zap,
  ArrowRight,
} from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import GlowCard from "@/components/GlowCard";
import TerminalBlock from "@/components/TerminalBlock";
import { AILabHero } from "@/components/hero/meadow/ClientHeroes";
import { sanityFetch } from "@/sanity/lib/live";
import { LAB_NOTES_QUERY } from "@/sanity/lib/queries";
import LabNotesBoard from "@/components/LabNotesBoard";

import { Metadata } from "next";

import { DEFAULT_SOCIAL_IMAGE, generateCollectionPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "AI Lab — Experiments & Engineering Demos",
  description:
    "Param Patel's AI Lab: an interactive terminal, an AI assistant that answers questions about his work, and lab notes.",
  alternates: {
    canonical: "/ai-lab",
  },
  openGraph: {
    images: [DEFAULT_SOCIAL_IMAGE],
    type: "website",
    locale: "en_US",
    siteName: "Param Patel",
    title: "AI Lab — Experiments & Engineering Demos | Param Patel",
    description:
      "Param Patel's AI Lab: an interactive terminal, an AI assistant that answers questions about his work, and lab notes.",
    url: "/ai-lab",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@param_230",
    title: "AI Lab — Experiments & Engineering Demos | Param Patel",
    description:
      "Param Patel's AI Lab: an interactive terminal, an AI assistant that answers questions about his work, and lab notes.",
  },
};

import LabModulesGrid from "@/components/LabModulesGrid";

export default async function AILabPage() {
  const { data: notes } = await sanityFetch({ query: LAB_NOTES_QUERY });

  return (
    <div className="min-h-screen transition-colors duration-1000 ease-in-out bg-[var(--bg-page)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateCollectionPageJsonLd({
              name: "AI Lab — Param Patel",
              description: "Param Patel's AI Lab: an interactive terminal, an AI assistant that answers questions about his work, and lab notes.",
              url: "/ai-lab",
            })
          ),
        }}
      />
      <AILabHero />
      <div className="max-w-6xl mx-auto px-6 pt-24 pb-20 relative z-10">


        {/* Lab Modules Grid */}
        <LabModulesGrid />

        {/* Corkboard Lab Notes */}
        <AnimatedSection delay={150}>
          <div className="mb-12 mt-20">
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Lab Notes</h3>
            <LabNotesBoard notes={notes as any[]} />
          </div>
        </AnimatedSection>

        {/* Engineering Philosophy */}
        <AnimatedSection delay={600}>
          <GlowCard glowColor="indigo" className="p-8 text-center">
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-3">
              More Tools Incoming
            </h3>
            <p className="text-[var(--text-secondary)] max-w-lg mx-auto mb-6">
              The Model Playground, Benchmark Dashboard, and Experiment Tracker are under active development. Try the Terminal and AI Assistant above in the meantime — or explore my projects and research.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                href="/projects"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl glass text-[var(--text-primary)] hover:bg-[var(--surface-raised)] transition-all"
              >
                View Projects
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/research"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl glass text-[var(--text-primary)] hover:bg-[var(--surface-raised)] transition-all"
              >
                View Research
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </GlowCard>
        </AnimatedSection>
      </div>
    </div>
  );
}
