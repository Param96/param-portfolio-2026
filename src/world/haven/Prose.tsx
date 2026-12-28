import Blocks, { type Parts } from "@/components/Blocks";
import { safeLink, video, type Block, type Heading } from "@/content/stories";

const words = (value: unknown) => (typeof value === "string" && value.trim() ? value : undefined);
const NOTES: Record<string, string> = { tip: "A tip", warning: "Careful", note: "A note", info: "Good to know" };

const parts = (titles: Map<Block, Heading>): Parts => ({
  image: ({ src, alt, caption, width, height }) => (words(src) ? (
    // eslint-disable-next-line @next/next/no-img-element -- Pictures are made small when they are added.
    <figure className="h-figure"><img src={String(src)} alt={words(alt) ?? ""} width={Number(width) || undefined} height={Number(height) || undefined} loading="lazy" />{words(caption) && <figcaption>{String(caption)}</figcaption>}</figure>
  ) : null),
  code: ({ code, language, filename }) => <figure className="h-code">{(words(filename) || words(language)) && <figcaption>{String(filename || language)}</figcaption>}<pre tabIndex={0}><code>{String(code)}</code></pre></figure>,
  callout: ({ type, text }) => (words(text) ? <aside className="h-callout" data-type={String(type)}><strong>{NOTES[String(type)] ?? NOTES.note}</strong><p>{String(text)}</p></aside> : null),
  videoEmbed: ({ url }) => {
    const found = video(url), href = safeLink(url);
    return found ? <iframe className="h-video" src={found.embed} title={`Video on ${found.name}`} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" /> : href ? <p><a href={href} target="_blank" rel="noopener noreferrer">Watch the video</a></p> : null;
  },
  // The article's title is the page's one first-level heading, so its own start at the second.
  heading: (block, children) => { const id = titles.get(block)?.id, Tag = block.style === "h4" ? "h4" : block.style === "h3" ? "h3" : "h2"; return <Tag id={id}>{children}</Tag>; },
});

/** An article's own words, set on parchment. */
export default function Prose({ blocks, titles }: { blocks: Block[]; titles: Map<Block, Heading> }) {
  return <div className="h-prose"><Blocks blocks={blocks} parts={parts(titles)} /></div>;
}
