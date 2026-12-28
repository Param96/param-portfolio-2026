import { BIO, education, HEADLINE } from "@/content/profile";
import { projects } from "@/content/projects";
import { themeAt, BEGINS } from "@/lib/hours";
import { useLivingSystemStore } from "@/lib/store";
import { TRACKS } from "@/world/sound/recordings";
import { useSound } from "@/world/sound/store";
import { INVESTIGATIONS, MACHINES } from "@/content/workshop";
import { HelpCircle, Trash2, Power, Palette, Github, MessageSquare, FlaskConical, Navigation, User, FileDown, FolderOpen, Layers, Shield, Wind, Sparkles, Activity, BookOpen } from "lucide-react";

export type CommandId = "help" | "clear" | "exit" | "theme" | "github" | "ask" | "reboot" | "goto" | "whoami" | "resume" | "projects" | "experiments" | "stack" | "sudo-hire-me" | "whisper" | "fortune" | "status" | "story";

export interface CommandDefinition {
  id: CommandId;
  name: string;
  aliases: string[];
  description: string;
  icon: any; // Lucide icon
  execute: (args: string, context: ExecutionContext) => Promise<void> | void;
  /** If true, this command won't show in the sidebar icon strip */
  hiddenFromSidebar?: boolean;
}

export interface ExecutionContext {
  setHistory: (updater: (prev: OutputLine[]) => OutputLine[]) => void;
  toggleTerminal: () => void;
  setTimeOfDayTheme: (theme: any) => void;
  triggerReboot: () => void;
  navigate: (path: string) => void;
  /** Hands a question to Sir Quillion, who holds the site's one AI conversation. */
  askQuillion: (question: string) => void;
}

