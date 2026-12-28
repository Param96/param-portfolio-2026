import type { Page } from "./pages";

/** What he says when somebody walks up. Page-specific lines replace the first one; the button beside it never changes. */
export const INVITATION = "Greetings, traveller! Curious about the mind behind this kingdom?";
export const LATE = "Hm? I was not asleep. Curious about the mind behind this kingdom?";

/** Offered under the conversation: chapters he knows by heart (kingdom/story.ts), and questions that go to the assistant like any other. */
export const LIKED = {
  home: { chapters: ["who", "study", "work", "research", "projects", "leadership", "skills", "contact"], questions: [] },
  projects: { chapters: ["projects"], questions: ["Which AI repositories has Param built?", "Show his Python repositories", "Which repositories have the most stars?", "What has he updated recently?", "Which repositories have live demos?"] },
  research: { chapters: ["research", "work", "projects"], questions: ["What is the AI Verify Agent?"] },
  lab: { chapters: [], questions: ["Why was the perfect score bad news?", "Does a bigger network catch more spam?", "When is a model worse than a guess?", "How do his agents hand over work?", "How does Sir Quillion find his answers?", "What is Param exploring now?"] },
  journal: { chapters: ["who"], questions: ["What does he write about?", "What is his newest article about?"] },
  contact: { chapters: ["contact", "who", "work"], questions: ["What is Param open for?", "What kind of work excites him?", "What is he focused on now?"] },
  elsewhere: { chapters: ["who", "projects", "contact"], questions: [] },
} as const satisfies Record<Page, { chapters: readonly string[]; questions: readonly string[] }>;
