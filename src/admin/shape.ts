import type { Block, Span } from "@/content/writing";
import { readWriting, writeWriting } from "@/content/writing";

/** The visual editor's own shape for text. Kept apart from the editor so that it can be tested without a browser. */
export interface Node { type: string; attrs?: Record<string, unknown>; content?: Node[]; text?: string; marks?: { type: string; attrs?: Record<string, unknown> }[] }
const MARK: Record<string, string> = { strong: "bold", em: "italic", "strike-through": "strike", code: "code" }, BACK = Object.fromEntries(Object.entries(MARK).map(([ours, theirs]) => [theirs, ours]));
/** Kinds of block that are filled in as a small form, not typed into. */
export const PIECES = ["image", "code", "callout", "videoEmbed", "diagram"] as const;

const inline = (spans: readonly Span[] = []): Node[] => spans.flatMap(({ text, marks = [], href }) => text.split("\n").flatMap((line, i): Node[] => [
  ...(i ? [{ type: "hardBreak" }] : []),
  ...(line ? [{ type: "text", text: line, marks: [...marks.map((mark) => ({ type: MARK[mark] })), ...(href ? [{ type: "link", attrs: { href } }] : [])] }] : []),
]));
const paragraph = (spans?: readonly Span[]): Node => { const content = inline(spans); return { type: "paragraph", ...(content.length ? { content } : {}) }; };

function lists(items: Block[], level: number): Node[] {
  const made: Node[] = [];
  for (let i = 0; i < items.length; ) {
    const type = items[i].listItem === "number" ? "orderedList" : "bulletList", rows: Node[] = [];
    while (i < items.length && ((items[i].level ?? 1) > level || (items[i].listItem === "number" ? "orderedList" : "bulletList") === type)) {
      const inside: Block[] = [], own = items[i++];
      while (i < items.length && (items[i].level ?? 1) > level) inside.push(items[i++]);
      rows.push({ type: "listItem", content: [paragraph(own.children), ...(inside.length ? lists(inside, level + 1) : [])] });
    }
    made.push({ type, content: rows });
  }
  return made;
}
export function toDoc(blocks: readonly Block[]): Node {
  const content: Node[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.listItem) { const items = [block]; while (blocks[i + 1]?.listItem) items.push(blocks[++i]); content.push(...lists(items, 1)); }
    else if (block._type === "table") content.push({ type: "table", content: (block.rows ?? []).map((row, line) => ({ type: "tableRow", content: row.map((cell) => ({ type: line ? "tableCell" : "tableHeader", content: [paragraph(cell)] })) })) });
    else if (block._type !== "block") content.push({ type: "piece", attrs: { block } });
    else if (/^h[1-4]$/.test(block.style ?? "")) content.push({ type: "heading", attrs: { level: Number(block.style![1]) }, content: inline(block.children) });
    else if (block.style === "blockquote") content.push({ type: "blockquote", content: [paragraph(block.children)] });
    else content.push(paragraph(block.children));
  }
  return { type: "doc", content: content.length ? content : [{ type: "paragraph" }] };
}

const spansIn = (nodes: Node[] = []): Span[] => nodes.flatMap((node): Span[] => {
  if (node.type === "hardBreak") return [{ text: "\n" }];
  if (!node.text) return node.content ? spansIn(node.content) : [];
  const marks = (node.marks ?? []).flatMap(({ type }) => BACK[type] ?? []), href = node.marks?.find(({ type }) => type === "link")?.attrs?.href;
  return [{ text: node.text, ...(marks.length ? { marks } : {}), ...(typeof href === "string" && href ? { href } : {}) }];
});
/** Several paragraphs where the format has room for one: in a list item, a quotation or a cell of a table. */
const joined = (nodes: Node[] = [], between: string) => nodes.flatMap((node, i): Span[] => [...(i ? [{ text: between }] : []), ...spansIn(node.content)]);
function itemsIn(list: Node, level: number): Block[] {
  return (list.content ?? []).flatMap(({ content = [] }) => {
    const deeper = content.filter(({ type }) => type.endsWith("List")), own = content.filter(({ type }) => !type.endsWith("List"));
    return [{ _type: "block", style: "normal", listItem: list.type === "orderedList" ? "number" as const : "bullet" as const, level: Math.min(level, 4), children: joined(own, " ") }, ...deeper.flatMap((one) => itemsIn(one, level + 1))];
  });
}
export const toBlocks = (doc: Node): Block[] => (doc.content ?? []).flatMap((node): Block[] => {
  if (node.type === "piece") { const block = node.attrs?.block as Block | undefined; return block && (PIECES as readonly string[]).includes(block._type) ? [block] : []; }
  if (node.type.endsWith("List")) return itemsIn(node, 1);
  if (node.type === "table") return [{ _type: "table", rows: (node.content ?? []).map((row) => (row.content ?? []).map((cell) => joined(cell.content, " "))) }];
  if (node.type === "heading") return [{ _type: "block", style: `h${Math.min(4, Number(node.attrs?.level) || 2)}`, children: spansIn(node.content) }];
  if (node.type === "blockquote") return [{ _type: "block", style: "blockquote", children: joined(node.content, "\n") }];
  return [{ _type: "block", style: "normal", children: spansIn(node.content) }];
});
export const textOf = (doc: Node) => writeWriting(toBlocks(doc));
/** Whether the visual editor can hold this text without changing how any of it reads. If not, it is edited as text. */
export const fits = (text: string) => { const read = readWriting(text); return JSON.stringify(readWriting(textOf(toDoc(read)))) === JSON.stringify(read); };
