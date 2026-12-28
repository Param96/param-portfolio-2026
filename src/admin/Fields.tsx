"use client";

import { ArrowDown, ArrowUp, ImagePlus, Plus, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Entry, Field, Picture } from "@/lib/cms/kinds";
import type { Photo } from "@/content/travels";
import Picker from "./Picker";
import Writing from "./Writing";

export interface Other { slug: string; title: string }
interface Given { field: Field; path: string; value: unknown; onChange: (value: unknown) => void; problems: Record<string, string>; others: Other[]; /** The address is settled once something is published. */ fixed?: boolean }
const words = (value: unknown) => (typeof value === "string" ? value : "");
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const record = (value: unknown): Entry => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Entry) : {});
/** A date as the browser's own date box wants it, in the writer's own time. */
const boxed = (iso: string) => { const at = new Date(iso); return Number.isNaN(at.getTime()) ? "" : new Date(at.getTime() - at.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

function Tags({ id, value, onChange, described }: { id: string; value: string[]; onChange: (value: string[]) => void; described?: string }) {
  const [typed, setTyped] = useState("");
  const add = () => { const more = typed.split(",").map((one) => one.trim()).filter(Boolean); if (more.length) onChange([...new Set([...value, ...more])]); setTyped(""); };
  return (
    <div className="d-tags">
      {value.length > 0 && <ul>{value.map((tag) => <li key={tag}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((one) => one !== tag))}><X aria-hidden="true" /></button></li>)}</ul>}
      <input id={id} type="text" value={typed} placeholder="Type one and press Enter" aria-describedby={described} onChange={(event) => setTyped(event.target.value)} onBlur={add} onKeyDown={(event) => { if (event.key === "Enter" || event.key === ",") { event.preventDefault(); add(); } }} />
    </div>
  );
}

