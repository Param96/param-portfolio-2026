"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import posthog from "@/lib/track";
import { Github, ExternalLink, ChevronDown } from "lucide-react";
import ProjectVisual from "@/components/ProjectVisual";
import type { Project } from "@/content/projects";

const linkStyle =
  "inline-flex items-center gap-2 rounded-xl border border-[var(--moss)] px-5 py-3 text-sm font-semibold text-[var(--text-main)] transition-colors hover:bg-[var(--bg-surface)]";

export default function EvolvingSystemsList({ projects }: { projects: Project[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <section className="relative w-full overflow-hidden bg-transparent py-20 text-[var(--text-main)] md:py-32">
      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="mb-20 border-b border-[var(--border-line)] pb-12 md:mb-28">
          <h2 className="font-fraunces text-4xl tracking-tight md:text-6xl">
            Selected <span className="italic text-[var(--moss)]">projects</span>
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-[var(--text-dim)]">
            What each one does, how it works and how finished it is.
          </p>
        </div>

        <div className="relative flex flex-col gap-24 md:gap-32">
          <div className="absolute bottom-0 left-1/2 top-0 hidden w-px bg-gradient-to-b from-transparent via-[var(--moss)] to-transparent opacity-40 md:block" />

          {projects.map((project, index) => {
            const isOpen = openSlug === project.slug;
            const hasVisual = Boolean(project.image) || project.steps.length > 0;
            const detailsId = `${project.slug}-details`;
            return (
              <article key={project.slug} id={project.slug} className="relative scroll-mt-28">
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex flex-col items-center gap-10 md:flex-row md:gap-24 ${index % 2 ? "md:flex-row-reverse" : ""}`}
                >
                  <div className={`w-full ${hasVisual ? "md:w-1/2" : "relative bg-[var(--bg-page)] py-4"}`}>
                    <span className="inline-block rounded-full border border-[var(--moss)] px-3 py-1 text-xs font-semibold text-[var(--text-main)]">
                      {project.status}
                    </span>
                    <h3 className="mt-4 font-fraunces text-4xl md:text-5xl">{project.title}</h3>
                    <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--text-dim)]">{project.summary}</p>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={detailsId}
                      onClick={() => setOpenSlug(isOpen ? null : project.slug)}
                      className="mt-6 inline-flex cursor-pointer items-center gap-2 py-2 text-base font-semibold text-[var(--text-main)] underline decoration-[var(--amber)] underline-offset-8"
                    >
                      {isOpen ? "Hide details" : "Show details"}
                      <span className="sr-only"> for {project.title}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                  </div>
                  {hasVisual && (
                    <div className="relative w-full md:w-1/2">
                      <ProjectVisual project={project} />
                    </div>
                  )}
                </motion.div>

                <div id={detailsId}>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="relative mt-10 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-page)] p-6 md:p-10">
                          <dl className="grid gap-x-12 gap-y-6 md:grid-cols-2">
                            {project.details.map((detail) => (
                              <div key={detail.label}>
                                <dt className="font-semibold">{detail.label}</dt>
                                <dd className="mt-1 leading-relaxed text-[var(--text-dim)]">{detail.text}</dd>
                              </div>
                            ))}
                            <div>
                              <dt className="font-semibold">Built with</dt>
                              <dd className="mt-1 leading-relaxed text-[var(--text-dim)]">{project.techStack.join(", ")}</dd>
                            </div>
                          </dl>
                          {(project.liveUrl || project.githubUrl) && (
                            <div className="mt-8 flex flex-wrap gap-4">
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => posthog.capture("system_access_production", { project: project.title })}
                                  className={linkStyle}
                                >
                                  Open the site <ExternalLink className="h-4 w-4" aria-hidden="true" />
                                </a>
                              )}
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => posthog.capture("system_access_github", { project: project.title })}
                                  className={linkStyle}
                                >
                                  View the code <Github className="h-4 w-4" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
