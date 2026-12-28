"use client";

import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import { mergeAttributes, Node as Extension, EditorContent, NodeViewWrapper, ReactNodeViewRenderer, useEditor, useEditorState, type Editor, type NodeViewProps } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Code, Code2, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, StickyNote, Strikethrough, Table2, Undo2, Video, Workflow, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { readWriting, type Block } from "@/content/writing";
import type { Piece } from "@/lib/cms/kinds";
import Picker from "./Picker";
import { textOf, toDoc, type Node } from "./shape";

const NAMES: Record<string, string> = { image: "Picture", code: "Code", callout: "Box", videoEmbed: "Video", diagram: "Diagram" };
const say = (value: unknown) => (typeof value === "string" ? value : "");

/** A picture, box, video, diagram or piece of code: a small form in the middle of the text. */
function PieceView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const block = node.attrs.block as Block, set = (more: object) => updateAttributes({ block: { ...block, ...more } });
  const line = (label: string, name: string, hint = "") => <label>{label}<input type="text" value={say(block[name])} placeholder={hint} onChange={(event) => set({ [name]: event.target.value || undefined })} /></label>;
  const area = (label: string, value: string, change: (text: string) => void, code = false) => <label>{label}<textarea className={code ? "d-code" : undefined} rows={Math.min(16, value.split("\n").length + 1)} value={value} spellCheck={!code} onChange={(event) => change(event.target.value)} /></label>;
  return (
    <NodeViewWrapper className="d-piece" data-selected={selected || undefined} contentEditable={false}>
      <header data-drag-handle><strong>{NAMES[block._type]}</strong><button type="button" className="d-icon" aria-label={`Remove this ${NAMES[block._type].toLowerCase()}`} onClick={deleteNode}><X aria-hidden="true" /></button></header>
      {block._type === "image" && <>
        {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
        <img src={say(block.src)} alt={say(block.alt)} />{line("What it shows", "alt")}{line("Caption (optional)", "caption")}</>}
      {block._type === "callout" && <><label>Kind<select value={say(block.type)} onChange={(event) => set({ type: event.target.value })}><option value="note">Note</option><option value="tip">Tip</option><option value="info">Good to know</option><option value="warning">Careful</option></select></label>{area("Words", say(block.text), (text) => set({ text }))}</>}
      {block._type === "videoEmbed" && line("Address on YouTube or Vimeo", "url", "https://youtu.be/…")}
      {block._type === "diagram" && <>{area("Boxes, one to a line", ((block.steps as string[]) ?? []).join("\n"), (text) => set({ steps: text.split("\n") }))}<label className="d-choice"><input type="checkbox" checked={block.loop === true} onChange={(event) => set({ loop: event.target.checked })} />It goes back to the first box</label>{line("Caption (optional)", "caption")}</>}
      {block._type === "code" && <><div className="d-two">{line("Language (optional)", "language", "python")}{line("File name (optional)", "filename")}</div>{area("Code", say(block.code), (code) => set({ code }), true)}</>}
    </NodeViewWrapper>
  );
}
const PieceNode = Extension.create({
  name: "piece", group: "block", atom: true, draggable: true, selectable: true,
  addAttributes: () => ({ block: { default: null, parseHTML: (element: HTMLElement) => { try { return JSON.parse(element.getAttribute("data-block") ?? "null"); } catch { return null; } }, renderHTML: ({ block }: { block: Block }) => ({ "data-block": JSON.stringify(block) }) } }),
  parseHTML: () => [{ tag: "div[data-block]" }],
  renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes)],
  addNodeView: () => ReactNodeViewRenderer(PieceView, { stopEvent: ({ event }) => event.target instanceof HTMLElement && !!event.target.closest("input, textarea, select, button, label") }),
});
const FRESH: Record<string, Block> = {
  callout: { _type: "callout", type: "note", text: "" }, videoEmbed: { _type: "videoEmbed", url: "" }, diagram: { _type: "diagram", steps: ["First box", "Second box"], loop: false }, code: { _type: "code", code: "" },
};

