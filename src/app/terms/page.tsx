import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readTerms, TERMS_APPROVED, TERMS_DATE, TERMS_SHOWN } from "@/content/terms";
import { AUTHOR_EMAIL, pageMetadata } from "@/lib/seo";
import Records, { Clause, type Mark } from "@/world/plain/Records";

export const dynamic = "force-static";
export const metadata: Metadata = TERMS_APPROVED
  ? pageMetadata({ title: "Terms and Conditions", description: "The terms for using Param Patel's portfolio website.", path: "/terms" })
  : { title: "Terms and Conditions", alternates: { canonical: null }, robots: { index: false, follow: false } };

const MARKS: Mark[] = ["scroll", "shield", "seal", "visits", "key", "feather", "flask", "link", "letter", "count", "shield", "change"];

export default function TermsPage() {
  if (!TERMS_SHOWN) notFound();
  const { lead, clauses } = readTerms(readFileSync(join(process.cwd(), "docs/terms.md"), "utf8"));
  return (
    <Records room="archive">
      {!TERMS_APPROVED && <p className="y-draft">Draft for Param’s review. Not published.</p>}
      <h1>Terms and Conditions</h1>
      <p className="y-lead">{lead}</p>
      <p className="y-dates"><span>Last updated: {TERMS_DATE ?? "set on approval"}</span><span>Effective from: {TERMS_DATE ?? "set on approval"}</span></p>
      {clauses.map(({ title, text, query }, i) => (
        <Clause key={title} title={title} mark={MARKS[i % MARKS.length]}>
          {text.map((words) => <p key={words}>{words}</p>)}
          {!TERMS_APPROVED && query.map((words) => <p key={words} className="y-query">{words}</p>)}
        </Clause>
      ))}
      <p className="y-last">Questions about these terms: <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a>.</p>
    </Records>
  );
}
