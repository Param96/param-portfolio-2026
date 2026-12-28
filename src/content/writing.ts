/**
 * How long text is written in the admin area, and how it is read back. It is kept as plain text in content/*.json.
 *
 *   ## Heading      - list      1. list      > quote      **bold**  *italic*  `code`  ~~gone~~  [words](address)
 *   ![what it shows](/uploads/name-1200x800.webp "caption")
 *   | a table | with a |      | --- | --- | under its first row
 *   > [!tip] A box: tip, note, info or warning
 *   @video https://youtu.be/...
 *   ```language file.py ... ```      ```diagram loop ... ``` with one box to a line, and "caption: ..." at the end
 *
 * A backslash before a sign prints the sign itself.
 */
export interface Span { text: string; marks?: string[]; href?: string }
export interface Block { _type: string; style?: string; listItem?: "bullet" | "number"; level?: number; children?: Span[]; /** A table: its rows, the first of them the heading. */ rows?: Span[][][]; [field: string]: unknown }

const MARKS: [sign: string, mark: string][] = [["**", "strong"], ["~~", "strike-through"], ["*", "em"]];

/** Where the closing sign is: not after a space, not escaped, and not half of a longer one. */
function closing(text: string, sign: string, from: number): number {
  // There is always something between the signs, even if it is only a printed sign.
  for (let i = from; i < text.length; i++) {
    if (text[i] === "\\") { i++; continue; }
    if (text[i] === "`") { const end = text.indexOf("`", i + 1); if (end > i + 1) { i = end; continue; } }
    if (i === from) continue;
    if (sign === "*" && text.startsWith("**", i)) { const end = closing(text, "**", i + 2); if (end > 0) { i = end + 1; continue; } }
    // In "***" the first star closes the slanted words inside the bold ones.
    if (text.startsWith(sign, i) && !/\s/.test(text[i - 1])) return sign === "**" && text[i + 2] === "*" ? i + 1 : i;
  }
  return -1;
}