function Tools({ editor, can, onPicture }: { editor: Editor; can: readonly Piece[]; onPicture: () => void }) {
  const [address, setAddress] = useState<string | null>(null);
  const on = useEditorState({ editor, selector: ({ editor: now }) => ({ h2: now.isActive("heading", { level: 2 }), h3: now.isActive("heading", { level: 3 }), bold: now.isActive("bold"), italic: now.isActive("italic"), strike: now.isActive("strike"), code: now.isActive("code"), link: now.isActive("link"), bullet: now.isActive("bulletList"), number: now.isActive("orderedList"), quote: now.isActive("blockquote"), table: now.isActive("table"), undo: now.can().undo(), redo: now.can().redo() }) });
  const go = () => editor.chain().focus(), put = (type: string) => go().insertContent({ type: "piece", attrs: { block: FRESH[type] } }).run();
  const tool = (name: string, Icon: LucideIcon, act: () => void, active?: boolean, off?: boolean) => <button key={name} type="button" title={name} aria-label={name} aria-pressed={active} disabled={off} onClick={act}><Icon aria-hidden="true" /></button>;
  const link = () => { const to = address?.trim() ?? ""; if (to) go().extendMarkRange("link").setLink({ href: /^(https?:|mailto:|\/|#)/i.test(to) ? to : `https://${to}` }).run(); else go().extendMarkRange("link").unsetLink().run(); setAddress(null); };
  return (
    <div className="d-tools" role="group" aria-label="Writing tools">
      {tool("Heading", Heading2, () => go().toggleHeading({ level: 2 }).run(), on.h2)}{tool("Smaller heading", Heading3, () => go().toggleHeading({ level: 3 }).run(), on.h3)}<i />
      {tool("Bold", Bold, () => go().toggleBold().run(), on.bold)}{tool("Italic", Italic, () => go().toggleItalic().run(), on.italic)}{tool("Crossed out", Strikethrough, () => go().toggleStrike().run(), on.strike)}{tool("Code in a sentence", Code, () => go().toggleCode().run(), on.code)}
      {tool("Link", Link2, () => setAddress(address === null ? say(editor.getAttributes("link").href) : null), on.link)}<i />
      {tool("List", List, () => go().toggleBulletList().run(), on.bullet)}{tool("Numbered list", ListOrdered, () => go().toggleOrderedList().run(), on.number)}{tool("Quotation", Quote, () => go().toggleBlockquote().run(), on.quote)}<i />
      {tool("Picture", ImagePlus, onPicture)}{tool("Table", Table2, () => go().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), on.table, on.table)}{tool("Code box", Code2, () => put("code"))}
      {can.includes("callout") && tool("Box", StickyNote, () => put("callout"))}{can.includes("videoEmbed") && tool("Video", Video, () => put("videoEmbed"))}{can.includes("diagram") && tool("Diagram", Workflow, () => put("diagram"))}<i />
      {tool("Undo", Undo2, () => go().undo().run(), undefined, !on.undo)}{tool("Redo", Redo2, () => go().redo().run(), undefined, !on.redo)}
      {address !== null && <div className="d-linkbar"><label>Where it leads<input type="text" value={address} autoFocus placeholder="https://… or /projects" onChange={(event) => setAddress(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); link(); } if (event.key === "Escape") setAddress(null); }} /></label><button type="button" className="d-small" onClick={link}>{address.trim() ? "Set the link" : "Remove the link"}</button></div>}
      {on.table && <div className="d-linkbar">{([["Row below", () => go().addRowAfter().run()], ["Column after", () => go().addColumnAfter().run()], ["Remove row", () => go().deleteRow().run()], ["Remove column", () => go().deleteColumn().run()], ["Remove table", () => go().deleteTable().run()]] as const).map(([name, act]) => <button key={name} type="button" className="d-small" onClick={act}>{name}</button>)}</div>}
    </div>
  );
}

/** Long text as it will read. What is saved is still the plain text described in content/writing.ts. */
export default function Rich({ id, value, onChange, can = [], described, label }: { id: string; value: string; onChange: (value: string) => void; can?: readonly Piece[]; described?: string; label: string }) {
  const last = useRef(value), tell = useRef(onChange), [picking, setPicking] = useState(false);
  useEffect(() => { tell.current = onChange; });
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ codeBlock: false, horizontalRule: false, underline: false, heading: { levels: [1, 2, 3, 4] }, link: { openOnClick: false, autolink: false, protocols: ["mailto"], HTMLAttributes: { rel: null, target: null } } }), Table.configure({ resizable: false }), TableRow, TableHeader.extend({ content: "paragraph" }), TableCell.extend({ content: "paragraph" }), PieceNode],
    content: toDoc(readWriting(value)) as never,
    editorProps: { attributes: { id, class: "d-prose", role: "textbox", "aria-multiline": "true", "aria-label": label, ...(described ? { "aria-describedby": described } : {}) } },
    onUpdate: ({ editor: now }) => { last.current = textOf(now.getJSON() as Node); tell.current(last.current); },
  });
  // Words put in from elsewhere, such as an earlier version.
  useEffect(() => { if (editor && value !== last.current) { last.current = value; editor.commands.setContent(toDoc(readWriting(value)) as never, { emitUpdate: false }); } }, [editor, value]);
  if (!editor) return <div className="d-prose" aria-busy="true" />;
  return (
    <div className="d-rich">
      <Tools editor={editor} can={can} onPicture={() => setPicking(true)} />
      <EditorContent editor={editor} />
      {picking && <Picker onClose={() => setPicking(false)} onPick={([item]) => { setPicking(false); editor.chain().focus().insertContent({ type: "piece", attrs: { block: { _type: "image", src: item.src, alt: item.alt, caption: item.caption || undefined, width: item.width, height: item.height } } }).run(); }} />}
    </div>
  );
}
