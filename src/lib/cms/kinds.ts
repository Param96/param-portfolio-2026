import { CATEGORIES } from "../../content/logbook";
import { JOURNAL_KINDS } from "../../content/stories";
import { LAYOUTS } from "../../content/travels";
import { DRAWINGS, INVESTIGATIONS, ORIGINS, PROOFS } from "../../content/workshop";
import { readWriting } from "../../content/writing";

/** What can be edited in the admin area. The forms are drawn from this, and everything saved is checked against it. */
export type Entry = Record<string, unknown>;
export interface Picture { src: string; alt: string; width?: number; height?: number }
/** What long text may hold besides words, pictures, code and tables. */
export type Piece = "callout" | "videoEmbed" | "diagram";
export interface Field {
  name: string;
  label: string;
  /** line, text: words. lines: one to a line. rows: a table of small entries. part: a few fields that belong together. */
  type: "line" | "text" | "writing" | "slug" | "date" | "number" | "flag" | "choice" | "tags" | "lines" | "rows" | "part" | "picture" | "photos" | "link" | "email" | "entries";
  help?: string;
  required?: boolean;
  max?: number;
  /** The most photographs. */
  most?: number;
  options?: readonly (string | { value: string; label: string })[];
  of?: readonly Field[];
  /** For long text: the boxes the page can draw, besides pictures and code. */
  can?: readonly Piece[];
  /** Kept folded away under "More". */
  more?: boolean;
}
export interface Kind {
  id: string;
  name: string;
  one: string;
  about: string;
  /** The page it is shown on. */
  page: string;
  fields: readonly Field[];
  /** One set of texts, not a list. */
  single?: boolean;
  /** Listed in an order chosen by hand. Others are listed by this date, newest first. */
  ordered?: boolean;
  dated?: string;
  /** Has an id apart from its address, and remembers when it was last changed. */
  stamped?: boolean;
  /** Has an id made from its title. */
  named?: boolean;
  /** Part of the pages' own code: the hosted site shows changes once it has been built again. */
  built?: boolean;
  /** The addresses to make again when it changes, besides `page`. */
  routes?: readonly string[];
  /** Other pages quote these, so they can be edited but not taken down. */
  kept?: readonly string[];
  also?: (entry: Entry) => Record<string, string>;
}

const TITLE: Field = { name: "title", label: "Title", type: "line", required: true, max: 160 };
const SLUG_FIELD: Field = { name: "slug", label: "Address", type: "slug", required: true, help: "The end of its web address. It cannot be changed once published, so that links keep working." };
const SEO: Field = { name: "seo", label: "For search engines", type: "part", more: true, of: [
  { name: "metaTitle", label: "Title in search results", type: "line", max: 70, help: "Leave empty to use the title." },
  { name: "metaDescription", label: "Description in search results", type: "text", max: 170, help: "Leave empty to use the summary." },
  { name: "image", label: "Picture for shared links", type: "picture" },
] };
const SHARED: Field = { name: "picture", label: "Picture for shared links", type: "picture", help: "Leave empty for the painted one. 1200 by 630 fits best." };

