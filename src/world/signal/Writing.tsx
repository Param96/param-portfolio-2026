"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type FormEvent } from "react";
import { SUBJECTS } from "@/content/signal";
import { CONTACT_LIMITS } from "@/lib/contact";
import { AUTHOR_EMAIL } from "@/lib/seo";
import { v } from "../colours";
import { BLANK, fault, faults, FIELDS, post, type Field, type Letter } from "./desk";

const fetchSurprise = () => import("./Surprise");
const Surprise = dynamic(fetchSurprise, { ssr: false });
const ink = { stroke: v("line"), strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const LABELS: Record<Field, string> = { name: "Name", email: "Email", reason: "Subject", message: "Message" };

/** A quill in its ink, a candle, and wax melting for the seal. */
const Tools = () => (
  <svg className="o-tools" viewBox="0 0 320 250" aria-hidden="true">
    <ellipse cx="160" cy="236" rx="146" ry="11" fill="#120d18" opacity=".28" />
    <path d="M52 232C44 200 48 180 62 172H112C126 180 130 200 122 232Z" fill={v("uniformDark")} {...ink} /><path d="M64 172V158H110V172Z" fill={v("uniform")} {...ink} /><path d="M58 190C66 184 74 184 80 188" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinecap="round" />
    <g className="o-quill"><path d="M86 160C92 104 118 54 164 26C172 74 142 122 92 158Z" fill={v("page")} {...ink} /><path d="M86 162L152 48M104 128L128 116M112 112L144 92M122 94L154 70" fill="none" {...ink} strokeWidth="2" /></g>
    <path d="M196 232V136H232V232Z" fill={v("page")} {...ink} /><path d="M196 150C204 162 208 146 214 156C220 168 226 148 232 154" fill="none" {...ink} strokeWidth="2.4" /><path d="M176 232C176 222 252 222 252 232Z" fill={v("gold")} {...ink} /><path d="M214 136V126" {...ink} /><circle className="o-lit" cx="214" cy="112" r="46" fill="url(#o-far)" /><path className="w-flame" d="M214 126C202 120 204 106 214 92C224 106 226 120 214 126Z" fill="#ffb43d" stroke="#5b2417" strokeWidth="2.2" /><path d="M214 124C208 120 210 112 214 106C218 112 220 120 214 124Z" fill="#fff3c4" />
    <path d="M262 232V204H300V232Z" fill={v("scarf")} {...ink} /><path d="M270 204C270 184 292 184 292 204Z" fill={v("wood")} {...ink} /><circle cx="281" cy="180" r="10" fill={v("gold")} {...ink} /><path d="M136 232C140 222 176 222 182 232Z" fill={v("scarf")} {...ink} />
  </svg>
);

/** What lies on the desk beside the letter: the last few to go out, a picture postcard of the tower, and a ball of string. */
const Post = () => (
  <svg className="o-post" viewBox="0 0 300 330" aria-hidden="true">
    <g fill="#120d18" opacity=".26"><path d="M60 44L286 20L300 160L76 186Z" /><path d="M34 196L212 178L222 300L46 318Z" /></g>
    <g transform="rotate(-6 160 90)">
      <path d="M52 26H272V160H52Z" fill={v("page")} {...ink} /><path d="M62 36H262V150H62Z" fill="#9cc7dc" /><path d="M62 104L98 76L126 98L166 66L206 100L232 82L262 104V150H62Z" fill="#7f94a8" /><path d="M62 122C104 100 150 112 190 106C222 102 244 106 262 112V150H62Z" fill="#6f9a55" /><path d="M150 150C166 132 196 128 214 122" fill="none" stroke="#d9bd86" strokeWidth="8" />
      <path d="M208 122L212 74H232L236 122ZM206 74H238M212 74V60H232V74M208 60L222 44L236 60Z" fill="#c7b79c" {...ink} strokeWidth="2.4" /><path d="M216 60H228V72H216Z" fill="#ffd76e" /><path d="M210 66L150 52V76L210 68Z" fill="#fff0b8" opacity=".8" /><path d="M62 36H262V150H62Z" fill="none" {...ink} strokeWidth="2.2" />
    </g>
    <g transform="rotate(5 120 250)"><path d="M26 190H206V304H26Z" fill="#efdfb6" {...ink} /><path d="M26 190L116 256L206 190M26 304L92 240M206 304L140 240" fill="none" {...ink} strokeWidth="2.2" /></g>
    <g transform="rotate(-8 140 260)"><path d="M46 204H226V318H46Z" fill={v("page")} {...ink} /><path d="M66 256H140M66 272H124" stroke={v("pageShade")} strokeWidth="5" strokeLinecap="round" /><path d="M186 214H216V250H186Z" fill={v("scarf")} {...ink} strokeWidth="2.2" /><path d="M196 242L198 226H204L206 242M196 226L201 220L206 226" fill="none" stroke={v("page")} strokeWidth="2.2" /><path d="M158 222C166 216 172 228 180 222M158 232C166 226 172 238 180 232" fill="none" {...ink} strokeWidth="1.8" /></g>
    <circle cx="258" cy="262" r="25" fill={v("gold")} {...ink} /><path d="M238 250C252 244 270 248 280 260M234 262C250 254 270 262 276 278M240 276C250 268 262 274 266 284M280 270C294 276 284 296 298 302" fill="none" {...ink} strokeWidth="2" />
  </svg>
);

/** A letter, folded and sealed. */
const Sealed = () => (
  <svg viewBox="0 0 260 176" aria-hidden="true">
    <path d="M10 18L250 12L254 160L14 166Z" fill={v("page")} {...ink} /><path d="M10 18L132 104L250 12M14 166L104 84M254 160L160 82" fill="none" {...ink} strokeWidth="2.4" />
    <path d="M132 74C152 68 168 82 164 102C168 122 150 136 132 130C112 136 96 122 100 102C96 82 112 68 132 74Z" fill={v("scarf")} {...ink} /><path d="M118 104L128 114L148 92" fill="none" stroke={v("page")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The message desk. Nothing here says a letter was sent until the server has said so. */
export default function Writing() {
  const [letter, setLetter] = useState<Letter>(BLANK), [shown, setShown] = useState<Partial<Record<Field, string>>>({});
  const [stage, setStage] = useState<"writing" | "sending" | "sent">("writing"), [trouble, setTrouble] = useState("");
  const [surprise, setSurprise] = useState(false);
  const form = useRef<HTMLFormElement>(null), sealed = useRef<HTMLHeadingElement>(null), trap = useRef<HTMLInputElement>(null);
  // State arrives a moment late; this does not, so two quick presses still make one letter.
  const busy = useRef(false);
  const box = (field: Field) => form.current?.elements.namedItem(field) as HTMLInputElement | null;

  const write = (field: Field, value: string) => {
    setLetter((old) => ({ ...old, [field]: value }));
    // Once something has been pointed out, it is taken back as soon as it is put right.
    if (shown[field]) setShown((old) => ({ ...old, [field]: fault(field, value) }));
  };
  const leave = (field: Field) => { if (letter[field].trim()) setShown((old) => ({ ...old, [field]: fault(field, letter[field]) })); };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    const wrong = faults(letter), first = FIELDS.find((field) => wrong[field]);
    setShown(wrong);
    if (first) { box(first)?.focus(); return; }
    busy.current = true;
    setTrouble("");
    setStage("sending");
    const ready = fetchSurprise().then(() => true, () => false);
    const outcome = await post(letter, trap.current?.value);
    busy.current = false;
    if (outcome.sent === false) { setTrouble(outcome.why); setStage("writing"); return; }
    setLetter(BLANK);
    setStage("sent");
    if (await ready) setSurprise(true); else sealed.current?.focus();
  };
  const again = () => { setStage("writing"); window.setTimeout(() => box("name")?.focus(), 0); };

  const field = (name: Field, more: { type?: string; inputMode?: "email"; autoComplete?: string; autoCapitalize?: string; long?: boolean; hint?: string } = {}) => {
    const { long, hint, ...rest } = more, wrong = shown[name], ids = [wrong && `o-${name}-wrong`, hint && `o-${name}-hint`].filter(Boolean).join(" ") || undefined;
    const shared = { id: `o-${name}`, name, value: letter[name], maxLength: CONTACT_LIMITS[name], required: true, readOnly: stage === "sending", "aria-invalid": wrong ? true : undefined, "aria-describedby": ids, onBlur: () => leave(name) } as const;
    return (
      <div className="o-field" data-wrong={wrong ? true : undefined}>
        <label htmlFor={`o-${name}`}>{LABELS[name]}</label>
        {long ? <textarea {...shared} rows={7} onChange={(event) => write(name, event.target.value)} /> : <input {...shared} {...rest} onChange={(event) => write(name, event.target.value)} />}
        {wrong && <p className="o-wrong" id={`o-${name}-wrong`}>{wrong}</p>}
        {hint && <p className="o-hint" id={`o-${name}-hint`}>{hint}</p>}
      </div>
    );
  };
  const left = CONTACT_LIMITS.message - letter.message.length;

  return (
    <section id="message" className="o-desk" aria-labelledby="message-heading">
      <div className="o-table">
        <div className="o-sheet">
          <h2 id="message-heading">Send a Message</h2>
          <p className="o-status" role="status">{stage === "sent" ? "Your message has been sent." : stage === "sending" ? "Sending your message…" : ""}</p>
          {stage === "sent" ? (
            <div className="o-sealed">
              <Sealed />
              <h3 ref={sealed} tabIndex={-1}>Signed, sealed and on its way.</h3>
              <p>
                <button type="button" className="j-button j-button-plain" onClick={() => setSurprise(true)}>Read the reply note</button>
                <button type="button" className="j-button j-button-plain" onClick={again}>Write another</button>
              </p>
            </div>
          ) : (
            <form ref={form} onSubmit={send} noValidate aria-busy={stage === "sending"}>
              <div className="o-pair">
                {field("name", { type: "text", autoComplete: "name" })}
                {field("email", { type: "email", inputMode: "email", autoComplete: "email", autoCapitalize: "off" })}
              </div>
              {field("reason", { type: "text", autoComplete: "off" })}
              <div className="o-subjects" role="group" aria-label="Suggested subjects">
                {SUBJECTS.map((subject) => <button key={subject} type="button" aria-pressed={letter.reason === subject} disabled={stage === "sending"} onClick={() => write("reason", subject)}>{subject}</button>)}
                <button type="button" disabled={stage === "sending"} onClick={() => { write("reason", ""); setShown((old) => ({ ...old, reason: undefined })); box("reason")?.focus(); }}>Other</button>
              </div>
              {field("message", { long: true, hint: left <= 500 ? `${left} characters left` : undefined })}
              {/* A trap for scripts. People and screen readers never meet it. */}
              <div className="hidden" aria-hidden="true"><input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" /></div>
              <div role="alert">{trouble && <p className="o-trouble">{trouble} Your words are still here. You can also write to <a href={`mailto:${AUTHOR_EMAIL}`}>{AUTHOR_EMAIL}</a>.</p>}</div>
              <button type="submit" className="o-send" aria-disabled={stage === "sending"}><i aria-hidden="true" data-turning={stage === "sending" || undefined} />{stage === "sending" ? "Sending…" : "Send Your Message"}</button>
            </form>
          )}
        </div>
        <Post />
        <Tools />
      </div>
      {surprise && <Surprise onClose={() => { setSurprise(false); window.setTimeout(() => sealed.current?.focus({ preventScroll: true }), 0); }} />}
    </section>
  );
}
