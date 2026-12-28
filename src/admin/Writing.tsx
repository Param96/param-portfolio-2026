"use client";

import { Bold, Code, Heading2, ImagePlus, Italic, Link2, List, Quote, StickyNote, Table2, Video, Workflow, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Field } from "@/lib/cms/kinds";
import Picker from "./Picker";
import { fits } from "./shape";

const Rich = dynamic(() => import("./Rich"), { ssr: false, loading: () => <div className="d-prose" aria-busy="true" /> });

const TOOLS: { name: string; Icon: LucideIcon; needs?: NonNullable<Field["can"]>[number] }[] = [
  { name: "Heading", Icon: Heading2 }, { name: "Bold", Icon: Bold }, { name: "Italic", Icon: Italic }, { name: "Link", Icon: Link2 }, { name: "List", Icon: List }, { name: "Quotation", Icon: Quote }, { name: "Code", Icon: Code }, { name: "Picture", Icon: ImagePlus }, { name: "Table", Icon: Table2 },
  { name: "Box", Icon: StickyNote, needs: "callout" }, { name: "Video", Icon: Video, needs: "videoEmbed" }, { name: "Diagram", Icon: Workflow, needs: "diagram" },
];

/** The page for long text. The buttons only write the signs described in content/writing.ts, so everything can also be typed. */
function Signs({ id, value, onChange, can = [], described }: { id: string; value: string; onChange: (value: string) => void; can?: Field["can"]; described?: string }) {
  const area = useRef<HTMLTextAreaElement>(null), [picking, setPicking] = useState(false);

  /** Types into the page, so that undo works as it does for the keyboard. */
  const type = (text: string, select?: [from: number, to: number]) => {
    const node = area.current!;
    node.focus();
    const from = node.selectionStart;
    if (!document.execCommand("insertText", false, text)) { node.setRangeText(text, from, node.selectionEnd, "end"); onChange(node.value); }
    if (select) node.setSelectionRange(from + select[0], from + select[1]);
  };
  const chosen = () => { const { value: all, selectionStart, selectionEnd } = area.current!; return all.slice(selectionStart, selectionEnd); };
  const around = (sign: string, empty: string) => { const words = chosen().trim() || empty; type(`${sign}${words}${sign}`, [sign.length, sign.length + words.length]); };
  const link = () => { const words = chosen().trim() || "words"; type(`[${words}](https://)`, [words.length + 3, words.length + 11]); };
  /** Puts a sign at the start of every chosen line. */
  const before = (sign: string) => {
    const node = area.current!, from = node.value.lastIndexOf("\n", node.selectionStart - 1) + 1, next = node.value.indexOf("\n", node.selectionEnd), to = next < 0 ? node.value.length : next;
    const lines = node.value.slice(from, to).split("\n"), off = lines.every((line) => line.startsWith(sign));
    node.setSelectionRange(from, to);
    type(lines.map((line) => (off ? line.slice(sign.length) : sign + line)).join("\n"));
  };
  /** Puts something on lines of its own, with room above and below. */
  const apart = (text: string, select?: string) => {
    const { value: all, selectionStart: from, selectionEnd: to } = area.current!, above = from === 0 || all.slice(0, from).endsWith("\n\n") ? "" : all[from - 1] === "\n" ? "\n" : "\n\n", below = all.slice(to).startsWith("\n\n") || to === all.length ? "" : "\n\n";
    const whole = above + text + below, at = select ? whole.indexOf(select) : -1;
    type(whole, at < 0 ? undefined : [at, at + select!.length]);
  };
  const keys = (event: KeyboardEvent) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
    const act = { b: () => around("**", "bold words"), i: () => around("*", "slanted words"), k: link }[event.key.toLowerCase()];
    if (act) { event.preventDefault(); act(); }
  };
  const use = (tool: string) => {
    switch (tool) {
      case "Heading": return before("## ");
      case "Bold": return around("**", "bold words");
      case "Italic": return around("*", "slanted words");
      case "Link": return link();
      case "List": return before("- ");
      case "Quotation": return before("> ");
      case "Code": return apart(`\`\`\`python\n${chosen() || "your code"}\n\`\`\``, "python");
      case "Picture": return setPicking(true);
      case "Table": return apart("| First | Second |\n| --- | --- |\n| one | two |", "First");
      case "Box": return apart(`> [!note] ${chosen() || "Worth knowing."}`, "Worth knowing.");
      case "Video": return apart("@video https://youtu.be/", "https://youtu.be/");
      case "Diagram": return apart("```diagram\nFirst box\nSecond box\nThird box\n```", "First box");
    }
  };
  return (
    <div className="d-writing">
      <div className="d-tools" role="group" aria-label="Writing tools">{TOOLS.filter(({ needs }) => !needs || can.includes(needs)).map(({ name, Icon }) => <button key={name} type="button" onClick={() => use(name)}><Icon aria-hidden="true" />{name}</button>)}</div>
      <textarea ref={area} id={id} value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={keys} aria-describedby={described} spellCheck />
      {picking && <Picker onClose={() => setPicking(false)} onPick={([{ src, alt }]) => { setPicking(false); apart(`![${alt || "What the picture shows"}](${src})`, alt ? undefined : "What the picture shows"); }} />}
      <details className="d-signs"><summary>What the signs mean</summary><p><code>## Heading</code> <code>**bold**</code> <code>*italic*</code> <code>`code`</code> <code>[words](https://…)</code> <code>- list</code> <code>1. numbered</code> <code>&gt; quotation</code></p><p>Leave an empty line between paragraphs. Put a backslash before a sign to print the sign itself.</p></details>
    </div>
  );
}

/** Long text, written as it will read, or as plain text with signs in it. Text the visual editor could not keep exactly is only offered as text. */
export default function Writing({ label, ...given }: { id: string; value: string; onChange: (value: string) => void; can?: Field["can"]; described?: string; label: string }) {
  const [signs, setSigns] = useState(false), exact = fits(given.value);
  return (
    <div>
      {signs || !exact ? <Signs {...given} /> : <Rich {...given} label={label} />}
      {exact ? <button type="button" className="d-switch" onClick={() => setSigns(!signs)}>{signs ? "Back to the visual editor" : "Edit as plain text"}</button> : <p className="d-help">The visual editor could not keep all of this exactly as it is, so it is shown as text.</p>}
    </div>
  );
}
