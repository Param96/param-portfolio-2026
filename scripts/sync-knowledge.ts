import fs from 'node:fs';
import { knowledge } from '../src/content/knowledge';

// The stored vectors were never real embeddings, only this filler, so search relies on keywords.
// Run generate-embeddings.ts with a working key to replace them.
const filler = Array(768).fill(0.01);

fs.writeFileSync('data/knowledge-base.json', JSON.stringify(knowledge, null, 2) + '\n');
fs.writeFileSync(
  'data/knowledge-base-embedded.json',
  JSON.stringify(knowledge.map((entry) => ({ ...entry, embedding: filler })), null, 2) + '\n',
);
console.log(`Wrote ${knowledge.length} entries.`);
