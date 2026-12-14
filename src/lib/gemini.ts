// Gemini text-embedding helper.
//
// Used by the duplicate-detection scan: it turns each item description into a
// vector of numbers ("embedding"). Two descriptions that mean the same thing
// produce near-identical vectors, so we can measure how similar they are with
// cosine similarity — even when the words differ (FIREPROOF vs FIRE RETARDANT).
//
// Requires GEMINI_API_KEY in .env. The model can be overridden with
// GEMINI_EMBED_MODEL (default: gemini-embedding-001).

const API_BASE = "https://generativelanguage.googleapis.com/v1beta";
const MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
const DIM = 768; // smaller dimension → faster + lighter storage; plenty for similarity

export function hasGeminiKey(): boolean {
  return !!process.env.GEMINI_API_KEY;
}

type BatchEmbedResponse = {
  embeddings?: { values: number[] }[];
  error?: { message?: string };
};

function normalize(v: number[]): number[] {
  let sumSq = 0;
  for (const x of v) sumSq += x * x;
  const norm = Math.sqrt(sumSq) || 1;
  return v.map((x) => x / norm);
}

async function embedBatch(texts: string[], key: string): Promise<number[][]> {
  const res = await fetch(`${API_BASE}/models/${MODEL}:batchEmbedContents`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      requests: texts.map((t) => ({
        model: `models/${MODEL}`,
        content: { parts: [{ text: t }] },
        outputDimensionality: DIM,
      })),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as BatchEmbedResponse;
  if (!res.ok || !Array.isArray(data.embeddings)) {
    const msg = data.error?.message || JSON.stringify(data).slice(0, 300);
    throw new Error(`Gemini embeddings failed (HTTP ${res.status}): ${msg}`);
  }
  // Store normalized so cosine similarity is just a dot product.
  return data.embeddings.map((e) => normalize(e.values));
}

/** Embed a list of texts, batching to keep requests within Gemini limits. */
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set in .env");

  const out: number[][] = [];
  const BATCH = 100;
  for (let i = 0; i < texts.length; i += BATCH) {
    const vecs = await embedBatch(texts.slice(i, i + BATCH), key);
    out.push(...vecs);
  }
  return out;
}

/** Cosine similarity of two already-normalized vectors (= dot product). */
export function cosine(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < n; i++) dot += a[i] * b[i];
  return dot;
}
