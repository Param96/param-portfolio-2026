import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { BM25 } from './bm25';

export type EmbeddedEntry = {
  id: string;
  category: string;
  text: string;
  embedding: number[];
};

let cachedKB: EmbeddedEntry[] | null = null;
let cachedBM25: BM25 | null = null;

async function loadKnowledgeBase(): Promise<{ kb: EmbeddedEntry[]; bm25: BM25 }> {
  if (cachedKB && cachedBM25) return { kb: cachedKB, bm25: cachedBM25 };

  const raw = await fs.readFile(
    path.join(process.cwd(), 'data/knowledge-base-embedded.json'),
    'utf-8'
  );
  cachedKB = JSON.parse(raw);
  cachedBM25 = new BM25(cachedKB!.map((e) => ({ id: e.id, text: e.text })));

  return { kb: cachedKB!, bm25: cachedBM25 };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Reciprocal Rank Fusion: combines two ranked lists without needing to
// normalize disparate score scales (cosine similarity vs BM25 scores).
function reciprocalRankFusion(
  rankedLists: { id: string }[][],
  k = 60
): Map<string, number> {
  const fused = new Map<string, number>();

  for (const list of rankedLists) {
    list.forEach((item, rank) => {
      const contribution = 1 / (k + rank + 1);
      fused.set(item.id, (fused.get(item.id) ?? 0) + contribution);
    });
  }

  return fused;
}

/** The entries that best match a question, best first. */
export async function retrieveEntries(
  query: string,
  /** Only needed for the vector search. Without it, words are searched for and nothing else. */
  ai: GoogleGenAI | null,
  topK = 4
): Promise<EmbeddedEntry[]> {
  const { kb, bm25 } = await loadKnowledgeBase();

  // ---- Semantic (vector) ranking ----
  // Placeholder vectors are all the same number, so they would only add noise to the ranking.
  const hasRealVectors = ai !== null && kb.some((entry) => entry.embedding.some((value) => value !== entry.embedding[0]));
  let queryEmbedding: number[] = [];
  if (hasRealVectors) try {
    const queryEmbeddingResult = await ai!.models.embedContent({
      model: 'text-embedding-004',
      contents: query,
    });
    queryEmbedding = queryEmbeddingResult.embeddings![0].values!;
  } catch (e) {
    console.warn("Embedding API failed, using fallback empty vector for semantic search.");
    queryEmbedding = Array(768).fill(0.01);
  }

  const vectorRanked = (hasRealVectors ? kb : [])
    .map((entry) => ({ id: entry.id, score: cosineSimilarity(queryEmbedding, entry.embedding) }))
    .sort((a, b) => b.score - a.score);

  // ---- Keyword (BM25) ranking ----
  const keywordRanked = bm25
    .scoreAll(query)
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  // ---- Fuse rankings ----
  const fused = reciprocalRankFusion([vectorRanked, keywordRanked]);

  return Array.from(fused.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, topK)
    .map(([id]) => kb.find((e) => e.id === id)!)
    .filter(Boolean);
}

/** Particular entries, in the order asked for. */
export async function entriesNamed(ids: readonly string[]): Promise<EmbeddedEntry[]> {
  const { kb } = await loadKnowledgeBase();
  return ids.flatMap((id) => kb.find((entry) => entry.id === id) ?? []);
}

/** Entries as the text the model is given. Empty when there are none. */
export const asContext = (entries: Pick<EmbeddedEntry, 'category' | 'text'>[]) =>
  entries.map((entry) => `[${entry.category}] ${entry.text}`).join('\n\n');

export async function retrieveRelevantContext(
  query: string,
  ai: GoogleGenAI,
  topK = 4
): Promise<string> {
  return asContext(await retrieveEntries(query, ai, topK));
}
