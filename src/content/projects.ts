export interface ProjectDetail {
  label: string;
  text: string;
}

export interface Project {
  slug: string;
  title: string;
  category: "AI/ML" | "Full Stack" | "Cybersecurity";
  status: string;
  summary: string;
  details: ProjectDetail[];
  /** How it works, in order. Drawn as a diagram when there is no screenshot; empty means no visual. */
  steps: string[];
  techStack: string[];
  image?: { src: string; alt: string };
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export const projects: Project[] = [
  {
    slug: "neuro-ai-deepfake-detector",
    title: "Neuro: AI Deepfake Detector",
    category: "Cybersecurity",
    status: "Team project",
    summary:
      "A team project that assesses speech, images and video for signs of manipulation. Each media type goes to its own pretrained detector, and results include the evidence sampled and a PDF report.",
    details: [
      { label: "Problem", text: "Manipulated speech, images and video are hard to judge by eye or ear alone." },
      {
        label: "Architecture",
        text: "The backend identifies the media type, then uses a speech model, image models or a video model that samples frames and combines the evidence from detected faces.",
      },
      { label: "Limits", text: "Scores are uncalibrated and meant to support human review, not replace it." },
    ],
    steps: ["Upload a file or link", "Identify the media type", "Run the matching detector", "Review evidence and report"],
    techStack: ["Python", "PyTorch", "FastAPI", "React"],
    githubUrl: "https://github.com/Shlok-Parekh09/AI_Deepfake_Detector",
    liveUrl: "https://ai-deepfake-detector-three.vercel.app/",
    featured: true,
  },
  {
    slug: "ai-verify-agent",
    title: "AI Verify Agent",
    category: "AI/ML",
    status: "Prototype in development",
    summary:
      "An AI-powered system that supports course verification in the CERT-In-backed cybersecurity course research initiative, developed by our team. It reads course records from PDFs and spreadsheets, opens each linked page, and compares details using text similarity, an XGBoost classifier and a language model.",
    details: [
      { label: "Problem", text: "Course details change often, and checking every record by hand is slow." },
      { label: "My part", text: "I lead data verification for the initiative." },
      { label: "Limits", text: "Ranking checks are unfinished, and no accuracy figures are published." },
    ],
    steps: ["Read PDF or spreadsheet", "Open each course page", "Compare the details", "Flag records to review"],
    techStack: ["Python", "XGBoost", "Playwright", "Sentence Transformers"],
    githubUrl: "https://github.com/Param96/AI-Verification-Agent",
    featured: true,
  },
  {
    slug: "jarvis",
    title: "Jarvis",
    category: "AI/ML",
    status: "Experimental",
    summary:
      "An experimental AI assistant that runs locally. Separate agents handle triage, coding and research, with voice input and searchable memory of a codebase.",
    details: [
      { label: "Problem", text: "One general assistant handles coding, research and everyday questions equally loosely." },
      {
        label: "Architecture",
        text: "A triage agent answers or hands work to a coding or research agent. Skills are plain Markdown files, and speech is transcribed on the same machine.",
      },
      { label: "My part", text: "Personal project." },
    ],
    steps: ["Type or speak", "Triage agent", "Coding or research agent", "Answer or action"],
    techStack: ["Python", "FastAPI", "Next.js", "PostgreSQL"],
    githubUrl: "https://github.com/Param96/Jarvis",
    featured: true,
  },
  {
    slug: "pactify",
    title: "Pactify",
    category: "Full Stack",
    status: "Live",
    summary:
      "A web app for early-stage founders, with tools for drafting SAFE agreements, modelling a cap table and comparing term sheets.",
    details: [
      { label: "Problem", text: "Early fundraising paperwork is unfamiliar to most first-time founders." },
      { label: "My part", text: "Personal project." },
      { label: "Limits", text: "A drafting aid, not legal advice." },
    ],
    steps: [],
    image: { src: "/project-images/pactify.webp", alt: "Pactify home page with the heading Legal done in minutes, not days" },
    techStack: ["Next.js", "Tailwind CSS", "Groq", "Supabase"],
    liveUrl: "https://pactify-steel.vercel.app/",
    featured: false,
  },
  {
    slug: "drilex-oil",
    title: "Drilex Oil",
    category: "Full Stack",
    status: "Live",
    summary: "A business website for Drilex Oil, built and deployed by me.",
    details: [{ label: "My part", text: "Front end and deployment." }],
    steps: [],
    techStack: ["HTML", "JavaScript", "Vercel"],
    liveUrl: "https://www.drilexoil.com/",
    featured: false,
  },
];
