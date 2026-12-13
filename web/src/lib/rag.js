/* RAG (retrieval) search for the recipe browser, following Lilia's RAG notebook (RAG.ipynb).
 *
 * Notebook step                          -> here
 *   recipe text (title, description, ...)  recipeDocument()
 *   200-word passages                       splitPassages()
 *   all-mpnet-base-v2 + normalize           embed() (same model, run in the browser)
 *   faiss.IndexFlatIP (exact dot product)   ragSearch(): dot product over every passage
 *
 * Passage embeddings come from public/rag/ (made by scripts/build_rag_index.py with
 * the notebook's Python code). Only the retrieval half of the notebook runs on the
 * site: no LLM answer is generated (Lilia's choice, 12/13).
 * If those files are missing, the browser embeds the
 * passages itself the first time RAG is used.
 *
 * Interface used by App.jsx:
 *   const index = await loadRagIndex(recipes, onStatus);
 *   const scores = await ragSearch(index, "query");  // Map(id -> score), top recipes only
 */

export const PASSAGE_WORDS = 200;         // notebook: PASSAGE_WORDS = 200
export const RAG_RESULTS = 20;            // recipes listed under the search bar
export const EMBEDDING_MODEL = 'Xenova/all-mpnet-base-v2';  // = sentence-transformers/all-mpnet-base-v2

// Notebook cell: for recipe in data: parts = [...]; text = " ".join(p for p in parts if p)
export function recipeDocument(recipe) {
  const time = recipe.time || {};
  const culture = recipe['cultural relevance'] || {};
  const parts = [
    recipe.title + '.',
    recipe.description,
    'Ingredients: ' + (recipe.ingredients || []).map((ing) => ing.raw).join('; '),
    'Steps: ' + (recipe.steps || []).join(' '),
    time.prep_min != null ? `Prep time: ${time.prep_min} min.` : null,
    time.cook_min != null ? `Cook time: ${time.cook_min} min.` : null,
    time.total_min != null ? `Total time: ${time.total_min} min.` : null,
    recipe.servings != null ? `Servings: ${recipe.servings}.` : null,
    culture.score != null ? `Cultural relevance score: ${culture.score}.` : null,
    culture.reasoning,
  ];
  const text = parts.filter((p) => p).join(' ');
  return text.split(/\s+/).filter(Boolean).join(' ');
}

// Notebook cell: split each recipe into passages of at most 200 words.
export function splitPassages(recipes) {
  const rows = [];
  for (const recipe of recipes) {
    const words = recipeDocument(recipe).split(' ');
    const nParts = Math.max(1, Math.ceil(words.length / PASSAGE_WORDS));
    for (let part = 0; part < nParts; part++) {
      rows.push({recipe_id: recipe.id, part: part + 1, n_parts: nParts,
        text: words.slice(part * PASSAGE_WORDS, (part + 1) * PASSAGE_WORDS).join(' ')});
    }
  }
  return rows;
}

// Notebook: def normalize(matrix) -- so cosine similarity is a dot product.
export function normalize(vec) {
  let s = 0;
  for (const x of vec) s += x * x;
  const n = Math.sqrt(s) || 1;
  return Float32Array.from(vec, (x) => x / n);
}

// Exact search like faiss.IndexFlatIP: dot product with every passage.
// Returns passage indices sorted by score (highest first) with their scores.
export function searchVectors(embeddings, dim, queryVec, n) {
  const count = embeddings.length / dim;
  const hits = [];
  for (let i = 0; i < count; i++) {
    let s = 0;
    for (let j = 0, o = i * dim; j < dim; j++) s += embeddings[o + j] * queryVec[j];
    hits.push([s, i]);
  }
  hits.sort((a, b) => b[0] - a[0]);
  return hits.slice(0, n);
}

// Recipes ranked by their best passage (one recipe can have several passages).
export function rankRecipes(hits, passages, limit) {
  const scores = new Map();
  for (const [score, i] of hits) {
    const id = passages[i].recipe_id;
    if (!scores.has(id)) scores.set(id, score);
    if (scores.size >= limit) break;
  }
  return scores;
}

// --- Models (loaded only when RAG is switched on) ---------------------------

let transformers;
const lib = () => (transformers ||= import('@huggingface/transformers'));

let encoder;
function getEncoder() {
  return (encoder ||= lib().then(({pipeline}) => pipeline('feature-extraction', EMBEDDING_MODEL, {dtype: 'q8'})));
}

async function embed(texts) {
  const extractor = await getEncoder();
  // all-mpnet-base-v2 = mean pooling; normalize like the notebook.
  const out = await extractor(texts, {pooling: 'mean', normalize: true});
  return out.data; // Float32Array, texts.length * dim
}

export async function loadRagIndex(recipes, onStatus = () => {}) {
  onStatus('Loading the embedding model…');
  // Precomputed with the notebook's Python code (scripts/build_rag_index.py).
  try {
    const [meta, bin] = await Promise.all([
      fetch('/rag/passages.json').then((r) => (r.ok ? r.json() : null)),
      fetch('/rag/embeddings.bin').then((r) => (r.ok ? r.arrayBuffer() : null)),
    ]);
    if (meta && bin && bin.byteLength === meta.passages.length * meta.dim * 4) {
      await getEncoder();
      return {passages: meta.passages, dim: meta.dim, embeddings: new Float32Array(bin)};
    }
  } catch { /* fall through and embed in the browser */ }

  const passages = splitPassages(recipes);
  const batch = 16;
  let embeddings = null, dim = 0;
  for (let i = 0; i < passages.length; i += batch) {
    onStatus(`Embedding recipe passages… ${i} of ${passages.length}`);
    const chunk = await embed(passages.slice(i, i + batch).map((p) => p.text));
    if (!embeddings) { dim = chunk.length / Math.min(batch, passages.length); embeddings = new Float32Array(passages.length * dim); }
    embeddings.set(chunk, i * dim);
  }
  return {passages, dim, embeddings};
}

export async function ragSearch(index, query) {
  const q = normalize(await embed([query]));
  const hits = searchVectors(index.embeddings, index.dim, q, index.passages.length);
  return rankRecipes(hits, index.passages, RAG_RESULTS);
}