export interface OutputLine {
  id: string;
  text: string;
  type: "system" | "user" | "ai" | "telemetry" | "error" | "ambient";
  animate?: "typewriter" | "countup" | "fade" | "none";
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// ─────────────────────────────────────────────────────────
// SITE ROUTES
// ─────────────────────────────────────────────────────────
const SITE_ROUTES: Record<string, string> = {
  home: "/",
  projects: "/projects",
  research: "/research",
  blog: "/blog",
  "ai-lab": "/ai-lab",
  nexus: "/ai-lab",
  contact: "/contact",
  about: "/#about",
};

// ─────────────────────────────────────────────────────────
// WHISPER LINES
// ─────────────────────────────────────────────────────────
const WHISPER_LINES = [
  "The meadow remembers everything you plant in it.",
  "Code is just soil that hasn't learned to bloom yet.",
  "Some roots go deeper than the systems they feed.",
  "Every page here was once a blank field. Then someone sat down and started typing.",
  "The best architectures are the ones that feel like they grew here naturally.",
  "You don't build systems. You grow them, and hope they outlive you.",
];

// ─────────────────────────────────────────────────────────
// FORTUNE LINES
// ─────────────────────────────────────────────────────────
const FORTUNE_LINES = [
  "\"Any sufficiently advanced codebase is indistinguishable from legacy.\" (Ancient Dev Proverb)",
  "\"The best error message is the one that never shows up.\" (Thomas Fuchs)",
  "\"First, solve the problem. Then, write the code.\" (John Johnson)",
  "\"It works on my machine.\" (Every developer, eventually)",
  "\"AI will replace programmers\" said the programmer, pushing code to production.",
  "\"The only way to go fast is to go well.\" (Robert C. Martin)",
  "\"Weeks of coding can save you hours of planning.\" (Anonymous)",
  "\"There are only two hard things in CS: cache invalidation, naming things, and off-by-one errors.\"",
];

// ─────────────────────────────────────────────────────────
// COMMANDS
// ─────────────────────────────────────────────────────────
export const ORACLE_COMMANDS: CommandDefinition[] = [
  // ═══════════════════════════════════════════════════════
  // CORE COMMANDS
  // ═══════════════════════════════════════════════════════
  {
    id: "help",
    name: "Help",
    aliases: ["help", "man", "cmds"],
    description: "Show every command",
    icon: HelpCircle,
    execute: (_, { setHistory }) => {
      setHistory(prev => [
        ...prev,
        { 
          id: generateId(), 
          text: `What the roots understand:

── Navigation ──────────────────────────────
  goto [page], nav, warp    Navigate directly to a page
  resume, cv                Download the resume

── Identity ────────────────────────────────
  whoami                    Who's behind the root
  projects, ls projects     List active builds
  experiments, lab          What I tried in the AI Lab, or: experiments [name]
  stack, uses               Current tools & stack

── System ──────────────────────────────────
  help, man, cmds           Show this list
  clear, cls                Prune dead output vines
  exit, quit, close         Close the terminal
  theme [dawn|day|dusk|night]   Move the world to another hour
  github, telemetry         This site's public GitHub figures
  ask [msg], query [msg]    Put a question to Sir Quillion
  reboot                    Fracture and reload
  status, uptime            Where you are, and at what hour

── Flavor ──────────────────────────────────
  whisper, sing             A short line from the meadow
  fortune                   A random dev quip
  story, lore, about-site   The story behind this site
  sudo hire-me              ...`, 
          type: "system", 
          animate: "typewriter" 
        }
      ]);
    }
  },
  {
    id: "clear",
    name: "Clear",
    aliases: ["clear", "cls"],
    description: "Wipe terminal history",
    icon: Trash2,
    execute: () => {
      // Handled entirely by UI layer to animate the "wilt" before clearing
    }
  },
  {
    id: "exit",
    name: "Exit",
    aliases: ["exit", "quit", "close"],
    description: "Close the terminal",
    icon: Power,
    execute: (_, { toggleTerminal }) => {
      toggleTerminal();
    }
  },
  {
    id: "theme",
    name: "Theme",
    aliases: ["theme"],
    description: "Move the world to another hour",
    icon: Palette,
    execute: (args, { setHistory, setTimeOfDayTheme }) => {
      const target = args.trim().toLowerCase();
      const validThemes = ["dawn", "day", "dusk", "night"];
      
      if (validThemes.includes(target)) {
        setTimeOfDayTheme(target);
        setHistory(prev => [...prev, { id: generateId(), text: `Circadian override engaged: ${target.toUpperCase()}`, type: "system", animate: "typewriter" }]);
      } else {
        setHistory(prev => [...prev, { id: generateId(), text: `Unknown cycle: ${target}. Try dawn, day, dusk, or night.`, type: "error", animate: "typewriter" }]);
      }
    }
  },
  {
    id: "github",
    name: "Telemetry",
    aliases: ["github", "telemetry"],
    description: "This site's public GitHub figures",
    icon: Github,
    execute: async (_, { setHistory }) => {
      setHistory(prev => [...prev, { id: generateId(), text: "Tapping telemetry roots...", type: "ambient", animate: "fade" }]);
      try {
        const res = await fetch("/api/github");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Connection severed");
        
        const d = json.data;
        setHistory(prev => [
          ...prev,
          { id: generateId(), text: `REPOSITORY: ${d.repo}`, type: "telemetry", animate: "typewriter" },
          { id: generateId(), text: `STARS: ${d.stars}`, type: "telemetry", animate: "countup" },
          { id: generateId(), text: `FORKS: ${d.forks}`, type: "telemetry", animate: "countup" },
          { id: generateId(), text: "LATEST COMMITS:", type: "telemetry", animate: "typewriter" },
          ...d.latest_commits.map((c: any) => ({
            id: generateId(),
            text: `[${c.sha}] ${c.message} (${c.author})`,
            type: "telemetry",
            animate: "typewriter"
          } as OutputLine))
        ]);
      } catch (err: any) {
        setHistory(prev => [...prev, { id: generateId(), text: `[ERROR]: Failed to tap roots. ${err.message}`, type: "error", animate: "typewriter" }]);
      }
    }
  },
  {
    id: "ask",
    name: "Ask",
    aliases: ["ask", "query"],
    description: "Put a question to Sir Quillion",
    icon: MessageSquare,
    execute: (args, { toggleTerminal, askQuillion }) => {
      toggleTerminal();
      askQuillion(args.trim());
    }
  },
  {
    id: "reboot",
    name: "Reboot",
    aliases: ["reboot"],
    description: "Fracture and reload",
    icon: Power,
    hiddenFromSidebar: true,
    execute: (_, { triggerReboot }) => {
      triggerReboot();
    }
  },

  // ═══════════════════════════════════════════════════════
  // NEW COMMANDS
  // ═══════════════════════════════════════════════════════

  {
    id: "goto",
    name: "Navigate",
    aliases: ["goto", "nav", "warp"],
    description: "Navigate to a site page",
    icon: Navigation,
    execute: (args, { setHistory, navigate, toggleTerminal }) => {
      const target = args.trim().toLowerCase();
      const destinations = Object.keys(SITE_ROUTES);

      if (!target) {
        setHistory(prev => [...prev, {
          id: generateId(),
          text: `Where to? Available destinations:\n  ${destinations.join(", ")}`,
          type: "system",
          animate: "typewriter"
        }]);
        return;
      }

      const route = SITE_ROUTES[target];
      if (!route) {
        setHistory(prev => [...prev, {
          id: generateId(),
          text: `Unknown destination: "${target}". Try: ${destinations.join(", ")}`,
          type: "error",
          animate: "typewriter"
        }]);
        return;
      }

      setHistory(prev => [...prev, {
        id: generateId(),
        text: `Rerouting through the root network... arriving at ${target}.`,
        type: "system",
        animate: "typewriter"
      }]);

      setTimeout(() => {
        toggleTerminal();
        navigate(route);
      }, 800);
    }
  },
  {
    id: "whoami",
    name: "Who Am I",
    aliases: ["whoami"],
    description: "Identity behind the root",
    icon: User,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: `Param Patel
${HEADLINE}

${BIO}
${education.degree}, ${education.institution}. Expected ${education.expected}.`,
        type: "system",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "resume",
    name: "Resume",
    aliases: ["resume", "cv"],
    description: "Download the resume",
    icon: FileDown,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: "Unearthing resume from the archives... download initiating.",
        type: "system",
        animate: "typewriter"
      }]);

      setTimeout(() => {
        const link = document.createElement("a");
        link.href = "/resume.pdf";
        link.download = "Param_Patel_Resume.pdf";
        link.click();
      }, 500);
    }
  },
  {
    id: "projects",
    name: "Projects",
    aliases: ["projects", "ls projects"],
    description: "List active builds",
    icon: FolderOpen,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: `Active builds in the clearing:

${projects.map((project) => `  ◆ ${project.title}: ${project.status}`).join("\n")}

Type \`goto projects\` to explore the full clearing.`,
        type: "system",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "experiments",
    name: "Experiments",
    aliases: ["experiments", "lab"],
    description: "What I tried in the AI Lab",
    icon: FlaskConical,
    hiddenFromSidebar: true,
    execute: (args, { setHistory }) => {
      const wanted = args.trim().toLowerCase();
      const machine = wanted && MACHINES.find(({ id, title }) => id.includes(wanted) || title.toLowerCase().includes(wanted));
      const found = wanted && INVESTIGATIONS.find(({ id, title, sign }) => id.includes(wanted) || `${title} ${sign}`.toLowerCase().includes(wanted));
      const text = found
        ? `${found.title}: ${found.origin.toLowerCase()}

  ${found.question}
${found.observed.map(({ text, proof }) => `  ◆ ${proof}: ${text}`).join("\n")}
  Limits: ${found.limits}

Type \`goto nexus\` to read the whole record.`
        : machine
          ? `${machine.title}: ${machine.kind.toLowerCase()}

  ${machine.about}
  How real is it? ${machine.honest}

Type \`goto nexus\` to try it.`
          : wanted
            ? `No experiment called "${args.trim()}". Type \`experiments\` to list them.`
            : `Experiments in the Nexus:

${INVESTIGATIONS.map(({ title, origin }) => `  ◆ ${title}: ${origin.toLowerCase()}`).join("\n")}

Machines:
${MACHINES.map(({ title, kind }) => `  ◆ ${title}: ${kind.toLowerCase()}`).join("\n")}

Type \`experiments spam\` to read about one, or \`goto nexus\` to see them all.`;
      setHistory(prev => [...prev, { id: generateId(), text, type: wanted && !found && !machine ? "error" : "system", animate: "typewriter" }]);
    }
  },
  {
    id: "stack",
    name: "Stack",
    aliases: ["stack", "uses"],
    description: "Current tools & stack",
    icon: Layers,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: `Root system stack:

  Languages     Python · TypeScript · JavaScript
  AI/ML         PyTorch · XGBoost · Sentence Transformers
  Frontend      React · Next.js · Three.js · Framer Motion
  Backend       Node.js · FastAPI · PostgreSQL · Redis
  Infra         Vercel · Docker · GitHub Actions
  Tools         Git · Figma · PostHog`,
        type: "system",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "sudo-hire-me",
    name: "Sudo Hire Me",
    aliases: ["sudo hire-me"],
    description: "...",
    icon: Shield,
    hiddenFromSidebar: true,
    execute: (_, { setHistory, navigate, toggleTerminal }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: "Permission granted. Redirecting root access to the Contact page...",
        type: "system",
        animate: "typewriter"
      }]);

      setTimeout(() => {
        toggleTerminal();
        navigate("/contact");
      }, 1200);
    }
  },
  {
    id: "whisper",
    name: "Whisper",
    aliases: ["whisper", "sing"],
    description: "A line from the meadow",
    icon: Wind,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      const line = WHISPER_LINES[Math.floor(Math.random() * WHISPER_LINES.length)];
      setHistory(prev => [...prev, {
        id: generateId(),
        text: line,
        type: "ambient",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "fortune",
    name: "Fortune",
    aliases: ["fortune"],
    description: "A random dev quip",
    icon: Sparkles,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      const fortune = FORTUNE_LINES[Math.floor(Math.random() * FORTUNE_LINES.length)];
      setHistory(prev => [...prev, {
        id: generateId(),
        text: fortune,
        type: "system",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "status",
    name: "Status",
    aliases: ["status", "uptime"],
    description: "Where you are, and at what hour",
    icon: Activity,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      const clock = (timeZone?: string) => new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone });
      const { playing, muted, track } = useSound.getState();
      const { timeOfDayTheme } = useLivingSystemStore.getState();
      setHistory(prev => [...prev, {
        id: generateId(),
        text: `The roots report:

  You are at      ${window.location.pathname}
  Your time       ${clock()}
  Param's time    ${clock("Asia/Kolkata")} (India)
  In the world    ${timeOfDayTheme}${timeOfDayTheme === themeAt(new Date().getHours()) ? "" : ", chosen by hand"}
  Music           ${playing ? `${TRACKS[track].title}${muted ? " (muted)" : ""}` : "off"}
  Projects        ${projects.length} on display`,
        type: "telemetry",
        animate: "typewriter"
      }]);
    }
  },
  {
    id: "story",
    name: "Story",
    aliases: ["story", "lore", "about-site"],
    description: "The story behind this site",
    icon: BookOpen,
    hiddenFromSidebar: true,
    execute: (_, { setHistory }) => {
      setHistory(prev => [...prev, {
        id: generateId(),
        text: `Every root has a story.

This portfolio is one small kingdom, and it keeps your hours. Dawn begins at ${BEGINS[0][1]}:00, day at ${BEGINS[1][1]}:00, dusk at ${BEGINS[2][1]}:00 and night at ${BEGINS[3][1]}:00, by your own clock.

── The World ───────────────────────────────

  The Clearing             Home. A meadow, a great tree and a path through Param's story.
  The Inventor's Kingdom   Projects. Each main project has a room in the castle.
  The Ancient Library      Research, kept by a librarian and a slow tortoise.
  The Nexus                AI Lab. A glowing pool, and a workshop in the cave below.
  The Storyteller's Haven  Blog. Articles and short thoughts, round a campfire.
  The Signal               Contact. A messenger's outpost on a hill.

── Who Lives Here ──────────────────────────

Everyone has a home and a timetable. People wake at dawn, work by day and go home at dusk. Some keep the night watch. After dark come the spirits, each with a place of its own to haunt.

Sir Quillion keeps the chronicles. Type \`ask\` and a question, and he will look it up.

── Sound ───────────────────────────────────

Each place has its own music, for each part of the day, and its own music box to play it.

── Hidden Details ──────────────────────────

Some things only show themselves if you look closely, or come back at another hour. Not everything announces itself. That's the point.

You're standing in one of those quiet corners right now.

Type \`help\` to keep exploring, or \`whoami\` to know who built all this.`,
        type: "system",
        animate: "typewriter"
      }]);
    }
  },
];

// ─────────────────────────────────────────────────────────
// COMMAND PARSER (supports multi-word aliases like "sudo hire-me", "ls projects")
// ─────────────────────────────────────────────────────────
export function parseCommand(input: string): { command: CommandDefinition | null; args: string } {
  const trimmed = input.trim();

  // First, try matching multi-word aliases (longest match wins)
  const lowerTrimmed = trimmed.toLowerCase();
  for (const cmd of ORACLE_COMMANDS) {
    for (const alias of cmd.aliases) {
      if (alias.includes(" ") && lowerTrimmed.startsWith(alias)) {
        const remaining = trimmed.slice(alias.length).trim();
        return { command: cmd, args: remaining };
      }
    }
  }

  // Then fall back to single-word match
  const parts = trimmed.split(" ");
  const base = parts[0].toLowerCase();
  const args = parts.slice(1).join(" ");

  const found = ORACLE_COMMANDS.find(c => c.aliases.includes(base));
  return { command: found || null, args };
}
