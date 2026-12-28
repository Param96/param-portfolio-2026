/** A pretend agent. Its steps follow the shape of a real one, but every result was written in advance and no tool runs. */
export const TOOLS = { calendar: "Calendar", weather: "Weather", search: "Search", notes: "Notes" } as const;
export type Tool = keyof typeof TOOLS;
interface Job { does: string; tool: Tool; got: string; without: string }
interface Plan { goal: string; jobs: Job[]; done: string }

export const GOALS: readonly Plan[] = [
  {
    goal: "Plan a picnic for Saturday", done: "Picnic on Saturday at noon, under the big oak.",
    jobs: [
      { does: "Find a free time on Saturday", tool: "calendar", got: "Free from noon to four.", without: "I could not check the calendar, so please confirm the time." },
      { does: "Check that it will stay dry", tool: "weather", got: "Dry until five, with a light wind.", without: "I could not check the weather, so take a blanket and a plan for rain." },
      { does: "Find a good spot nearby", tool: "search", got: "Three parks. The first has shade.", without: "I could not search for parks, so I chose the usual place." },
    ],
  },
  {
    goal: "Learn ten words of Spanish this week", done: "Two words a day from Monday to Friday, with a short test on Sunday.",
    jobs: [
      { does: "Pick ten useful words", tool: "search", got: "A list of common words. Ten chosen, starting with “hola”.", without: "I could not search, so the list comes from memory and needs checking." },
      { does: "Find ten quiet minutes a day", tool: "calendar", got: "Free after breakfast, Monday to Friday.", without: "I could not check the calendar, so please choose the times." },
      { does: "Write the plan down", tool: "notes", got: "Saved as “Spanish, week one”.", without: "I could not save the plan, so please copy it from here." },
    ],
  },
  {
    goal: "Find out why the lab plant is wilting", done: "Most likely too much water. Let the soil dry, then water once a week.",
    jobs: [
      { does: "Read how often it was watered", tool: "notes", got: "Every day, twice on Sundays.", without: "I could not read the notes, so I do not know how often it was watered." },
      { does: "Look up what the plant needs", tool: "search", got: "Water once a week. Hates wet roots.", without: "I could not look the plant up, so this is a guess." },
      { does: "Check for a cold night", tool: "weather", got: "Mild all week, so it was not the cold.", without: "I could not rule out a cold night." },
    ],
  },
];
const general = (goal: string): Plan => ({
  goal, done: "A first draft of a plan, ready for a person to check.",
  jobs: [
    { does: "Write down what “done” would look like", tool: "notes", got: "One sentence saying how we will know it worked.", without: "I could not write the aim down, so check that I understood it." },
    { does: "Look for a good way to do it", tool: "search", got: "Three pretend pages. Two agree with each other.", without: "I could not look anything up, so treat this as a guess." },
    { does: "Set a time for the first step", tool: "calendar", got: "Tomorrow morning is free.", without: "I could not check the calendar, so please choose a time." },
  ],
});

export const STAGES = ["Goal received", "Task broken into steps", "Tools selected", "Actions carried out", "Results evaluated", "Final response"] as const;
export interface Stage { name: (typeof STAGES)[number]; lines: { text: string; state?: "ok" | "failed" | "skipped" }[]; why: string }

/** The whole run: which tools it may use, and whether the first one lets it down on the way. */
export function run(asked: string, allowed: readonly Tool[], trouble: boolean): Stage[] {
  const goal = asked.trim().slice(0, 120) || GOALS[0].goal;
  const { jobs, done } = GOALS.find((plan) => plan.goal === goal) ?? general(goal);
  const can = jobs.filter(({ tool }) => allowed.includes(tool)), cannot = jobs.filter(({ tool }) => !allowed.includes(tool));
  const failing = trouble ? can[0] : undefined;
  return [
    { name: "Goal received", lines: [{ text: `“${goal}”` }], why: "An agent starts from a goal, not from a question. It has to decide for itself what to do first." },
    { name: "Task broken into steps", lines: jobs.map(({ does }) => ({ text: does })), why: "Small steps are easier to get right, and easier to check. A real agent asks its language model to write this list." },
    { name: "Tools selected", lines: jobs.map(({ does, tool }) => ({ text: `${does}: ${allowed.includes(tool) ? TOOLS[tool] : `needs ${TOOLS[tool]}, which it was not given`}`, state: allowed.includes(tool) ? "ok" : "skipped" })), why: "A tool is something outside the model that it is allowed to use. It can only choose from the ones it is given, and that is a safety decision too." },
    {
      name: "Actions carried out",
      lines: can.length ? can.flatMap((job): Stage["lines"] => [...(job === failing ? [{ text: `${TOOLS[job.tool]}: no answer (pretend fault)`, state: "failed" as const }] : []), { text: `${TOOLS[job.tool]}${job === failing ? ", second try" : ""}: ${job.got}`, state: "ok" }]) : [{ text: "Nothing. It was given no tool it could use.", state: "skipped" }],
      why: "In a real agent, this is where something happens in the world. Here nothing does: these results were written in advance.",
    },
    {
      name: "Results evaluated",
      lines: [
        ...(failing ? [{ text: `${TOOLS[failing.tool]} failed once, so it was tried again before going on.`, state: "ok" as const }] : []),
        { text: `${can.length} of ${jobs.length} steps have an answer.`, state: cannot.length ? "skipped" as const : "ok" as const },
        ...cannot.map(({ does }) => ({ text: `Still open: ${does.toLowerCase()}.`, state: "skipped" as const })),
      ],
      why: "This step makes it an agent. It compares what it has with what it wanted, and decides whether to try again, change the plan or stop.",
    },
    { name: "Final response", lines: can.length ? [{ text: done }, ...cannot.map(({ without }) => ({ text: without }))] : [{ text: "I could not do this without any tools, and I would rather say so than make something up." }], why: "A good answer says what was done, and also what was not." },
  ];
}
