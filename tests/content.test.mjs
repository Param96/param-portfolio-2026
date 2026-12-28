import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import test from "node:test";
import { BM25 } from "../src/lib/bm25.ts";
import { knowledge } from "../src/content/knowledge.ts";
import { roles } from "../src/content/profile.ts";
import { projects } from "../src/content/projects.ts";

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "src", "scripts", "data", "public", "content"], {
  encoding: "utf8",
})
  .split("\n")
  .filter((file) => /\.(tsx?|json|html|txt|md)$/.test(file) && !file.includes("_archive") && fs.existsSync(file));

const BANNED = [
  /98\.4\s*%/,
  /100k\+/i,
  /14\+/,
  /government[- ](recogni[sz]ed|approved)/i,
  /CERT-In[- ](certified|aligned|approved)/i,
  /Google Business Intelligence/i,
  /\bCGPA\b/i,
  /94\s*%/,
  // Renamed to Synphi.
  /\bneuro\b/i,
];

function findMatches(patterns) {
  return files.flatMap((file) => {
    const text = fs.readFileSync(file, "utf8");
    return patterns.filter((pattern) => pattern.test(text)).map((pattern) => `${file}: ${pattern}`);
  });
}

test("no unsupported claim appears in the site, data or seed scripts", () => {
  assert.ok(files.length > 50);
  assert.deepEqual(findMatches(BANNED), []);
});

// The terms themselves are private, so they live in the ignored folder and this runs only where it exists.
const termsFile = "private-evidence/unpublished-terms.txt";
test("nothing awaiting approval is mentioned", { skip: !fs.existsSync(termsFile) }, () => {
  const terms = fs.readFileSync(termsFile, "utf8").split("\n").map((term) => term.trim()).filter(Boolean);
  assert.deepEqual(findMatches(terms.map((term) => new RegExp(term, "i"))), []);
});

test("private evidence is never tracked", () => {
  assert.equal(execFileSync("git", ["ls-files", "private-evidence"], { encoding: "utf8" }), "");
  assert.match(fs.readFileSync(".gitignore", "utf8"), /^\/private-evidence\/$/m);
});

test("knowledge files match the content source", () => {
  assert.deepEqual(JSON.parse(fs.readFileSync("data/knowledge-base.json", "utf8")), knowledge);
  const embedded = JSON.parse(fs.readFileSync("data/knowledge-base-embedded.json", "utf8"));
  assert.deepEqual(embedded.map(({ embedding, ...entry }) => entry), knowledge);
  assert.ok(embedded.every((entry) => entry.embedding.length === 768));
});

test("the assistant finds the right note for common questions", () => {
  const search = new BM25(knowledge.map(({ id, text }) => ({ id, text })));
  const expected = {
    "What degree is he studying for and at which college?": "education",
    "What did he achieve at eRaksha?": "achievement-eraksha",
    "What is CERT-In's role in the initiative?": "research-initiative",
    "Tell me about the E-Cell president role": "experience-e-cell",
    "What does the Meraki council do?": "experience-meraki",
    "What is Synphi?": "project-synphi",
    "What is Himdrishti?": "project-himdrishti",
    "What does he do at Daten and Wissen?": "experience-daten-and-wissen",
    "What is Jarvis?": "project-jarvis",
    "How does AI Verify Agent work?": "project-ai-verify-agent",
    "Which certifications has he completed?": "certifications",
    "How can I contact him?": "contact",
    "What skills does he have?": "skill-branches",
  };
  for (const [question, id] of Object.entries(expected)) {
    const ranked = search.scoreAll(question).sort((a, b) => b.score - a.score).slice(0, 3);
    assert.ok(ranked.some((entry) => entry.id === id), `${question} -> ${ranked.map((entry) => entry.id)}`);
  }
});

test("project images exist", () => {
  for (const project of projects) if (project.image) assert.ok(fs.existsSync(`public${project.image.src}`), project.slug);
  assert.equal(roles.find((role) => role.id === "e-cell").title, "Founding President");
});

test("AI Verify Agent is credited to Param, who developed it, and never to the team", () => {
  assert.match(projects.find((project) => project.slug === "ai-verify-agent").summary, /I developed/);
  const files = ["src/content/projects.ts", "src/content/profile.ts", "src/content/research.ts", "src/world/library/Halls.tsx", "content/projects.json", "content/roles.json", "content/site.json", "data/knowledge-base.json", "data/knowledge-base-embedded.json"];
  for (const file of files) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /(developed|built) by (our|the) team|source,? and developed AI Verify Agent|team’s tool/, file);
});