function PictureBox({ id, value, onChange, described }: { id: string; value: unknown; onChange: (value: Picture | undefined) => void; described?: string }) {
  const { src, alt, ...size } = record(value) as unknown as Picture, [picking, setPicking] = useState(false);
  return (
    <div className="d-picture">
      {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
      {src && <img src={src} alt={words(alt)} />}
      <div>
        <button type="button" id={id} className="d-small" aria-describedby={described} onClick={() => setPicking(true)}><ImagePlus aria-hidden="true" />{src ? "Choose another" : "Choose a picture"}</button>
        {src && <button type="button" className="d-small" onClick={() => onChange(undefined)}><X aria-hidden="true" />Remove</button>}
        {src && <label>What it shows<input type="text" value={words(alt)} onChange={(event) => onChange({ src, ...size, alt: event.target.value })} /></label>}
      </div>
      {picking && <Picker onClose={() => setPicking(false)} onPick={([item]) => { setPicking(false); onChange({ src: item.src, alt: item.alt || words(alt), width: item.width, height: item.height }); }} />}
    </div>
  );
}

/** Many photographs at once, each with its own words. */
function Photos({ id, value, onChange, described, most = 60 }: { id: string; value: Photo[]; onChange: (value: Photo[]) => void; described?: string; most?: number }) {
  const [picking, setPicking] = useState(false), swap = (a: number, b: number) => { const next = [...value]; [next[a], next[b]] = [next[b], next[a]]; onChange(next); };
  const set = (i: number, more: Partial<Photo>) => onChange(value.map((photo, at) => (at === i ? { ...photo, ...more } : photo)));
  return (
    <div className="d-photos">
      {value.length > 0 && <ol>{value.map(({ src, alt, caption, place }, i) => (
        <li key={`${src}-${i}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Shown to an administrator only, straight from the library. */}
          <img src={src} alt="" loading="lazy" />
          <div>
            <label>What it shows<input type="text" value={words(alt)} onChange={(event) => set(i, { alt: event.target.value })} /></label>
            <label>Caption <small>(optional)</small><input type="text" value={words(caption)} onChange={(event) => set(i, { caption: event.target.value || undefined })} /></label>
            <label>Place <small>(optional)</small><input type="text" value={words(place)} onChange={(event) => set(i, { place: event.target.value || undefined })} /></label>
          </div>
          <span className="d-moves">
            <button type="button" aria-label={`Move photograph ${i + 1} earlier`} disabled={i === 0} onClick={() => swap(i, i - 1)}><ArrowUp aria-hidden="true" /></button>
            <button type="button" aria-label={`Move photograph ${i + 1} later`} disabled={i === value.length - 1} onClick={() => swap(i, i + 1)}><ArrowDown aria-hidden="true" /></button>
            <button type="button" aria-label={`Take out photograph ${i + 1}`} onClick={() => onChange(value.filter((_, at) => at !== i))}><X aria-hidden="true" /></button>
          </span>
        </li>
      ))}</ol>}
      <button type="button" id={id} className="d-small" aria-describedby={described} disabled={value.length >= most} onClick={() => setPicking(true)}><ImagePlus aria-hidden="true" />Add photographs</button>
      {picking && <Picker many onClose={() => setPicking(false)} onPick={(items) => { setPicking(false); onChange([...value, ...items.map(({ src, alt, caption, width, height }) => ({ src, alt, width, height, ...(caption ? { caption } : {}) }))].slice(0, most)); }} />}
    </div>
  );
}

function Rows({ field, path, value, onChange, others }: Given) {
  const rows = list(value).map(record), swap = (a: number, b: number) => { const next = [...rows]; [next[a], next[b]] = [next[b], next[a]]; onChange(next); };
  return (
    <div className="d-rows">
      <ol>{rows.map((row, i) => (
        <li key={i}>
          <div className="d-row">{field.of!.map((part) => <FieldBox key={part.name} field={part} path={`${path}.${i}.${part.name}`} value={row[part.name]} others={others} problems={{}} onChange={(next) => onChange(rows.map((one, at) => (at === i ? { ...one, [part.name]: next } : one)))} />)}</div>
          <span className="d-moves">
            <button type="button" aria-label={`Move row ${i + 1} up`} disabled={i === 0} onClick={() => swap(i, i - 1)}><ArrowUp aria-hidden="true" /></button>
            <button type="button" aria-label={`Move row ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => swap(i, i + 1)}><ArrowDown aria-hidden="true" /></button>
            <button type="button" aria-label={`Remove row ${i + 1}`} onClick={() => onChange(rows.filter((_, at) => at !== i))}><X aria-hidden="true" /></button>
          </span>
        </li>
      ))}</ol>
      <button type="button" className="d-small" onClick={() => onChange([...rows, {}])}><Plus aria-hidden="true" />{field.name === "pages" ? "Add a page" : "Add a row"}</button>
    </div>
  );
}

export default function FieldBox(given: Given) {
  const { field, path, value, onChange, problems, others, fixed } = given, { type, label, help, required, max, options, of } = field;
  const id = `f-${path.replace(/\./g, "-")}`, problem = problems[path], described = [help && `${id}-help`, problem && `${id}-problem`].filter(Boolean).join(" ") || undefined;
  const common = { id, "aria-describedby": described, "aria-invalid": problem ? true : undefined, "aria-required": required || undefined };
  const notes = <>{help && <p id={`${id}-help`} className="d-help">{help}</p>}{problem && <p id={`${id}-problem`} className="d-problem">{problem}</p>}</>;
  const name = <>{label}{!required && !["flag", "part"].includes(type) && <small> (optional)</small>}</>;

  if (type === "flag") return <div className="d-field d-flag"><label><input type="checkbox" checked={value === true} onChange={(event) => onChange(event.target.checked)} {...common} />{label}</label>{notes}</div>;
  if (type === "part") return <fieldset className="d-part"><legend>{label}</legend>{notes}{of!.map((part) => <FieldBox key={part.name} {...given} field={part} path={`${path}.${part.name}`} value={record(value)[part.name]} onChange={(next) => onChange({ ...record(value), [part.name]: next })} />)}</fieldset>;
  if (type === "rows") return <fieldset className="d-part"><legend>{name}</legend>{notes}<Rows {...given} /></fieldset>;
  if (type === "entries") return <fieldset className="d-part"><legend>{name}</legend>{notes}{others.length ? others.map(({ slug, title }) => <label key={slug} className="d-choice"><input type="checkbox" checked={list(value).includes(slug)} onChange={(event) => onChange(event.target.checked ? [...list(value), slug] : list(value).filter((one) => one !== slug))} />{title}</label>) : <p>There is nothing else to choose from yet.</p>}</fieldset>;

  let box: ReactNode;
  if (type === "writing") box = <Writing id={id} value={words(value)} onChange={onChange} can={field.can} described={described} label={label} />;
  else if (type === "tags") box = <Tags id={id} value={list(value).map(words)} onChange={onChange} described={described} />;
  else if (type === "picture") box = <PictureBox id={id} value={value} onChange={onChange} described={described} />;
  else if (type === "photos") box = <Photos id={id} value={list(value) as Photo[]} onChange={onChange} described={described} most={field.most} />;
  else if (type === "lines") box = <textarea {...common} className="d-short" value={list(value).map(words).join("\n")} onChange={(event) => onChange(event.target.value ? event.target.value.split("\n") : [])} />;
  else if (type === "text") box = <textarea {...common} className="d-short" value={words(value)} onChange={(event) => onChange(event.target.value)} />;
  else if (type === "choice") box = <select {...common} value={words(value)} onChange={(event) => onChange(event.target.value || undefined)}><option value="">{required ? "Choose one" : "None"}</option>{options!.map((option) => { const { value: v, label: l } = typeof option === "string" ? { value: option, label: option } : option; return <option key={v} value={v}>{l}</option>; })}</select>;
  else if (type === "date") box = <input {...common} type="datetime-local" value={boxed(words(value))} onChange={(event) => onChange(event.target.value ? new Date(event.target.value).toISOString() : undefined)} />;
  else if (type === "number") box = <input {...common} type="number" min={1} max={999} value={typeof value === "number" ? value : ""} onChange={(event) => onChange(event.target.value ? Number(event.target.value) : undefined)} />;
  else box = <input {...common} type={type === "link" ? "url" : type === "email" ? "email" : "text"} value={words(value)} readOnly={fixed && type === "slug"} onChange={(event) => onChange(event.target.value)} />;
  const long = max && typeof value === "string" && value.length > max * 0.8;
  return <div className="d-field"><label htmlFor={id}>{name}</label>{box}{long && <p className="d-help" data-over={value.length > max || undefined}>{value.length} of {max} characters</p>}{notes}</div>;
}
