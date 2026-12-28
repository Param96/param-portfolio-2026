"use client";

import Link from "next/link";
import posthog from "@/lib/track";
import { initiative, researchInterests } from "@/content/profile";
import { projects } from "@/content/projects";
import { Light } from "../environment/lights";
import Haunt, { Runes } from "../kingdom/Haunt";
import FieldDesk from "./FieldDesk";
import Inhabitant from "./Inhabitant";
import { Painted, Signboard, SmallLife, Stretch, Track } from "./scenery";

const agent = projects.find((project) => project.slug === "ai-verify-agent");
const DOMAINS = ["Network Security", "Ethical Hacking", "Cloud Security", "Malware Analysis", "Digital Forensics", "Web Security", "Penetration Testing", "Application Security", "Cyber Threat Intelligence"];
const CHECKS = ["Verify cybersecurity course information", "Flag inconsistent course details", "Analyze structured datasets", "Process PDF-based information", "Open and read each linked course page", "Improve learning resource reliability"];
const METHODS = ["Machine learning", "Automation systems", "Web data extraction", "Language-model comparison", "Text similarity"];

export default function FieldStation() {
  return (
    <Stretch id="research" labelledBy="research-heading" className="j-research">
      <Track d="M50 0C50 10 74 12 76 24C80 50 50 60 50 100" />
      <SmallLife seed={11} />
      <div className="n-library"><Painted name="ruin" /><Runes /><Haunt who="archivist" /></div>
      <Light kind="crystal" x="max(250px, calc(50% - 480px))" y="418px" width={56} after={1.8} className="n-xwide" />
      <header className="j-head j-station">
        <Signboard id="research-heading" kicker="field station">Research &amp; Verification Systems</Signboard>
        <Painted name="tower" />
        <Inhabitant who="researcher" />
      </header>
      <div className="j-spread">
        <div>
          <p className="j-seal">Backed by<strong>CERT-In</strong></p>
          <h3>{initiative.name}</h3>
          <p>{initiative.summary}</p>
          <p>{initiative.scope}</p>
          <h4 className="j-hand">Course domains covered</h4>
          <ul className="j-labels">{DOMAINS.map((item) => <li key={item}>{item}</li>)}</ul>
          <h4 className="j-hand">Research interests</h4>
          <ul className="j-leaves">{researchInterests.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <div>
          <p className="j-hand">my part</p>
          <h3>{initiative.role}</h3>
          <p>I lead the team that checks course information against its source.</p>
          {agent && <p><strong>{agent.title}</strong> ({agent.status.toLowerCase()}): {agent.summary}</p>}
          <div className="j-columns">
            <div><h4 className="j-hand">What it is for</h4><ul className="j-leaves">{CHECKS.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><h4 className="j-hand">What it draws on</h4><ul className="j-leaves">{METHODS.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </div>
          <Link className="j-button" href="/research" onClick={() => posthog.capture("research_accessed", { source: "homepage" })}>Open the research notes</Link>
        </div>
      </div>
      <FieldDesk />
    </Stretch>
  );
}
