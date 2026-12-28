/**
 * The wording of the Terms page lives in docs/terms.md. It is a draft, and the page, its footer link and its
 * sitemap entry stay unpublished until Param approves the wording and this is set to true.
 */
export const TERMS_APPROVED: boolean = false;

/** The day Param approves and publishes the wording, such as "5 January 2027". Shown as both the update and the effective date. */
export const TERMS_DATE: string | null = null;

/** The same for the revised Privacy page: it, its footer link and its sitemap entry wait for Param's approval. */
export const PRIVACY_APPROVED: boolean = false;

/** Shows drafts on a local build only: NEXT_PUBLIC_SHOW_DRAFTS=1 npm run build. Never on the hosted site. */
const DRAFTS = process.env.NEXT_PUBLIC_SHOW_DRAFTS === "1" && !process.env.NEXT_PUBLIC_VERCEL_ENV && !process.env.VERCEL;
export const TERMS_SHOWN = TERMS_APPROVED || DRAFTS;
export const PRIVACY_SHOWN = PRIVACY_APPROVED || DRAFTS;

export interface Clause { title: string; text: string[]; query: string[] }

/** Reads the document: "## " begins a clause, "> " is a question for Param, and comments are left out. */
export function readTerms(document: string): { lead: string; clauses: Clause[] } {
  const [opening, ...rest] = document.replace(/<!--[\s\S]*?-->/g, "").split(/^## /m);
  const blocks = (text: string) => text.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return {
    lead: blocks(opening).filter((block) => !block.startsWith("# ")).join(" "),
    clauses: rest.map((part) => {
      const [title, ...body] = part.split("\n"), all = blocks(body.join("\n"));
      return { title: title.trim(), text: all.filter((block) => !block.startsWith(">")), query: all.filter((block) => block.startsWith(">")).map((block) => block.replace(/^> ?/gm, "")) };
    }),
  };
}
