import EXPERIMENTS from "../../content/experiments.json";
import FACTS from "../../content/facts.json";

/**
 * What the AI Lab holds: things Param has really built or run, and what came of them. Every figure is in
 * data/lab-evidence.json, and tests/workshop.test.mjs checks them against it. Nothing here describes what a project is
 * for; that is on the Projects page. Anything that has not been measured says so.
 */
export const PROOFS = ["Measured", "Simulated", "Seen in the code", "Not tested"] as const;
export type Proof = (typeof PROOFS)[number];
export const ORIGINS = ["From a project", "Coursework", "From this site"] as const;
/** The objects on the floor of the laboratory, drawn in world/nexus/objects.tsx. */
export const DRAWINGS = [{ value: "perfect", label: "The perfect score" }, { value: "handover", label: "The handover" }, { value: "grounded", label: "The honest knight" }, { value: "spam", label: "The spam filter" }, { value: "tree", label: "The overgrown tree" }] as const;
export type Drawing = (typeof DRAWINGS)[number]["value"];
export interface Investigation {
  id: string;
  title: string;
  /** A few words for the label under the object. */
  sign: string;
  drawing: Drawing;
  question: string;
  why: string;
  origin: (typeof ORIGINS)[number];
  approach: readonly string[];
  tools: readonly string[];
  observed: readonly { text: string; proof: Proof; /** Where a figure comes from. Not printed on the page. */ evidence?: string }[];
  worked: string;
  failed: string;
  learned: string;
  status: string;
  /** What the evidence does not cover. */
  limits: string;
  code?: { href: string; label: string };
  /** Where to try it on this page. */
  bench?: { href: string; label: string };
}

/** Written in the admin area and kept in content/experiments.json. */
export const INVESTIGATIONS = EXPERIMENTS as Investigation[];
export const investigation = (id: string) => INVESTIGATIONS.find((item) => item.id === id);

/** One recorded test of one model. Only runs in the same group used the same test, so only those can be compared. */
export interface Run {
  id: string;
  name: string;
  detail: string;
  accuracy: number;
  /** Milliseconds to train, when it was recorded. */
  ms?: number;
  /** How many of each kind it found. */
  found?: readonly { kind: string; share: number }[];
  note: string;
}
export interface Group { id: "spam" | "tree"; name: string; task: string; family: string; data: string; method: string; machine: string; /** Rows tested, and how many of them carry the commonest label. */ tested: number; commonest: number; guess: string; thing: string; runs: readonly Run[] }
const finds = (High: number, Moderate: number, Low: number) => [{ kind: "High", share: High }, { kind: "Moderate", share: Moderate }, { kind: "Low", share: Low }];
export const GROUPS: readonly Group[] = [
  {
    id: "spam", name: "Spam filters", task: "Tell spam from ordinary email", family: "Neural network (multilayer perceptron)", data: "5,728 labelled emails", method: "1,146 emails held back, with the same share of spam as the rest", machine: "Not recorded", tested: 1146, commonest: 872, guess: "not spam", thing: "emails",
    runs: [
      { id: "16", name: "One layer of 16", detail: "16 neurons", accuracy: 0.9869, ms: 2313.61, note: "The smallest, and as good as any." },
      { id: "64", name: "One layer of 64", detail: "64 neurons", accuracy: 0.9869, ms: 5142.87, note: "The slowest to train, with the same score." },
      { id: "32-16", name: "Layers of 32 and 16", detail: "48 neurons", accuracy: 0.9869, ms: 2339.37, note: "A second layer changed nothing here." },
      { id: "128-64", name: "Layers of 128 and 64", detail: "192 neurons", accuracy: 0.986, ms: 4658.63, note: "The largest, and one email behind." },
    ],
  },
  {
    id: "tree", name: "Decision trees", task: "Sort rows into High, Moderate and Low calorie efficiency", family: "Decision tree", data: "A coursework data set. Its origin was not recorded", method: "300,000 rows held back", machine: "Not recorded", tested: 300000, commonest: 281481, guess: "Low", thing: "rows",
    runs: [
      { id: "full", name: "Full-grown", detail: "No limit", accuracy: 0.8813, found: finds(0.05, 0.25, 0.93), note: "Allowed to grow as it liked, and worse than guessing." },
      { id: "short", name: "Five levels", detail: "Depth limit", accuracy: 0.9464, found: finds(0.01, 0.24, 1), note: "The best score, and almost blind to High." },
      { id: "pruned", name: "Pruned", detail: "Cost of 0.01 a leaf", accuracy: 0.9462, found: finds(0, 0.24, 1), note: "As good as five levels, and finds no High rows at all." },
    ],
  },
];
export const guessing = ({ tested, commonest }: Pick<Group, "tested" | "commonest">) => commonest / tested;
export const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

