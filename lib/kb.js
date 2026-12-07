// Knowledge base helpers: front matter parsing and a simple keyword search
// index over Markdown help articles.

/** Split "---\nkey: value\n---\nbody" into { data, body }. Simple key: value pairs only. */
export function parseFrontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-z_][a-z0-9_]*):\s*(.*)$/i);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return { data, body: src.slice(m[0].length) };
}

const tokens = (s) => s.toLowerCase().match(/[a-z0-9]{2,}/g) || [];

/** Build an inverted index: term -> { slug: weight }. Titles and tags weigh more than body text. */
export function buildIndex(articles) {
  const index = {};
  const add = (term, slug, w) => { (index[term] ||= {})[slug] = (index[term][slug] || 0) + w; };
  for (const a of articles) {
    tokens(a.title).forEach((t) => add(t, a.slug, 5));
    (a.tags || []).forEach((tag) => tokens(tag).forEach((t) => add(t, a.slug, 3)));
    tokens(a.body).forEach((t) => add(t, a.slug, 1));
  }
  return index;
}

/** Rank article slugs for a query. Every query term must match (AND). */
export function search(index, query) {
  const terms = tokens(query);
  if (!terms.length) return [];
  let scores = null;
  for (const t of terms) {
    const hits = index[t] || {};
    if (scores === null) scores = { ...hits };
    else for (const slug of Object.keys(scores)) hits[slug] ? (scores[slug] += hits[slug]) : delete scores[slug];
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1]).map(([slug, score]) => ({ slug, score }));
}

/** Parse one article file into the shape buildIndex expects. */
export function toArticle(slug, src) {
  const { data, body } = parseFrontMatter(src);
  return { slug, title: data.title || slug, version: data.version || "1", last_reviewed: data.last_reviewed || null, tags: (data.tags || "").split(",").map((t) => t.trim()).filter(Boolean), body };
}
