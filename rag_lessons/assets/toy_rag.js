// Toy retrieval used by every page.
//
// A real embedding model (e.g. text-embedding-3-small) turns text into 1536 numbers
// learned from data. Nobody can say what number 812 "means".
// Here every number has a name (a topic), so learners can SEE why two texts are close.
// The maths after that (cosine similarity, top-K, MMR) is the same as the real thing.

const TOPICS = {
  login:       ["log in", "login", "logged out", "sign in", "signin", "password", "credentials",
                "authentication", "sso", "saml", "session", "2fa", "two-factor", "totp", "otp"],
  database:    ["database", "db", "connection", "connections", "pool", "query", "queries", "cursor", "sql"],
  payment:     ["payment", "payments", "card", "cards", "credit", "gateway", "checkout", "charge", "international", "foreign"],
  mobile:      ["ios", "iphone", "mobile", "android", "app crashes", "crash", "crashes"],
  slow:        ["slow", "slowly", "latency", "performance", "loading", "memory", "leak", "n+1", "cpu", "sluggish"],
  email:       ["email", "emails", "mail", "smtp", "spam", "inbox"],
  search:      ["search", "elasticsearch", "results"],
  upload:      ["upload", "uploads", "large files", "nginx", "file size"],
  export:      ["csv", "export", "excel", "encoding", "corrupt", "corrupted"],
  api:         ["api", "rate limit", "rate limiting", "requests", "429", "cache", "inconsistent"],
  reports:     ["report", "reports", "scheduled", "disk"],
  webhook:     ["webhook", "webhooks", "endpoint", "endpoints", "integration"],
  delay:       ["timeout", "timeouts", "timed out", "timing out", "delayed", "queue", "backlog", "real-time", "waiting"],
  images:      ["image", "images", "thumbnail", "thumbnails", "imagemagick"],
  users:       ["delete user", "user accounts", "account", "accounts", "cascading"],
  time:        ["how long", "time", "clock", "minutes", "hours", "seconds", "drift", "drifting"]
};
const TOPIC_NAMES = Object.keys(TOPICS);

// Does `text` contain `phrase` as whole words?  ex: hasPhrase("sign in now", "sign in") -> true
function hasPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp("(^|[^a-z0-9])" + escaped + "([^a-z0-9]|$)").test(text);
}

// Text -> vector of 16 numbers, one per topic.
// ex: embed("I can't sign in") -> [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]  (login = 1)
function embed(text) {
  const lower = text.toLowerCase();
  const vector = [];
  for (const topic of TOPIC_NAMES) {
    let hits = 0;
    for (const phrase of TOPICS[topic]) {
      if (hasPhrase(lower, phrase)) hits += 1;
    }
    vector.push(hits);
  }
  return vector;
}

// Which words matched, per topic (for showing in the UI).
function explainEmbedding(text) {
  const lower = text.toLowerCase();
  const found = {};
  for (const topic of TOPIC_NAMES) {
    const words = [];
    for (const phrase of TOPICS[topic]) {
      if (hasPhrase(lower, phrase)) words.push(phrase);
    }
    if (words.length > 0) found[topic] = words;
  }
  return found;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

// What gets embedded for each ticket (same idea as the project: title + description).
function ticketText(t) {
  return t.title + ". " + t.description;
}

// "Indexing": embed every ticket once, keep the metadata next to the vector.
const INDEX = [];
for (const t of TICKETS) {
  INDEX.push({ ticket: t, vector: embed(ticketText(t)) });
}

// Similarity search: score every ticket, sort, keep the best k.
// Ties keep ticket order, so every run gives the same result.
function similaritySearch(query, k) {
  const q = embed(query);
  const scored = [];
  for (const row of INDEX) {
    scored.push({ ticket: row.ticket, score: cosine(q, row.vector), vector: row.vector });
  }
  scored.sort(function (x, y) { return y.score - x.score; });
  return scored.slice(0, k);
}

// MMR: pick relevant tickets, but penalise ones too similar to what we already picked.
// lambda = 1 -> pure relevance, lambda = 0 -> pure diversity.
function mmrSearch(query, k, lambda) {
  const candidates = similaritySearch(query, 8);   // fetch_k = 8
  const picked = [];
  while (picked.length < k && candidates.length > 0) {
    let bestIndex = 0, bestValue = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      let maxSimToPicked = 0;
      for (const p of picked) {
        maxSimToPicked = Math.max(maxSimToPicked, cosine(candidates[i].vector, p.vector));
      }
      const value = lambda * candidates[i].score - (1 - lambda) * maxSimToPicked;
      const tieButMoreRelevant = Math.abs(value - bestValue) < 1e-9 && candidates[i].score > candidates[bestIndex].score;
      if (value > bestValue + 1e-9 || tieButMoreRelevant) { bestValue = value; bestIndex = i; }
    }
    picked.push(candidates[bestIndex]);
    candidates.splice(bestIndex, 1);
  }
  return picked;
}

// Keyword search: count how many query words appear in the ticket. No meaning, just letters.
const STOPWORDS = ["i", "a", "an", "the", "is", "are", "to", "of", "my", "our", "how", "do", "what",
  "why", "can", "can't", "cant", "in", "on", "for", "it", "and", "with", "very", "even", "fix",
  "keeps", "me", "we", "be", "too", "does", "not", "getting", "users", "when", "after"];
function keywordSearch(query, k) {
  const words = [];
  for (const w of query.toLowerCase().split(/[^a-z0-9'+-]+/)) {
    if (w && STOPWORDS.indexOf(w) === -1) words.push(w);
  }
  const scored = [];
  for (const t of TICKETS) {
    const text = ticketText(t).toLowerCase();
    const matched = [];
    for (const w of words) {
      if (hasPhrase(text, w)) matched.push(w);
    }
    if (matched.length > 0) scored.push({ ticket: t, score: matched.length, matched: matched });
  }
  scored.sort(function (x, y) { return y.score - x.score; });
  return { words: words, results: scored.slice(0, k) };
}

// Rough token count: about 4 characters per token for English text.
function tokens(text) {
  return Math.ceil(text.length / 4);
}

function ticketById(id) {
  for (const t of TICKETS) {
    if (t.ticket_id === id) return t;
  }
  return null;
}

if (typeof module !== "undefined") {
  module.exports = { TOPICS, TOPIC_NAMES, embed, explainEmbedding, cosine, similaritySearch,
    mmrSearch, keywordSearch, tokens, ticketById, INDEX };
}