/** The equipment, and how real each piece is. */
export const MACHINES = [
  { id: "reactor", title: "The Experiment Reactor", kind: "Re-creation", about: "Re-runs the experiment behind the perfect score. It makes synthetic records, labels them with the same five rules, scrambles some labels if asked, and trains a model on them.", honest: "The model is really trained in your browser, on made-up records. It is one decision tree where the original used XGBoost, so its scores are its own and not the recorded result. The glow and the steam are only for show." },
  { id: "observatory", title: "The Model Observatory", kind: "Recorded results", about: "Seven recorded model tests from coursework, always shown beside the score of a plain guess. Two that took the same test can be compared.", honest: "These are the results printed in my own coursework notebooks. Each is a single run. They are not a benchmark, and nothing is run on this page." },
  { id: "agents", title: "The Agent Workshop", kind: "Working parts", about: "Follow Sir Quillion as he finds an answer, and try the rule that hands messages between the agents of Jarvis.", honest: "Sir Quillion’s steps are the real ones, run on this site’s server. The Jarvis rule is copied from its code and runs in your browser as a simulation: no agent, model or tool is started." },
] as const;
export type MachineId = (typeof MACHINES)[number]["id"];
export const machine = (id: MachineId) => MACHINES.find((item) => item.id === id)!;

/** What is on the desk now. Param's own words, kept general on purpose: no results, no company and no data. */
export const NOW = FACTS.now;

export type ConceptId = "learning" | "language" | "vision" | "reasoning" | "intelligence" | "data" | "memory" | "automation";
export interface Concept { id: ConceptId; name: string; text: string; href: string; why: string; investigation?: string }
/** The lights over the pool. Each asks something Param has looked into, and leads to it. */
export const CONCEPTS: readonly Concept[] = [
  { id: "language", name: "Language", text: "Does a spam filter need a big network? I trained four sizes to find out.", href: "#floor", why: "Open the experiment", investigation: "spam" },
  { id: "reasoning", name: "Reasoning", text: "Who decides which agent should answer? In my own assistant it turned out to be a keyword.", href: "#floor", why: "Open the experiment", investigation: "handover" },
  { id: "vision", name: "Vision", text: "Can the way a body moves tell one action from another? That is what I am exploring now.", href: "#workbench", why: "See what is on the desk" },
  { id: "memory", name: "Memory", text: "What does Sir Quillion read before he speaks? You can watch him look it up.", href: "#pipeline", why: "Follow an answer" },
  { id: "learning", name: "Learning", text: "My classifier once scored 100%. Why was that bad news?", href: "#floor", why: "Open the experiment", investigation: "perfect" },
  { id: "intelligence", name: "Intelligence", text: "Can a model be right 88% of the time and still lose to a guess? One of mine was.", href: "#floor", why: "Open the experiment", investigation: "tree" },
  { id: "data", name: "Data", text: "What happens to a score when some of the labels are wrong?", href: "#reactor", why: "Scramble some labels" },
  { id: "automation", name: "Automation", text: "How do you stop a machine from saying something untrue? I check the answer before anyone hears it.", href: "#floor", why: "Open the experiment", investigation: "grounded" },
];

/** The page the researcher's notebook does not show at first. */
export const FORMULA = { title: "The forgotten formula", line: "worth = accuracy − guess", text: "Take away what a plain guess would score, and see what is left. One of my decision trees came out below zero." };
