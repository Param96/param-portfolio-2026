import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRIVACY_APPROVED, PRIVACY_SHOWN } from "@/content/terms";
import { AUTHOR_EMAIL, pageMetadata } from "@/lib/seo";
import Records, { Clause, type Mark } from "@/world/plain/Records";

export const metadata: Metadata = pageMetadata({ index: PRIVACY_APPROVED, title: "Privacy Policy", description: "What this website records about visitors, and which services process it.", path: "/privacy" });

const SECTIONS: { title: string; mark: Mark; text: string[] }[] = [
  {
    title: "Visits",
    mark: "visits",
    text: [
      "PostHog and Google Analytics record how pages are used, such as pages viewed, clicks and errors. Both may use cookies or browser storage.",
      "Analytics starts when you arrive. There is currently no choice on this site to accept or refuse it first.",
    ],
  },
  {
    title: "Live visitor count",
    mark: "count",
    text: [
      "The server counts active visitors using a scrambled ID made from your IP address and browser details. The IP address itself is not saved in that count, the ID changes daily, and inactive entries are removed within about an hour.",
      "The database that holds these scrambled IDs is run by Upstash.",
    ],
  },
  {
    title: "Contact form",
    mark: "letter",
    text: [
      "Your name, email address, reason and message are sent to my inbox through Resend. I use them to reply. To limit spam, the server keeps a scrambled ID for up to an hour.",
      "Contact messages are delivered to my email inbox. I do not maintain a separate database of contact messages. Messages are retained in my inbox until I delete them. The email delivery provider may retain associated records according to its own retention policies.",
      "The scrambled ID for limiting spam is held in the same Upstash database.",
    ],
  },
  {
    title: "AI assistant",
    mark: "feather",
    text: [
      "Questions you type into the assistant are sent to Google's Gemini service to produce an answer. Please leave out anything private.",
      "Up to three of your earlier questions may be sent with a new one, so that the assistant can follow the conversation.",
      "The site currently uses Gemini's free plan. Google's terms for it allow Google to use questions and answers to improve its products, and people may review them. Those terms differ for the European Economic Area, Switzerland and the UK.",
      "To limit overuse, the server temporarily processes your IP address in its memory. It is not written to a database for this.",
    ],
  },
  {
    title: "Settings in your browser",
    mark: "change",
    text: [
      "Your music settings, preferences, discoveries, bookmarked articles and number of visits are stored in your own browser, so that the site remembers them.",
    ],
  },
  {
    title: "Hosting and sign-in",
    mark: "key",
    text: [
      "Vercel hosts the site and handles standard request data, including IP addresses. Clerk manages sign-in and may set cookies.",
    ],
  },
];

export default function PrivacyPage() {
  if (!PRIVACY_SHOWN) notFound();
  return (
    <Records room="study">
      {!PRIVACY_APPROVED && <p className="y-draft">Draft for Param’s review. Not published.</p>}
      <h1>Privacy</h1>
      <p className="y-lead">This is a personal portfolio. This page lists what it records and why.</p>
      {SECTIONS.map(({ title, mark, text }) => <Clause key={title} title={title} mark={mark}>{text.map((words) => <p key={words}>{words}</p>)}</Clause>)}
      <p className="y-last">
        To ask about your data or have a message deleted, email{" "}
        <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a>.
      </p>
    </Records>
  );
}
