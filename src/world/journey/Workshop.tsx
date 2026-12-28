"use client";

import Link from "next/link";
import posthog from "@/lib/track";
import { projects } from "@/content/projects";
import { Light } from "../environment/lights";
import Artefact from "./Artefact";
import Inhabitant from "./Inhabitant";
import { Painted, Signboard, SmallLife, Stretch, Track, WorkshopCat } from "./scenery";

const featured = projects.filter((project) => project.featured);

export default function Workshop() {
  return (
    <Stretch id="experiments" labelledBy="projects-heading" className="j-projects">
      <Track d="M50 0C50 20 34 24 34 40C34 64 50 60 50 100" />
      <SmallLife seed={9} petals={3} />
      <div className="j-yard">
        <Painted name="workshop" />
        <Painted name="rack" />
        <Inhabitant who="builder" />
        <WorkshopCat />
        <Light kind="torch" x="-2%" y="calc(100% + 14px)" width={36} after={0.6} className="n-wide" />
        <Signboard id="projects-heading" kicker="on the bench">Experimental Engineering</Signboard>
      </div>
      <p className="j-slip">Selected projects, each labelled with where it stands. The models show the idea, not the software. Turn them.</p>
      <ol className="j-blueprints">
        {featured.map((project, i) => (
          <li key={project.slug} className="j-blueprint">
            <p className="j-stamp">{project.status}</p>
            <h3>{project.title}</h3>
            <Artefact slug={project.slug} title={project.title} />
            <p>{project.summary}</p>
            <ol className="j-steps" aria-label="How it works">{project.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p className="j-stack">{project.techStack.join(" · ")}</p>
            <Link
              href={`/projects#${project.slug}`}
              onClick={() => posthog.capture("experiment_accessed", { experiment_id: String(i + 1).padStart(2, "0"), experiment_title: project.title, experiment_status: project.status })}
            >
              View project<span className="sr-only">: {project.title}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Stretch>
  );
}