export const KINDS: readonly Kind[] = [
  {
    id: "articles", name: "Articles", one: "article", about: "Longer writing, on the shelves of the Blog page.", page: "/blog", routes: ["/blog/[slug]", "/sitemap.xml"], dated: "publishedAt", stamped: true,
    fields: [
      TITLE, SLUG_FIELD,
      { name: "summary", label: "Summary", type: "text", max: 300, help: "Shown on the card and in search results." },
      { name: "text", label: "The article", type: "writing", can: ["callout", "videoEmbed"], required: true },
      { name: "category", label: "Category", type: "choice", options: ["Engineering", "Design", "Systems", "Thoughts"], required: true },
      { name: "tags", label: "Tags", type: "tags" },
      { name: "publishedAt", label: "Date", type: "date", required: true, help: "A date in the future keeps it hidden until then." },
      { name: "cover", label: "Cover picture", type: "picture" },
      { name: "isFeatured", label: "Lay it on the reading table", type: "flag" },
      { name: "readingTime", label: "Minutes to read", type: "number", more: true },
      { name: "tableOfContents", label: "List its parts at the top, if it has three or more", type: "flag", more: true },
      { name: "related", label: "What to read next", type: "entries", more: true, help: "Leave empty to offer the newest articles." },
      SEO,
    ],
    also: (entry): Record<string, string> => (String(entry.slug).toLowerCase() === "travels" ? { slug: "The travel journal has this address." } : {}),
  },
  {
    id: "journal", name: "Journal", one: "journal entry", about: "Short thoughts, in the notebook on the Blog page.", page: "/blog#journal", dated: "writtenAt", stamped: true,
    fields: [
      { name: "body", label: "What you want to say", type: "text", required: true, max: 900, help: "Leave an empty line to start a new paragraph." },
      { name: "title", label: "Title", type: "line", max: 90, help: "Optional." },
      { name: "kind", label: "Kind", type: "choice", options: JOURNAL_KINDS, required: true },
      { name: "writtenAt", label: "Date", type: "date", required: true, help: "A date in the future keeps it hidden until then." },
      { name: "story", label: "Goes with this article", type: "line", more: true, help: "The end of the article's address, such as my-first-story." },
    ],
  },
  {
    id: "travels", name: "Travels", one: "journey", about: "The Traveller’s Journal on the Blog page: photographs and the stories that go with them.", page: "/blog#travels", routes: ["/blog", "/blog/travels/[slug]", "/sitemap.xml"], ordered: true, stamped: true,
    fields: [
      { ...TITLE, max: 110 }, SLUG_FIELD,
      { name: "destination", label: "Where", type: "line", required: true, max: 90, help: "Such as a city or a campus. Only as exact as you want strangers to know." },
      { name: "country", label: "Country", type: "line", required: true, max: 60 },
      { name: "when", label: "When", type: "line", max: 60, help: "Optional, in your own words, such as January 2026." },
      { name: "intro", label: "Short description", type: "text", required: true, max: 400, help: "Shown on the cover, in search results and at the top of the page." },
      { name: "pages", label: "Pages of the journal", type: "rows", required: true, help: "Each page can hold a few photographs, a short story, or both.", of: [
        { name: "heading", label: "Heading", type: "line", max: 90 },
        { name: "story", label: "Story", type: "text", max: 2000, help: "Leave an empty line to start a new paragraph." },
        { name: "photos", label: "Photographs", type: "photos", most: 60 },
        { name: "layout", label: "How they are laid out", type: "choice", options: LAYOUTS, help: "Leave empty to have it chosen from the number and shape of the photographs." },
      ] },
      { name: "cover", label: "Cover photograph", type: "picture", help: "Leave empty to use the first photograph." },
      { name: "note", label: "A personal note", type: "text", max: 600, more: true },
      { name: "highlights", label: "Highlights", type: "lines", more: true, help: "One to a line." },
      { name: "tags", label: "Tags", type: "tags", more: true },
      { name: "featured", label: "Lay it on top", type: "flag", more: true },
      { ...SEO, of: SEO.of!.map((field) => (field.name === "metaDescription" ? { ...field, help: "Leave empty to use the short description." } : field)) },
    ],
    also: (entry): Record<string, string> => ((entry.pages as { photos?: unknown[] }[]).some(({ photos }) => photos?.length) ? {} : { pages: "Add at least one photograph." }),
  },
  {
    id: "notes", name: "Lab notes", one: "lab note", about: "The Experimental Logbook in the AI Lab.", page: "/ai-lab#logbook", routes: ["/api/logbook", "/api/logbook/[slug]"], dated: "publishedAt", stamped: true,
    fields: [
      { ...TITLE, max: 110 }, SLUG_FIELD,
      { name: "body", label: "Short description", type: "text", required: true, max: 280, help: "Written on the card. A note with only this goes on the pad beside the board." },
      { name: "text", label: "Full note", type: "writing", can: ["diagram"], help: "Optional. Write only about what you saw or did, and say where any number came from." },
      { name: "category", label: "Category", type: "choice", options: CATEGORIES, required: true },
      { name: "tags", label: "Tags", type: "tags" },
      { name: "publishedAt", label: "Date", type: "date", required: true, help: "A date in the future keeps it hidden until then." },
      { name: "featured", label: "Pin it to the front of the board", type: "flag" },
      { name: "experiment", label: "Belongs to this experiment", type: "choice", options: INVESTIGATIONS.map(({ id, title }) => ({ value: id, label: title })), more: true },
      { name: "related", label: "Related notes", type: "entries", more: true },
      { name: "picture", label: "Picture on the card", type: "picture", more: true, help: "Without one, a small doodle is drawn." },
      { name: "color", label: "Paper", type: "choice", options: ["parchment", "moss", "clay", "dusk"], more: true },
    ],
  },
  {
    id: "experiments", name: "Experiments", one: "experiment", about: "The objects on the floor of the AI Lab, and the record of each. Write only what was really done.", page: "/ai-lab#floor", ordered: true, named: true, built: true, kept: ["perfect", "handover", "grounded", "spam", "tree"],
    fields: [
      TITLE,
      { name: "sign", label: "Name on its sign", type: "line", required: true, max: 30 },
      { name: "drawing", label: "Object on the floor", type: "choice", options: DRAWINGS, required: true },
      { name: "origin", label: "Where it comes from", type: "choice", options: ORIGINS, required: true },
      { name: "question", label: "The question", type: "text", required: true, max: 200 },
      { name: "why", label: "Why you looked", type: "text", required: true, max: 400 },
      { name: "approach", label: "What you did", type: "lines", required: true, help: "One step to a line." },
      { name: "tools", label: "Tools", type: "tags", required: true },
      { name: "observed", label: "What you saw", type: "rows", required: true, help: "Mark every result for what it is. Measured and simulated results need their evidence.", of: [
        { name: "text", label: "Result", type: "text", required: true, max: 400 }, { name: "proof", label: "How it is known", type: "choice", options: PROOFS, required: true },
        { name: "evidence", label: "Evidence", type: "text", max: 400, help: "The log, notebook or run it can be checked against, with its date. Kept with the entry, not printed on the page. Do not name anything confidential." },
      ] },
      { name: "worked", label: "What worked", type: "text", required: true, max: 400 }, { name: "failed", label: "What did not", type: "text", required: true, max: 400 }, { name: "learned", label: "What you learned", type: "text", required: true, max: 400 },
      { name: "status", label: "Where it stands", type: "text", required: true, max: 200 },
      { name: "limits", label: "Limits", type: "text", required: true, max: 500, help: "What the evidence does not cover." },
      { name: "code", label: "Link to the code", type: "part", more: true, of: [{ name: "href", label: "Address", type: "link", required: true }, { name: "label", label: "Words on the link", type: "line", required: true, max: 60 }] },
      { name: "bench", label: "Where to try it on the page", type: "part", more: true, of: [{ name: "href", label: "Machine", type: "choice", options: [{ value: "#reactor", label: "The Experiment Reactor" }, { value: "#observatory", label: "The Model Observatory" }, { value: "#pipeline", label: "Following an answer" }, { value: "#handover", label: "The handover rule" }], required: true }, { name: "label", label: "Words on the button", type: "line", required: true, max: 60 }] },
    ],
    also: (entry): Record<string, string> => {
      const at = (entry.observed as { proof: string; evidence?: string }[]).findIndex(({ proof, evidence }) => ["Measured", "Simulated"].includes(proof) && !evidence);
      return at >= 0 ? { observed: `Row ${at + 1} is marked as a ${(entry.observed as { proof: string }[])[at].proof.toLowerCase()} result, so it needs its evidence.` } : {};
    },
  },
  {
    id: "projects", name: "Projects", one: "project", about: "The rooms of the Projects page. Home and Sir Quillion read from them too.", page: "/projects", ordered: true, built: true, kept: ["synphi", "himdrishti", "ai-verify-agent", "jarvis"],
    fields: [
      TITLE, SLUG_FIELD,
      { name: "category", label: "Category", type: "choice", options: ["AI/ML", "Full Stack", "Cybersecurity"], required: true },
      { name: "status", label: "Status", type: "line", required: true, max: 40, help: "Such as Live, Experimental or Prototype in development." },
      { name: "summary", label: "Summary", type: "text", required: true, max: 500 },
      { name: "details", label: "Details", type: "rows", help: "Such as Problem, Architecture, My part and Limits.", of: [{ name: "label", label: "Heading", type: "line", required: true, max: 40 }, { name: "text", label: "Text", type: "text", required: true, max: 600 }] },
      { name: "steps", label: "How it works, in order", type: "lines", help: "One step to a line. Leave empty to show none." },
      { name: "techStack", label: "Built with", type: "tags", required: true },
      { name: "inside", label: "Look inside", type: "part", help: "The drawing of its parts. Write only what you have checked.", of: [{ name: "source", label: "How it was checked", type: "line", required: true, max: 160 }, { name: "parts", label: "Parts", type: "rows", required: true, of: [{ name: "name", label: "Part", type: "line", required: true, max: 60 }, { name: "text", label: "What it does", type: "text", required: true, max: 400 }] }] },
      { name: "image", label: "Screenshot", type: "picture" },
      { name: "githubUrl", label: "Code", type: "link", help: "Leave empty if the repository is private." },
      { name: "liveUrl", label: "Live site", type: "link" },
      { name: "featured", label: "Show it first", type: "flag" },
    ],
    // The Research page is built on this project's own words.
    also: (entry): Record<string, string> => {
      if (entry.slug !== "ai-verify-agent") return {};
      const has = new Set((entry.details as { label: string }[]).map(({ label }) => label)), missing = ["Problem", "My part", "Limits"].filter((label) => !has.has(label));
      return { ...(missing.length ? { details: `The Research page needs: ${missing.join(", ")}.` } : {}), ...(!(entry.steps as string[]).length ? { steps: "The Research page needs these." } : {}), ...(!entry.inside ? { inside: "The Research page needs this." } : {}), ...(!entry.githubUrl ? { githubUrl: "The Research page links to this." } : {}) };
    },
  },
  {
    id: "roles", name: "Experience", one: "role", about: "Internships, leadership and programmes, on Home and in the library.", page: "/#experience", ordered: true, named: true, built: true, kept: ["daten-and-wissen", "cybersecurity-research", "e-cell"],
    fields: [
      TITLE,
      { name: "kind", label: "Kind", type: "choice", options: ["Research", "Leadership", "Programme", "Internship"], required: true },
      { name: "organisation", label: "Organisation", type: "line", required: true, max: 160 },
      { name: "tenure", label: "When", type: "line", required: true, max: 80, help: "Such as Ongoing, Completed or June to August 2026." },
      { name: "summary", label: "Summary", type: "text", required: true, max: 600 },
      { name: "focus", label: "What it covered", type: "tags", more: true, help: "A word or two each. Only what the summary supports." },
      { name: "duties", label: "Duties", type: "lines", more: true, help: "One to a line. Only approved wording about an employer's work." },
    ],
    also: (entry): Record<string, string> => (entry.id === "daten-and-wissen" && !entry.duties ? { duties: "The Research page shows these." } : {}),
  },
  {
    id: "research", name: "Research articles", one: "research article", about: "Longer research writing, with a page of its own.", page: "/research", routes: ["/research/[slug]", "/sitemap.xml"], dated: "publishedAt", stamped: true,
    fields: [
      TITLE, SLUG_FIELD,
      { name: "description", label: "Summary", type: "text", required: true, max: 400 },
      { name: "text", label: "The article", type: "writing", can: ["callout", "videoEmbed"], required: true },
      { name: "status", label: "Status", type: "choice", options: ["In Progress", "Under Review", "Experimental", "Published"], required: true },
      { name: "domains", label: "Fields", type: "tags" },
      { name: "publishedAt", label: "Date", type: "date", required: true, help: "A date in the future keeps it hidden until then." },
      { name: "role", label: "Your role", type: "line", more: true, max: 120 },
      { name: "institution", label: "Institution or partner", type: "line", more: true, max: 160 },
      { name: "contributions", label: "Key contributions", type: "lines", more: true, help: "One to a line." },
      SEO,
    ],
  },
  {
    id: "letters", name: "Research notes", one: "research note", about: "Short letters in the Manuscript Room of the Research page.", page: "/research#manuscripts", ordered: true, stamped: true,
    fields: [TITLE, { name: "subtitle", label: "First line", type: "line", max: 200 }, { name: "content", label: "Text", type: "text", max: 900 }],
  },
  {
    id: "site", name: "Home and Contact", one: "page text", about: "Your introduction, certificates, links, and the noticeboard on Contact.", page: "/", single: true, built: true,
    fields: [
      { name: "intro", label: "Under your name on Home", type: "text", required: true, max: 200 },
      { name: "bio", label: "Who you are, in one sentence", type: "text", required: true, max: 200, help: "Used by search engines, the terminal and Sir Quillion." },
      { name: "headline", label: "Headline", type: "line", required: true, max: 100 },
      { name: "about", label: "About the builder", type: "part", required: true, of: [
        { name: "title", label: "Heading", type: "line", required: true, max: 90 }, { name: "lead", label: "Text", type: "text", required: true, max: 500 },
        { name: "focus", label: "What you keep coming back to", type: "tags", required: true }, { name: "quote", label: "Quotation", type: "line", required: true, max: 160 },
      ] },
      { name: "credentials", label: "Certificates", type: "rows", required: true, help: "Completed ones only. Add a provider or date once a certificate confirms it.", of: [{ name: "title", label: "Name", type: "line", required: true, max: 120 }, { name: "provider", label: "Provider", type: "line", max: 120 }, { name: "date", label: "Date", type: "line", max: 40 }] },
      { name: "links", label: "Where to find you", type: "part", required: true, of: [{ name: "email", label: "Email", type: "email", required: true }, { name: "github", label: "GitHub", type: "link", required: true }, { name: "linkedin", label: "LinkedIn", type: "link", required: true }, { name: "instagram", label: "Instagram", type: "link", required: true }] },
      { name: "excites", label: "What excites you", type: "rows", required: true, of: [{ name: "main", label: "Name", type: "line", required: true, max: 60 }, { name: "sub", label: "In a few words", type: "line", required: true, max: 140 }] },
      { name: "openFor", label: "Open for", type: "tags", required: true },
      { name: "currentFocus", label: "Current focus", type: "tags", required: true },
      { name: "quotes", label: "Quotations", type: "rows", required: true, of: [{ name: "words", label: "Words", type: "line", required: true, max: 160 }, { name: "on", label: "Subject", type: "line", required: true, max: 60 }] },
      { name: "subjects", label: "Subjects offered in the contact form", type: "tags", required: true },
    ],
  },
  {
    id: "facts", name: "Facts about you", one: "fact", about: "Education, the award, skills and research interests. Home, the library, search engines and Sir Quillion all read them here.", page: "/", single: true, built: true,
    fields: [
      { name: "education", label: "Education", type: "part", required: true, of: [{ name: "degree", label: "Degree", type: "line", required: true, max: 140 }, { name: "institution", label: "College", type: "line", required: true, max: 160 }, { name: "expected", label: "Expected graduation", type: "line", required: true, max: 20 }] },
      { name: "award", label: "Award", type: "part", required: true, of: [{ name: "title", label: "What you won", type: "line", required: true, max: 90 }, { name: "event", label: "Event", type: "line", required: true, max: 90 }] },
      { name: "interests", label: "Research interests", type: "tags", required: true },
      { name: "initiative", label: "Research initiative", type: "part", required: true, help: "CERT-In backs the initiative. Do not write that it certified or approved anything.", of: [{ name: "name", label: "Name", type: "line", required: true, max: 120 }, { name: "role", label: "Your role", type: "line", required: true, max: 90 }, { name: "summary", label: "Summary", type: "text", required: true, max: 400 }, { name: "scope", label: "What it covers", type: "text", required: true, max: 500 }, { name: "work", label: "What you have done", type: "text", required: true, max: 400 }] },
      { name: "now", label: "On the workbench in the AI Lab", type: "part", required: true, help: "What you are exploring now. No results, no company and no data.", of: [{ name: "title", label: "Title", type: "line", required: true, max: 90 }, { name: "status", label: "Status", type: "line", required: true, max: 30 }, { name: "text", label: "Text", type: "text", required: true, max: 500 }, { name: "caution", label: "What it is not", type: "text", required: true, max: 200 }] },
      { name: "skills", label: "Skills", type: "part", required: true, help: "The nine branches of the great oak on Home.", of: [
        { name: "ai", label: "Artificial intelligence", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "softdev", label: "Software development", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "data", label: "Data and analytics", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "aitools", label: "AI tools", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "cloud", label: "Cloud and DevOps", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "lead", label: "Leadership", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "business", label: "Business", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "design", label: "Design", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
        { name: "research", label: "Research", type: "part", required: true, of: [{ name: "title", label: "Name on the branch", type: "line", required: true, max: 40 }, { name: "about", label: "In a few words", type: "line", required: true, max: 60 }, { name: "skills", label: "Skills", type: "tags", required: true }] },
      ] },
    ],
  },
  {
    id: "pages", name: "Search and sharing", one: "page text", about: "What search engines and shared links show for each page, and the last words at the foot of two of them.", page: "/", single: true, built: true,
    fields: [
      { name: "home", label: "Home", type: "part", help: "Its description is your sentence in Home and Contact.", of: [SHARED] },
      ...[["projects", "Projects"], ["research", "Research"], ["ai-lab", "AI Lab"], ["blog", "Blog"], ["contact", "Contact"]].map(([name, label]): Field => ({ name, label, type: "part", required: true, of: [{ name: "description", label: "Description", type: "text", required: true, max: 200 }, SHARED] })),
      { name: "partings", label: "Last words", type: "part", required: true, of: [{ name: "blog", label: "At the foot of the Blog", type: "line", required: true, max: 90 }, { name: "contact", label: "At the foot of Contact", type: "line", required: true, max: 90 }] },
    ],
  },
];
export const kindOf = (id: string) => KINDS.find((kind) => kind.id === id);
export const keyOf = (entry: Entry) => String(entry.id ?? entry.slug ?? "");
export const nameOf = (kind: Kind, entry: Entry) => (kind.single ? kind.name : String(entry.title || "").trim() || `${String(entry.body ?? "").trim().slice(0, 60) || "Untitled"}`);

export const SLUG = /^[a-z0-9][a-z0-9-]{0,95}$/i;
export const slugFrom = (title: string) => title.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90).replace(/-+$/, "");
/** Pictures live on this site. Nothing is loaded from elsewhere. */
export const OWN_PICTURE = /^\/(uploads|project-images|media)\/[a-zA-Z0-9][\w-]*\.(webp|png|jpg)$/;