export function spans(text: string, marks: string[] = [], href?: string): Span[] {
  const found: Span[] = [];
  let plain = "";
  const push = (words: string, more: string[] = []) => { if (words) found.push({ text: words, ...(marks.length + more.length ? { marks: [...marks, ...more] } : {}), ...(href ? { href } : {}) }); };
  const flush = () => { push(plain); plain = ""; };
  for (let i = 0; i < text.length; ) {
    if (text[i] === "\\" && /[\\`*~[\]#>@!|.)-]/.test(text[i + 1] ?? "")) { plain += text[i + 1]; i += 2; continue; }
    if (text[i] === "`") { const end = text.indexOf("`", i + 1); if (end > i + 1) { flush(); push(text.slice(i + 1, end), ["code"]); i = end + 1; continue; } }
    const link = !href && text[i] === "[" && /^\[((?:\\.|`[^`]+`|[^\]\\`])+)\]\(([^()\s]+(?:\([^()\s]*\)[^()\s]*)*)\)/.exec(text.slice(i));
    if (link) { flush(); found.push(...spans(link[1], marks, link[2])); i += link[0].length; continue; }
    const mark = MARKS.find(([sign]) => text.startsWith(sign, i) && /\S/.test(text[i + sign.length] ?? "")), end = mark ? closing(text, mark[0], i + mark[0].length) : -1;
    if (mark && end > 0) { flush(); found.push(...spans(text.slice(i + mark[0].length, end), [...marks, mark[1]], href)); i = end + mark[0].length; continue; }
    plain += text[i++];
  }
  flush();
  return found;
}

/** The size is part of a picture's name, so the page can leave room for it. */
export const sizeOf = (src: string) => { const size = /-(\d{1,5})x(\d{1,5})\.\w+$/.exec(src); return size ? { width: Number(size[1]), height: Number(size[2]) } : {}; };

const FENCE = /^```\s*(\S*)\s*(.*)$/, HEADING = /^(#{1,4})\s+(.+)$/, IMAGE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"(.*)")?\)$/, VIDEO = /^@video\s+(\S+)$/, ITEM = /^(\s*)(?:([-*])|\d{1,3}[.)])\s+(.+)$/, BOX = /^\[!(tip|note|info|warning)\]\s*/i;
const ROW = /^\|.*\|$/, RULE = /^\|(?:\s*:?-{3,}:?\s*\|)+$/;
const cells = (line: string) => line.slice(1, -1).split(/(?<!\\)\|/).map((cell) => spans(cell.trim()));
const starts = (line: string) => /^```/.test(line) || HEADING.test(line) || IMAGE.test(line) || VIDEO.test(line) || ITEM.test(line) || /^>/.test(line);

export function readWriting(text: string): Block[] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n"), blocks: Block[] = [];
  const say = (style: string, words: string, more: Partial<Block> = {}) => blocks.push({ _type: "block", style, children: spans(words), ...more });
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trimEnd();
    if (!line.trim()) continue;
    const fence = FENCE.exec(line);
    if (fence) {
      const held: string[] = [];
      while (++i < lines.length && lines[i].trimEnd() !== "```") held.push(lines[i]);
      const last = held.at(-1)?.match(/^caption:\s*(.+)$/i);
      if (fence[1] !== "diagram") blocks.push({ _type: "code", code: held.join("\n"), language: fence[1] || undefined, filename: fence[2] || undefined });
      else blocks.push({ _type: "diagram", steps: (last ? held.slice(0, -1) : held).map((step) => step.trim()).filter(Boolean), loop: fence[2].trim() === "loop", caption: last?.[1] });
      continue;
    }
    const heading = HEADING.exec(line), image = IMAGE.exec(line), video = VIDEO.exec(line), item = ITEM.exec(line);
    if (ROW.test(line) && RULE.test(lines[i + 1]?.trimEnd() ?? "")) {
      const rows = [cells(line)], wide = rows[0].length;
      for (i++; ROW.test(lines[i + 1]?.trimEnd() ?? ""); ) rows.push(cells(lines[++i].trimEnd()));
      blocks.push({ _type: "table", rows: rows.map((row) => Array.from({ length: wide }, (_, at) => row[at] ?? [])) });
      continue;
    }
    if (heading) say(`h${heading[1].length}`, heading[2]);
    else if (image) blocks.push({ _type: "image", src: image[2], alt: image[1], caption: image[3] || undefined, ...sizeOf(image[2]) });
    else if (video) blocks.push({ _type: "videoEmbed", url: video[1] });
    else if (item) say("normal", item[3], { listItem: item[2] ? "bullet" : "number", level: Math.min(4, 1 + Math.floor(item[1].length / 2)) });
    else if (line.startsWith(">")) {
      const held = [line];
      while (lines[i + 1]?.startsWith(">")) held.push(lines[++i].trimEnd());
      const words = held.map((part) => part.replace(/^>\s?/, "")).join("\n"), box = BOX.exec(words);
      if (box) blocks.push({ _type: "callout", type: box[1].toLowerCase(), text: words.slice(box[0].length) });
      else say("blockquote", words);
    } else {
      const held = [line];
      while (lines[i + 1]?.trim() && !starts(lines[i + 1]) && !(ROW.test(lines[i + 1].trimEnd()) && RULE.test(lines[i + 2]?.trimEnd() ?? ""))) held.push(lines[++i].trimEnd());
      say("normal", held.join("\n"));
    }
  }
  return blocks;
}

/* ---- And written back ---- */
const SIGN: Record<string, string> = { strong: "**", "strike-through": "~~", em: "*", code: "`" }, ORDER = ["strong", "strike-through", "em", "code"];
const plain = (text: string) => text.replace(/[\\`*~[\]|]/g, "\\$&");
/** Spans as text that reads back as the same spans. Room at the edge of a mark is moved outside it, where the signs need it to be. */
export function writeSpans(all: readonly Span[]): string {
  const link = (run: readonly Span[]) => (run[0].href ? `[${marked(run)}](${run[0].href})` : marked(run));
  const runs: Span[][] = [];
  for (const span of all) { if (!span.text) continue; const last = runs.at(-1); if (last && last[0].href === span.href) last.push(span); else runs.push([span]); }
  return runs.map(link).join("");
}
function marked(run: readonly Span[]): string {
  let made = "", open: string[] = [];
  const close = (keep: number) => { if (open.length <= keep) return; const room = /\s*$/.exec(made)![0]; made = made.slice(0, made.length - room.length) + open.slice(keep).reverse().map((mark) => SIGN[mark]).join("") + room; open = open.slice(0, keep); };
  for (const { text, marks = [] } of run) {
    const want = text.trim() ? ORDER.filter((mark) => marks.includes(mark)) : open.filter((mark) => marks.includes(mark) && mark !== "code");
    let same = 0; while (same < open.length && open[same] === want[same]) same++;
    close(same);
    const room = want.length > same ? /^\s*/.exec(text)![0] : "";
    made += room + want.slice(same).map((mark) => SIGN[mark]).join("");
    open = [...want];
    made += want.includes("code") ? text.slice(room.length).replace(/`/g, "'") : plain(text.slice(room.length));
  }
  close(0);
  return made;
}
/** A line that would begin with a sign gets a backslash in front of it. */
const guarded = (text: string) => text.split("\n").map((line) => line.trimEnd().replace(/^(\s*)(#{1,4}\s|>|@video|!\[|-\s)/, "$1\\$2").replace(/^(\s*\d{1,3})([.)])(?=\s)/, "$1\\$2")).filter((line, i, all) => line || (i > 0 && i < all.length - 1)).join("\n").replace(/\n{2,}/g, "\n");
const flat = (text: string) => text.replace(/\s*\n\s*/g, " ").trim();

/** Blocks as text, in the way described at the top. readWriting() gives the same blocks back. */
export function writeWriting(blocks: readonly Block[]): string {
  let made = "", before: Block | null = null;
  const counts: number[] = [];
  for (const block of blocks) {
    const words = writeSpans(block.children ?? []), say = (value: unknown) => (typeof value === "string" ? value : "");
    let text = "";
    if (block._type === "image") text = `![${say(block.alt).replace(/[[\]\n]/g, " ")}](${say(block.src)}${block.caption ? ` "${flat(say(block.caption))}"` : ""})`;
    else if (block._type === "videoEmbed") text = `@video ${say(block.url).trim()}`;
    else if (block._type === "code") text = `\`\`\`${[say(block.language) || (block.filename ? "text" : ""), say(block.filename)].filter(Boolean).join(" ")}\n${say(block.code).replace(/^```$/gm, "` ` `")}\n\`\`\``;
    else if (block._type === "callout") text = `> [!${say(block.type) || "note"}] ${say(block.text).split("\n").join("\n> ")}`;
    else if (block._type === "diagram") text = ["```diagram" + (block.loop ? " loop" : ""), ...((block.steps as string[]) ?? []), ...(block.caption ? [`caption: ${flat(say(block.caption))}`] : []), "```"].join("\n");
    else if (block._type === "table") { const row = (all: Span[][]) => `| ${all.map((cell) => flat(writeSpans(cell))).join(" | ")} |`, [head = [], ...rest] = block.rows ?? []; text = [row(head), `|${head.map(() => " --- |").join("")}`, ...rest.map(row)].join("\n"); }
    else if (block.listItem) {
      const level = block.level ?? 1;
      if (!before?.listItem) counts.length = 0;
      counts.length = Math.min(counts.length, level); counts[level - 1] = (counts[level - 1] ?? 0) + 1;
      text = `${"  ".repeat(level - 1)}${block.listItem === "number" ? `${counts[level - 1]}.` : "-"} ${flat(words)}`;
      if (!flat(words)) continue;
    } else if (/^h[1-4]$/.test(block.style ?? "")) { if (!flat(words)) continue; text = `${"#".repeat(Number(block.style![1]))} ${flat(words)}`; }
    else if (block.style === "blockquote") { if (!words.trim()) continue; text = words.split("\n").map((line) => `> ${line}`.trimEnd()).join("\n").replace(/^> \[!/, "> \\[!"); }
    else { text = guarded(words); if (!text.trim()) continue; }
    made += (made ? (before?.listItem && block.listItem ? "\n" : "\n\n") : "") + text;
    before = block;
  }
  return made;
}

/** Only the words, for searching. */
export const wordsOf = (blocks: Block[]) => blocks.flatMap(({ children, rows }) => (rows ? [rows.map((row) => row.map((cell) => cell.map(({ text }) => text).join("")).join(", ")).join(". ")] : children?.length ? [children.map(({ text }) => text).join("")] : [])).join("\n\n");
