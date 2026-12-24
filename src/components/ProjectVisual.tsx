import Image from "next/image";
import type { Project } from "@/content/projects";

/** A real screenshot when there is one, otherwise a drawing of how the project works. */
export default function ProjectVisual({ project }: { project: Project }) {
  if (project.image) {
    return (
      <div className="relative aspect-[8/5] w-full overflow-hidden rounded-2xl border border-[var(--border-line)]">
        <Image
          fill
          src={project.image.src}
          alt={project.image.alt}
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-top"
        />
      </div>
    );
  }

  return (
    <figure className="w-full rounded-2xl border border-[var(--border-line)] bg-[var(--bg-surface)] p-6 text-left md:p-8">
      <figcaption className="mb-6 text-2xl text-[var(--text-main)]" style={{ fontFamily: "var(--font-caveat)" }}>
        how it works
      </figcaption>
      <ol className="relative space-y-6">
        <svg
          className="absolute bottom-4 left-[14px] top-4 h-[calc(100%-2rem)] w-2"
          viewBox="0 0 8 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M4 0 C0 35 8 65 4 100 C0 135 8 165 4 200"
            fill="none"
            stroke="var(--moss)"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {project.steps.map((step, index) => (
          <li key={step} className="relative flex items-center gap-5">
            <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
              <path
                d="M18 2 C28 5 34 11 33 20 C32 29 25 34 17 34 C8 33 2 27 3 18 C4 9 10 4 18 2 Z"
                fill="var(--bg-page)"
                stroke="var(--moss)"
                strokeWidth="1.8"
              />
              <text x="18" y="23" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--text-main)">
                {index + 1}
              </text>
            </svg>
            <span className="text-base text-[var(--text-main)]">{step}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