/** The whole site is written without long dashes. */
const DASH = "\u2014", NO_DASH = "It contains a long dash. Use a comma, a colon or a full stop instead.";
const words = (value: unknown) => (typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "");
const isRecord = (value: unknown): value is Entry => typeof value === "object" && value !== null && !Array.isArray(value);
const list = (value: unknown) => (Array.isArray(value) ? value : []);
/** Whether anything was written in it. */
export const filled = (value: unknown): boolean => (Array.isArray(value) ? value.length > 0 : isRecord(value) ? Object.values(value).some(filled) : Boolean(value));
/** A picture with its description, or what is wrong with it. */
function pictureOf(value: unknown): { kept?: Picture; problem?: string } {
  const { src, alt, width, height } = isRecord(value) ? value : {};
  if (!words(src)) return {};
  const kept = { src: words(src), alt: words(alt), ...(Number(width) > 0 && Number(height) > 0 ? { width: Number(width), height: Number(height) } : {}) };
  return { kept, problem: !OWN_PICTURE.test(kept.src) ? "Choose a picture from this site." : !kept.alt ? "Say what the picture shows, for people who cannot see it." : kept.alt.includes(DASH) ? NO_DASH : undefined };
}

/** Keeps only what the form asks for, and says what is wrong with it, by the name of the field. */
export function check(fields: readonly Field[], raw: unknown): { entry: Entry; problems: Record<string, string> } {
  const from = isRecord(raw) ? raw : {}, entry: Entry = {}, problems: Record<string, string> = {};
  for (const field of fields) {
    const { name, type, required, max, options, of = [] } = field, value = from[name];
    const wrong = (problem: string) => { problems[name] ??= problem; };
    let kept: unknown;
    if (type === "flag") kept = value === true;
    else if (type === "number") { kept = Number(value) > 0 ? Math.round(Number(value)) : undefined; }
    else if (type === "tags" || type === "lines" || type === "entries") {
      const all = [...new Set(list(value).map(words).filter(Boolean))].slice(0, 60);
      kept = all.length || type === "tags" || (name === "steps") ? all : undefined;
      if (required && !all.length) wrong("Add at least one.");
    } else if (type === "rows") {
      const rows = list(value).map((row) => check(of, row)).filter(({ entry: row }) => filled(row)), at = rows.findIndex((row) => Object.keys(row.problems).length);
      kept = rows.map((row) => row.entry);
      if (at >= 0) { const [part, problem] = Object.entries(rows[at].problems)[0]; wrong(`Row ${at + 1}, ${of.find((one) => one.name === part)?.label.toLowerCase()}: ${problem}`); }
      if (required && !rows.length) wrong("Add at least one.");
    } else if (type === "part") {
      const part = check(of, value), any = filled(part.entry);
      kept = any ? part.entry : undefined;
      if (any || required) for (const [key, problem] of Object.entries(part.problems)) problems[`${name}.${key}`] = problem;
    } else if (type === "picture") {
      const picture = pictureOf(value);
      kept = picture.kept;
      if (picture.problem) wrong(picture.problem);
      else if (!kept && required) wrong("Choose a picture.");
    } else if (type === "photos") {
      const photos = list(value).slice(0, field.most ?? 60).flatMap((one) => { const { kept: photo, problem } = pictureOf(one); if (!photo) return []; const more = isRecord(one) ? one : {}; return [{ photo: { ...photo, ...(words(more.caption) ? { caption: words(more.caption).slice(0, 300) } : {}), ...(words(more.place) ? { place: words(more.place).slice(0, 90) } : {}) }, problem: problem ?? (`${words(more.caption)}${words(more.place)}`.includes(DASH) ? NO_DASH : undefined) }]; });
      kept = photos.map(({ photo }) => photo);
      const at = photos.findIndex(({ problem }) => problem);
      if (at >= 0) wrong(`Photograph ${at + 1}: ${photos[at].problem}`);
      if (required && !photos.length) wrong("Add at least one photograph.");
    } else {
      const text = words(value);
      kept = text || undefined;
      if (required && !text) wrong("This is needed.");
      else if (text) {
        if (max && text.length > max) wrong(`Too long by ${text.length - max} characters.`);
        if (type === "slug" && !SLUG.test(text)) wrong("Use letters, numbers and hyphens only.");
        if (type === "link" && !/^https:\/\/[^\s/]+\.[^\s]+$/i.test(text)) wrong("Start with https://");
        if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) wrong("This is not an email address.");
        if (type === "choice" && options && !options.some((option) => (typeof option === "string" ? option : option.value) === text)) wrong("Choose one from the list.");
        if (type === "date") { if (Number.isNaN(Date.parse(text))) wrong("This is not a date."); else kept = new Date(text).toISOString(); }
        if (type === "writing") { const problem = proofread(text, field.can); if (problem) wrong(problem); }
        if (text.includes(DASH)) wrong(NO_DASH);
      }
    }
    if (kept !== undefined) entry[name] = kept;
  }
  return { entry, problems };
}

function proofread(text: string, can: Field["can"] = []): string | null {
  for (const block of readWriting(text)) {
    if (["callout", "videoEmbed", "diagram"].includes(block._type) && !(can as string[]).includes(block._type)) return `This page cannot show a ${{ callout: "box", videoEmbed: "video", diagram: "diagram" }[block._type]}.`;
    if (block._type === "image") {
      if (!OWN_PICTURE.test(String(block.src))) return "A picture has to be added with the Picture button.";
      if (!String(block.alt).trim()) return "A picture needs a few words about what it shows: ![like this](...)";
    }
    if (block._type === "diagram" && (block.steps as string[]).length < 2) return "A diagram needs at least two boxes.";
    const bad = block.children?.find(({ href }) => href && !/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href));
    if (bad) return `The link on “${bad.text}” does not lead anywhere safe.`;
  }
  return (text.match(/^```/gm)?.length ?? 0) % 2 ? "A code box or diagram is not closed. End it with ``` on a line of its own." : null;
}
