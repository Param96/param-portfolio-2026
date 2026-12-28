"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useLivingSystemStore } from "@/lib/store";
import "@/world/terminal/terminal.css";

/** Its commands and their answers are only fetched when somebody opens it. */
const Terminal = dynamic(() => import("./OracleRootTerminal"), { ssr: false });

/** The rune stone in the corner that opens the Root Terminal. The ` and ~ keys do the same (LivingSystemProvider.tsx). */
export default function OracleRootTrigger() {
  const { terminalOpen, setTerminalOpen } = useLivingSystemStore();
  const path = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);

  // Back to the stone when the terminal closes, unless something else has taken over by then.
  useEffect(() => {
    if (terminalOpen) { opened.current = true; return; }
    if (opened.current && (!document.activeElement || document.activeElement === document.body)) button.current?.focus({ preventScroll: true });
    opened.current = false;
  }, [terminalOpen]);

  if (path?.startsWith("/admin")) return null;
  return (
    <>
    {terminalOpen && <Terminal />}
    <button ref={button} type="button" className="rt-stone" aria-label="Open the Root Terminal" aria-haspopup="dialog" onClick={() => setTerminalOpen(true)}>
      <svg viewBox="0 0 64 66" aria-hidden="true">
        <path className="rt-rock" d="M9 60C4 44 7 20 17 9C26 1 42 2 50 11C60 24 60 46 55 60C42 65 22 65 9 60Z" />
        <path className="rt-chip" d="M17 14C24 7 38 7 45 13M12 50L19 47M51 40L46 44" />
        <path className="rt-sigil" d="M32 14V25M32 25C23 31 18 39 16 50M32 25C41 31 46 39 48 50M32 25C32 35 29 43 26 52M32 25C33 36 36 43 38 52" />
      </svg>
      <span className="rt-hint" aria-hidden="true">Root Terminal <kbd>~</kbd></span>
    </button>
    </>
  );
}
