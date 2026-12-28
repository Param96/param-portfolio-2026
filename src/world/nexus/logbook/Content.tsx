import Blocks, { type Parts } from "@/components/Blocks";
import type { Block } from "@/content/logbook";
import type { Block as Written } from "@/content/writing";

const parts: Parts = {
  // eslint-disable-next-line @next/next/no-img-element -- Pictures are made small when they are added.
  image: ({ src, alt, caption, width, height }) => <figure className="x-figure"><img src={String(src)} alt={String(alt)} width={Number(width)} height={Number(height)} loading="lazy" />{caption ? <figcaption>{String(caption)}</figcaption> : null}</figure>,
  code: ({ code, language, filename }) => <figure className="x-code">{filename || language ? <figcaption>{String(filename || language)}</figcaption> : null}<pre tabIndex={0}><code>{String(code)}</code></pre></figure>,
  diagram: ({ steps, loop, caption }) => <figure className="x-flow"><ol>{(steps as string[]).map((step, i) => <li key={i}>{step}</li>)}</ol>{loop ? <p>↺ and back to “{(steps as string[])[0]}”</p> : null}{caption ? <figcaption>{String(caption)}</figcaption> : null}</figure>,
  heading: ({ style }, children) => (style === "h4" ? <h5>{children}</h5> : <h4>{children}</h4>),
};
/** The body of a lab note. Fetched only when one is opened. */
export default function Content({ blocks }: { blocks: readonly Block[] }) {
  return <Blocks blocks={blocks as readonly Written[]} parts={parts} />;
}
