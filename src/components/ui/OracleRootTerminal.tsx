"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { ORACLE_COMMANDS, parseCommand, type OutputLine } from "@/lib/oracle-commands";
import { useLivingSystemStore } from "@/lib/store";
import { useQuillion } from "@/world/quillion/store";
import { turnTo } from "@/world/turn";
import "@/world/terminal/terminal.css";

const line = (text: string, type: OutputLine["type"], animate: OutputLine["animate"] = "none"): OutputLine => ({ id: Math.random().toString(36).slice(2), text, type, animate });

const WELCOME = `The Root Terminal: an ancient interface to the kingdom.

Type \`help\` to see everything it understands, or try:
  goto projects    to travel
  github           for this site's public figures
  ask [question]   to put a question to Sir Quillion
  theme night      to turn the sky

Type \`exit\` or press Escape to close.`;

/** The words appear along the root, all within about a second however many there are. */
function Words({ text, typed, onGrow }: { text: string; typed: boolean; onGrow: () => void }) {
  const [shown, setShown] = useState(typed ? 0 : text.length);
  useEffect(() => {
    if (shown >= text.length) return;
    const timer = window.setTimeout(() => setShown(shown + Math.max(1, Math.ceil(text.length / 60))), 16);
    return () => window.clearTimeout(timer);
  }, [shown, text]);
  useLayoutEffect(onGrow, [shown, onGrow]);
  // Screen readers hear the whole answer once, not letter by letter.
  return <><span className="sr-only">{text}</span><span aria-hidden="true">{text.slice(0, shown)}</span></>;
}

/** The Root Terminal: every page's command line, carved in stone. Commands live in lib/oracle-commands.ts. */
export default function OracleRootTerminal() {
  const setTerminalOpen = useLivingSystemStore((state) => state.setTerminalOpen);
  const router = useRouter();
  const still = useReducedMotion();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<OutputLine[]>(() => {
    const known = sessionStorage.getItem("oracleRootVisited");
    sessionStorage.setItem("oracleRootVisited", "true");
    return [line(known ? "The roots remember you. Type `help` for commands." : WELCOME, "system", "typewriter")];
  });
  const [wilting, setWilting] = useState(false);
  const [fading, setFading] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const shelf = useMemo(() => ORACLE_COMMANDS.filter(({ hiddenFromSidebar }) => !hiddenFromSidebar), []);

  useLayoutEffect(() => {
    const panel = dialog.current;
    if (panel && !panel.open) panel.showModal();
    // On a touch screen, focusing the field would bring the keyboard up over the greeting.
    (matchMedia("(pointer: fine)").matches ? field.current : panel?.querySelector<HTMLElement>("h2"))?.focus();
  }, []);

  const shut = useCallback(() => dialog.current?.close(), []);

  /** Keeps the latest question at the top, so a long answer is read from its beginning. */
  const follow = useCallback(() => {
    const box = log.current;
    if (!box) return;
    const asked = [...box.querySelectorAll<HTMLElement>("[data-type=user]")].at(-1);
    box.scrollTop = asked ? asked.offsetTop - 10 : 0;
  }, []);
  useLayoutEffect(follow, [history, follow]);

  const ghost = useMemo(() => {
    const begun = input.toLowerCase();
    return begun ? ORACLE_COMMANDS.find(({ id }) => id.startsWith(begun) && id !== begun)?.id ?? "" : "";
  }, [input]);

  const execute = async (said: string) => {
    if (!said.trim()) return;
    setInput("");
    const { command, args } = parseCommand(said);
    if (command?.id === "clear") {
      const clear = () => { setHistory([]); setWilting(false); };
      if (still) return clear();
      setWilting(true);
      window.setTimeout(clear, 450);
      return;
    }
    setHistory((past) => [...past, line(said, "user")]);
    if (!command) {
      setHistory((past) => [...past, line(`The roots do not know "${said.trim()}". Type \`help\` for commands.`, "error")]);
      return;
    }
    await command.execute(args, {
      setHistory,
      toggleTerminal: shut,
      setTimeOfDayTheme: turnTo,
      triggerReboot: () => { setFading(true); window.setTimeout(() => window.location.reload(), 1200); },
      navigate: (path) => router.push(path),
      askQuillion: (question) => useQuillion.getState().inquire(question),
    });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Tab" && !event.shiftKey && ghost) { event.preventDefault(); setInput(`${ghost} `); }
    else if (event.key === "Enter") void execute(input);
  };

  return (
    // Escape is built in, and comes through onClose like the button does.
    <dialog ref={dialog} className="rt-terminal" aria-labelledby="rt-name" data-fading={fading || undefined} onClose={() => setTerminalOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) shut(); }}>
      <div className="rt-slab">
        <svg className="rt-roots" viewBox="0 0 600 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M300 0C296 26 250 24 214 34S150 60 96 54S30 70 0 88M300 0C306 30 350 22 392 36S470 50 512 60S570 66 600 84M262 24C246 44 230 52 226 78M344 26C356 46 372 50 376 74M148 52C138 64 122 68 118 84M470 50C482 62 490 66 492 82" pathLength="1" /></svg>
        <header>
          <div><h2 id="rt-name" tabIndex={-1}>The Root Terminal</h2><p>An ancient interface to the kingdom</p></div>
          <button type="button" className="rt-shut" aria-label="Close the terminal" onClick={shut}><X aria-hidden="true" /></button>
        </header>
        <ul className="rt-runes" aria-label="Common commands">
          {shelf.map(({ id, name, icon: Icon }) => (
            <li key={id}><button type="button" onClick={() => { if (id === "ask" || id === "theme") { setInput(`${id} `); field.current?.focus(); } else void execute(id); }}><Icon aria-hidden="true" />{name}</button></li>
          ))}
        </ul>
        <div ref={log} className="rt-log" role="log" aria-label="Terminal output" tabIndex={0} data-wilting={wilting || undefined}>
          {history.map(({ id, text, type, animate }) => (
            <p key={id} data-type={type}>{type === "user" && <span className="sr-only">You typed: </span>}<Words text={text} typed={!still && animate === "typewriter"} onGrow={follow} /></p>
          ))}
        </div>
        <div className="rt-line">
          <label htmlFor="rt-input" aria-label="Command">❯</label>
          <div>
            <span className="rt-ghost" aria-hidden="true"><i>{input}</i>{ghost.slice(input.length)}</span>
            <input ref={field} id="rt-input" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={onKeyDown} spellCheck={false} autoComplete="off" autoCapitalize="none" enterKeyHint="go" />
          </div>
        </div>
      </div>
    </dialog>
  );
}
