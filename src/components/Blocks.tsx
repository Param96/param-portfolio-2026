import { Fragment, type ReactNode } from "react";
import type { Block, Span } from "@/content/writing";
import { safeLink } from "@/content/stories";

/** How each kind of block is drawn. A page gives its own; anything it leaves out is not shown. */
export interface Parts {
  image?: (block: Block) => ReactNode;
  code?: (block: Block) => ReactNode;
  callout?: (block: Block) => ReactNode;
  videoEmbed?: (block: Block) => ReactNode;
  diagram?: (block: Block) => ReactNode;
  heading?: (block: Block, children: ReactNode) => ReactNode;
}

const TAGS: Record<string, "strong" | "em" | "code" | "del"> = { strong: "strong", em: "em", code: "code", "strike-through": "del" };
/** A new line inside a paragraph is a new line on the page. */
const lines = (text: string) => text.split("\n").map((line, i) => <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>);
const marked = ({ text, marks = [] }: Span) => [...marks].reverse().reduce<ReactNode>((inner, mark) => { const Tag = TAGS[mark]; return Tag ? <Tag>{inner}</Tag> : inner; }, lines(text));

function words(children: Span[] = []): ReactNode {
  // A link with a bold word in it is still one link.
  const runs: Span[][] = [];
  for (const span of children) { const last = runs.at(-1); if (span.href && last?.[0].href === span.href) last.push(span); else runs.push([span]); }
  return runs.map((run, i) => {
    const to = safeLink(run[0].href), inside = run.map((span, at) => <Fragment key={at}>{marked(span)}</Fragment>);
    return <Fragment key={i}>{to ? <a href={to} {...(/^https?:/i.test(to) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inside}</a> : inside}</Fragment>;
  });
}

/** One list, with any deeper ones inside the item they follow. */
function List({ items, level = 1 }: { items: Block[]; level?: number }) {
  const held: { item: Block; inside: Block[] }[] = [];
  for (const item of items) { if ((item.level ?? 1) > level && held.length) held.at(-1)!.inside.push(item); else held.push({ item, inside: [] }); }
  const Tag = items[0].listItem === "number" ? "ol" : "ul";
  return <Tag>{held.map(({ item, inside }, i) => <li key={i}>{words(item.children)}{inside.length > 0 && <List items={inside} level={level + 1} />}</li>)}</Tag>;
}

export default function Blocks({ blocks, parts }: { blocks: readonly Block[]; parts: Parts }) {
  const shown: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i], key = i;
    if (block._type === "table") {
      const [head = [], ...rows] = block.rows ?? [];
      // Wide tables are moved sideways inside their own box, by hand or by keyboard.
      shown.push(<div key={key} className="t-wrap" tabIndex={0} role="region" aria-label="Table"><table><thead><tr>{head.map((cell, at) => <th key={at} scope="col">{words(cell)}</th>)}</tr></thead><tbody>{rows.map((row, line) => <tr key={line}>{row.map((cell, at) => <td key={at}>{words(cell)}</td>)}</tr>)}</tbody></table></div>);
      continue;
    }
    if (block._type !== "block") { shown.push(<Fragment key={key}>{parts[block._type as keyof Parts]?.(block, null)}</Fragment>); continue; }
    if (block.listItem) {
      const items = [block];
      // A list ends where another kind begins at the same depth.
      while (blocks[i + 1]?.listItem && (blocks[i + 1].listItem === block.listItem || (blocks[i + 1].level ?? 1) > (block.level ?? 1))) items.push(blocks[++i]);
      shown.push(<List key={key} items={items} level={block.level ?? 1} />);
      continue;
    }
    const inside = words(block.children);
    if (/^h[1-4]$/.test(block.style ?? "")) shown.push(<Fragment key={key}>{parts.heading?.(block, inside) ?? <h2>{inside}</h2>}</Fragment>);
    else shown.push(block.style === "blockquote" ? <blockquote key={key}>{inside}</blockquote> : <p key={key}>{inside}</p>);
  }
  return <>{shown}</>;
}
