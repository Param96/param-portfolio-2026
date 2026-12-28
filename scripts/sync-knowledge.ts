import fs from 'node:fs';
import { knowledge } from '../src/content/knowledge';

// Run before every build, so Sir Quillion's answers follow what was written in the admin area.
const EMBEDDED = 'data/knowledge-base-embedded.json';
type Embedded = { id: string; text: string; embedding: number[] };

// A stored vector is kept while its words are unchanged. New words get this filler, so search relies on
// keywords for them until generate-embeddings.ts is run with a working key.
const filler = Array(768).fill(0.01);
const stored = new Map((fs.existsSync(EMBEDDED) ? (JSON.parse(fs.readFileSync(EMBEDDED, 'utf8')) as Embedded[]) : []).map((entry) => [entry.id, entry]));
const vectorOf = (id: string, text: string) => { const old = stored.get(id); return old?.text === text ? old.embedding : filler; };

fs.writeFileSync('data/knowledge-base.json', JSON.stringify(knowledge, null, 2) + '\n');
fs.writeFileSync(EMBEDDED, JSON.stringify(knowledge.map((entry) => ({ ...entry, embedding: vectorOf(entry.id, entry.text) })), null, 2) + '\n');
console.log(`Wrote ${knowledge.length} entries.`);
