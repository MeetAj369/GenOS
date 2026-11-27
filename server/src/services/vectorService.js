/**
 * Deterministic lightweight 64-dim text embedding generator + cosine similarity
 * so semantic search across generations works offline and upgrades cleanly when an LLM key is present.
 */
export function computeLocalEmbedding(text, dimensions = 64) {
  const vec = new Array(dimensions).fill(0);
  const normalized = (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const token of normalized) {
    // Unigram + bigram character hashing into fixed vector space
    let hash = 2166136261;
    for (let i = 0; i < token.length; i++) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % dimensions;
    vec[idx] += 1;

    if (token.length >= 4) {
      for (let i = 0; i <= token.length - 3; i++) {
        const tri = token.slice(i, i + 3);
        let h2 = 5381;
        for (let j = 0; j < tri.length; j++) {
          h2 = (h2 * 33) ^ tri.charCodeAt(j);
        }
        vec[Math.abs(h2) % dimensions] += 0.45;
      }
    }
  }

  const norm = Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(5)));
}

export function cosineSimilarity(a = [], b = []) {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom ? dot / denom : 0;
}
