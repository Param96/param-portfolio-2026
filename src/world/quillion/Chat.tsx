"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { lookUpRepositories, namedIn } from "@/lib/github/chronicle";
import { KEEPER } from "../behaviour/routines";
import { keeper } from "../characters/knights";
import { Person } from "../characters/Person";
import { worldColourCss } from "../colours";
import { ask } from "../kingdom/ask";
import { CHAPTERS, GREETING, lookUp, type Answer, type Chapter } from "../kingdom/story";
import { usePuppet, type Part } from "../journey/puppet";
import { useStill } from "../journey/scenery";
import { useWorldStore } from "../store";
import { linkFrom, pageAt, SETTINGS } from "./pages";
import { useQuillion } from "./store";
import { LIKED } from "./words";
import "../journey/journey.css";
import "./quillion.css";

const chapters = Object.keys(CHAPTERS) as Chapter[];
const START = KEEPER.stand.motion(1, 1);
const PART: Part = { who: "keeper", routine: KEEPER, start: "stand", as: { reading: "read", interacting: "stand" } };
const remark = (text: string): Answer => ({ remark: text, facts: [] });

/** The one conversation with Sir Quillion. Opened by "Ask Sir Quillion" (Encounter.tsx) on whichever page he is met, or by `ask` in the terminal. */
export default function Chat() {
  const path = usePathname(), page = pageAt(path), story = path?.match(/^\/blog\/([\w-]+)\/?$/)?.[1];
  const { turns, read, shelves, close, say, settle } = useQuillion();
  const discover = useWorldStore((state) => state.discover);
  const still = useStill();
  const { root, puppet } = usePuppet(PART, "chat");
  const [asked, setAsked] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  /** Where to put the visitor back when it closes, unless they have followed a link. */
  const spot = useRef<string | null>(null);
  const thinking = turns.some(({ answer }) => !answer);
  const { chapters: known, questions } = LIKED[page];

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    const { talking, turns: said, last } = useQuillion.getState();
    spot.current = talking;
    panel.showModal();
    // On a touch screen, focusing the field would bring the keyboard up over the greeting.
    (matchMedia("(pointer: fine)").matches ? field.current : panel.querySelector<HTMLElement>("h2"))?.focus();
    if (!said.length) say({ answer: remark(page === "home" && useWorldStore.getState().found.includes("keeper") ? "You came back! I kept the page open. What would you like to know?" : GREETING) }, page);
    else if (last !== page) say({ answer: remark(SETTINGS[page].arrival) }, page);
    discover("keeper");
  }, [page, say, discover]);
  useEffect(() => { puppet.current?.attend(true); puppet.current?.actor.enter("salute"); }, [puppet]);
  // Keep the newest words in view inside the panel.
  useEffect(() => {
    const box = log.current, latest = [...(box?.querySelectorAll<HTMLElement>(".q-turn") ?? [])].at(-1);
    if (box && latest) box.scrollTo({ top: latest.offsetTop - 8, behavior: still ? "instant" : "smooth" });
  }, [turns, still]);

  const act = (gesture: string) => puppet.current?.actor.enter(gesture);
  const shut = (elsewhere = false) => { if (elsewhere) spot.current = null; dialog.current?.close(); };
  const closed = () => {
    close();
    if (spot.current) document.querySelector<HTMLElement>(`[data-quillion="${spot.current}"]`)?.focus({ preventScroll: true });
  };

  /** His own look through the book, for when the assistant cannot be reached. */
  const search = (question: string) => {
    const written = lookUp(question);
    if (!shelves || (written && !written.facts.length)) return written;
    const books = lookUpRepositories(question, shelves.archive);
    // A repository without a room in the castle is only known from the shelves.
    const named = namedIn(question, shelves.archive.repositories).some(({ project }) => !project);
    return named || /\b(repos?|repositor\w*|stars?|starred|forks?|contributions?|demos?|updated)\b/i.test(question) ? books ?? written : written ?? books;
  };
  const put = async (question: string) => {
    if (!question || thinking) return;
    const earlier = turns.flatMap((turn) => (turn.question ? [turn.question] : []));
    const id = say({ question, answer: null }, page);
    act("read");
    const answer = await ask(question, earlier, { page, story, lookUp: search });
    settle(id, answer);
    act(answer.to || answer.facts.length ? "recite" : "wave");
  };
  // A question brought from the terminal (lib/oracle-commands.ts).
  const answerBrought = useEffectEvent(() => {
    const { brought } = useQuillion.getState();
    if (!brought) return;
    useQuillion.setState({ brought: "" });
    void put(brought);
  });
  useEffect(() => { answerBrought(); }, []);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const question = asked.trim();
    if (!question || thinking) return;
    setAsked("");
    void put(question);
  };
  const recite = (chapter: Chapter) => {
    if (thinking) return;
    const now = read.includes(chapter) ? read : [...read, chapter];
    const answer = CHAPTERS[chapter].answer();
    const finished = now.length === chapters.length && read.length < now.length;
    useQuillion.setState({ read: now });
    say({ question: CHAPTERS[chapter].ask, answer: finished ? { ...answer, remark: `${answer.remark} And that is the whole book, traveller. You may call yourself well read.` } : answer }, page);
    act("recite");
  };

  return (
    // Escape is built in, and comes through onClose like the button does.
    <dialog ref={dialog} className="world q-chat" aria-labelledby="q-name" onClose={closed}>
      <style dangerouslySetInnerHTML={{ __html: worldColourCss }} />
      <div ref={root} className="j-person q-host" aria-hidden="true">
        <div className="j-body"><svg viewBox="-105 -262 210 282"><ellipse cx="4" cy="2" rx="52" ry="8" fill="#120d18" opacity=".26" /><Person look={keeper} pose={START} /></svg></div>
      </div>
      <div className="q-scroll">
        <header>
          <div>
            <p className="q-hand">keeper of the chronicles</p>
            <h2 id="q-name" tabIndex={-1}>Sir Quillion</h2>
          </div>
          <button type="button" className="q-close" aria-label="Close Sir Quillion chat" onClick={() => shut()}><X aria-hidden="true" /></button>
        </header>
        <div ref={log} className="q-said" role="log" aria-label="Conversation with Sir Quillion" aria-live="polite" aria-busy={thinking} tabIndex={0}>
          {turns.map(({ id, question, answer }) => {
            const to = answer?.to && linkFrom(page, answer.to);
            const mentioned = shelves && answer && question ? namedIn([answer.remark, ...answer.facts.map(({ title = "" }) => title)].join(" . "), shelves.archive.repositories).slice(0, 12) : [];
            return (
              <div key={id} className="q-turn">
                {question && <p className="q-asked"><span className="sr-only">You asked: </span>{question}</p>}
                {answer ? (
                  <div className="q-words" data-trouble={answer.trouble || undefined}>
                    <p>{answer.remark}</p>
                    {answer.facts.length > 0 && <dl>{answer.facts.map(({ title, text }) => <div key={`${title}${text}`}>{title && <dt>{title}</dt>}<dd>{text}</dd></div>)}</dl>}
                    {mentioned.length > 0 && <ul className="q-chips" aria-label="Open these repositories">{mentioned.map(({ name }) => <li key={name}><button type="button" onClick={() => { shut(true); shelves!.open(name); }}>Open {name}</button></li>)}</ul>}
                    {(to || answer.trouble) && (
                      <div className="q-next">
                        {to && (to.href.startsWith("#") ? <a className="q-go" href={to.href} onClick={() => shut(true)}>{to.label}</a> : <Link className="q-go" href={to.href} onClick={() => shut(true)}>{to.label}</Link>)}
                        {answer.trouble && question && <button type="button" className="q-go" aria-disabled={thinking || undefined} onClick={() => void put(question)}>Ask again</button>}
                      </div>
                    )}
                  </div>
                ) : <p className="q-leafing">Leafing through the chronicles<i /><i /><i /></p>}
              </div>
            );
          })}
          <ul className="q-chips q-liked" aria-label="Questions he likes">
            {known.map((chapter) => <li key={chapter}><button type="button" data-read={read.includes(chapter) || undefined} aria-disabled={thinking || undefined} onClick={() => recite(chapter)}>{CHAPTERS[chapter].ask}</button></li>)}
            {questions.map((question) => <li key={question}><button type="button" aria-disabled={thinking || undefined} onClick={() => void put(question)}>{question}</button></li>)}
          </ul>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="q-question">Ask him in your own words</label>
          <input ref={field} id="q-question" value={asked} maxLength={200} autoComplete="off" enterKeyHint="send" placeholder={page === "projects" ? "How does Synphi work?" : page === "journal" ? "What does he say about colour?" : "Does he know PyTorch?"} aria-describedby="q-note" onChange={(event) => setAsked(event.target.value)} />
          <button type="submit" className="q-send" aria-disabled={thinking || undefined}>Ask</button>
          <p id="q-note">He answers from this site’s records{shelves && " and GitHub’s public ones"}, with help from an AI model.{shelves && " He has not read the code."} Please don’t tell him anything private.</p>
        </form>
      </div>
    </dialog>
  );
}
