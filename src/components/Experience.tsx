import { achievement, education, roles } from "@/content/profile";

const handwritten = { fontFamily: "var(--font-caveat)" };

function Blossom({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true">
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          d="M0 -2 C-8 -7 -7 -17 0 -18 C7 -17 8 -7 0 -2"
          transform={`rotate(${angle})`}
          fill="var(--amber)"
          fillOpacity="0.28"
          stroke="var(--amber)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ))}
      <circle r="2.6" fill="var(--amber)" />
    </svg>
  );
}

function Leaf({ flip }: { flip: boolean }) {
  return (
    <svg
      viewBox="0 0 48 32"
      className="absolute -left-[41px] top-5 h-8 w-12 md:-left-[57px]"
      style={{ transform: flip ? "scaleY(-1)" : undefined }}
      aria-hidden="true"
    >
      <path d="M2 16 C12 15 16 14 22 12" fill="none" stroke="var(--moss)" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M20 13 C24 3 36 1 46 6 C42 17 30 21 20 13 Z"
        fill="var(--moss)"
        fillOpacity="0.25"
        stroke="var(--moss)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M21 13 C29 11 36 9 43 7" fill="none" stroke="var(--moss)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export default function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative w-full overflow-hidden border-t border-[var(--border-line)] bg-[var(--bg-nature-section)] py-20 font-inter text-[var(--text-main)] transition-colors duration-1000 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-3xl text-[var(--text-main)]" style={handwritten}>
          what has grown so far
        </p>
        <h2 id="experience-heading" className="mt-2 font-fraunces text-4xl tracking-tight md:text-6xl">
          Experience &amp; Education
        </h2>

        <div className="mt-12 grid gap-6 lg:grid-cols-5">
          <div className="flex items-center gap-6 rounded-3xl border border-[var(--border-line)] bg-[var(--bg-page)] p-6 md:p-8 lg:col-span-2">
            <Blossom className="h-16 w-16 shrink-0 md:h-20 md:w-20" />
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-dim)]">Achievement</h3>
              <p className="mt-1 font-fraunces text-2xl leading-snug">{achievement.title}</p>
              <p className="mt-1 text-[var(--text-dim)]">{achievement.event}</p>
            </div>
          </div>
          <div className="rounded-3xl border border-[var(--border-line)] bg-[var(--bg-page)] p-6 md:p-8 lg:col-span-3">
            <h3 className="text-sm font-semibold text-[var(--text-dim)]">Education</h3>
            <p className="mt-1 font-fraunces text-2xl leading-snug">{education.degree}</p>
            <p className="mt-2 text-[var(--text-dim)]">{education.institution}</p>
            <p className="mt-1 text-[var(--text-dim)]">Expected graduation: {education.expected}</p>
          </div>
        </div>

        <ol className="relative mt-14 space-y-8 pl-10 md:pl-14">
          <svg
            className="absolute bottom-0 left-0 top-0 h-full w-3"
            viewBox="0 0 12 400"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M6 0 C1 50 11 90 6 140 C1 190 11 230 6 280 C2 330 10 360 6 400"
              fill="none"
              stroke="var(--moss)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {roles.map((role, index) => (
            <li
              key={role.id}
              className="relative rounded-3xl border border-[var(--border-line)] bg-[var(--bg-page)] p-6 md:p-8"
            >
              <Leaf flip={index % 2 === 1} />
              <div className="md:flex md:items-baseline md:justify-between md:gap-8">
                <h3 className="font-fraunces text-2xl leading-snug">{role.title}</h3>
                <p className="mt-1 text-sm text-[var(--text-dim)] md:mt-0 md:max-w-[16rem] md:text-right">{role.tenure}</p>
              </div>
              <p className="mt-1 font-medium text-[var(--text-dim)]">{role.organisation}</p>
              <p className="mt-4 max-w-3xl leading-relaxed">{role.summary}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
