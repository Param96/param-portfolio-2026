import type { Metadata } from "next";
import { AUTHOR_EMAIL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What this website records about visitors, and which services process it.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "Visits",
    text: "PostHog and Google Analytics record how pages are used, such as pages viewed, clicks and errors. Both may use cookies or browser storage.",
  },
  {
    title: "Live visitor count",
    text: "The server counts active visitors using a scrambled ID made from your IP address and browser details. The IP address itself is not saved in that count, the ID changes daily, and inactive entries are removed within about an hour.",
  },
  {
    title: "Contact form",
    text: "Your name, email address, reason and message are sent to my inbox through Resend. I use them to reply. To limit spam, the server keeps a scrambled ID for up to an hour.",
  },
  {
    title: "AI assistant",
    text: "Questions you type into the assistant are sent to Google's Gemini service to produce an answer. Please leave out anything private.",
  },
  {
    title: "Hosting and sign-in",
    text: "Vercel hosts the site and handles standard request data, including IP addresses. Clerk manages sign-in and may set cookies.",
  },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-6 pb-24 pt-40 font-inter text-[var(--text-main)]">
      <h1 className="font-fraunces text-4xl md:text-5xl">Privacy</h1>
      <p className="mt-6 text-lg leading-relaxed text-[var(--text-dim)]">
        This is a personal portfolio. This page lists what it records and why.
      </p>
      {SECTIONS.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="font-fraunces text-2xl">{section.title}</h2>
          <p className="mt-3 leading-relaxed text-[var(--text-dim)]">{section.text}</p>
        </section>
      ))}
      <p className="mt-12 leading-relaxed text-[var(--text-dim)]">
        To ask about your data or have a message deleted, email{" "}
        <a href={`mailto:${AUTHOR_EMAIL}`} className="text-[var(--text-main)] underline underline-offset-4">
          {AUTHOR_EMAIL}
        </a>
        .
      </p>
    </article>
  );
}
