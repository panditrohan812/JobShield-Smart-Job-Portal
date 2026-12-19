/**
 * Classical NLP / Information Retrieval text similarity helper using
 * TF-IDF weighting and Cosine Similarity (no Generative AI or ML training).
 */

const STOPWORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has",
  "have", "in", "is", "it", "its", "of", "on", "or", "our", "that", "the",
  "their", "this", "to", "we", "will", "with", "you", "your", "looking",
  "role", "job", "position", "work", "team", "experience", "years", "year",
]);

/**
 * Strip HTML tags, lowercase, and extract meaningful alphanumeric tokens.
 */
function tokenize(text = "") {
  if (typeof text !== "string" || !text.trim()) return [];

  const cleaned = text
    .replace(/<[^>]*>/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, " ")
    .trim();

  if (!cleaned) return [];

  return cleaned
    .split(/\s+/)
    .map((token) => token.replace(/^\.+|\.+$/g, ""))
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

function buildTermFrequency(tokens) {
  const tf = new Map();
  if (tokens.length === 0) return tf;

  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }

  for (const [term, count] of tf.entries()) {
    tf.set(term, count / tokens.length);
  }

  return tf;
}

function computeCosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (const val of vecA.values()) {
    normA += val * val;
  }
  for (const val of vecB.values()) {
    normB += val * val;
  }

  if (normA === 0 || normB === 0) return 0;

  for (const [term, valA] of vecA.entries()) {
    const valB = vecB.get(term);
    if (valB !== undefined) {
      dotProduct += valA * valB;
    }
  }

  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Computes TF-IDF cosine similarity percentages (0-100) between a query string
 * and an array of document strings.
 *
 * Uses smoothed IDF: log((N + 1) / (df + 1)) + 1 so scores stay non-zero even
 * for small job corpora.
 *
 * @param {string} queryText
 * @param {string[]} documents
 * @returns {number[]} Percentage score (0-100) aligned with documents array
 */
function computeTfIdfCosineScores(queryText, documents = []) {
  if (!Array.isArray(documents) || documents.length === 0) return [];

  const queryTokens = tokenize(queryText);
  if (queryTokens.length === 0) {
    return documents.map(() => 0);
  }

  const docTokenLists = documents.map((doc) => tokenize(doc));
  const corpus = [queryTokens, ...docTokenLists];
  const totalDocs = corpus.length;

  // Document frequency across corpus
  const df = new Map();
  for (const tokens of corpus) {
    const uniqueTerms = new Set(tokens);
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  const idf = new Map();
  for (const [term, docFreq] of df.entries()) {
    idf.set(term, Math.log((totalDocs + 1) / (docFreq + 1)) + 1);
  }

  const toTfIdfVector = (tokens) => {
    const tf = buildTermFrequency(tokens);
    const vec = new Map();
    for (const [term, tfVal] of tf.entries()) {
      vec.set(term, tfVal * (idf.get(term) || 1));
    }
    return vec;
  };

  const queryVec = toTfIdfVector(queryTokens);

  return docTokenLists.map((docTokens) => {
    if (docTokens.length === 0) return 0;
    const docVec = toTfIdfVector(docTokens);
    const cosine = computeCosineSimilarity(queryVec, docVec);
    return Math.min(100, Math.max(0, Math.round(cosine * 100)));
  });
}

module.exports = {
  tokenize,
  computeTfIdfCosineScores,
};
