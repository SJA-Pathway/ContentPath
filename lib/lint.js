// Prose linter driven by style/rules.json, plus a passive-voice hint.
// Returns hits with character offsets so callers can highlight the text.

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "was written", "are being reviewed", "were sent" (regular -ed and a few common irregulars).
const PASSIVE = /\b(am|is|are|was|were|be|been|being)\s+(\w+ed|written|sent|made|done|given|taken|shown|known|built|found|held|kept|told|seen)\b/gi;

/**
 * @param {string} text
 * @param {object} rules  parsed style/rules.json
 * @returns {{category: string, match: string, index: number, length: number, message: string, suggestion: string | null}[]}
 */
export function lint(text, rules) {
  const hits = [];
  for (const [category, rule] of Object.entries(rules)) {
    if (category.startsWith("$")) continue;
    const entries = rule.replace ? Object.entries(rule.replace) : (rule.words || []).map((w) => [w, null]);
    for (const [phrase, suggestion] of entries) {
      const re = new RegExp(`\\b${escapeRe(phrase)}\\b`, "gi");
      for (const m of text.matchAll(re)) {
        hits.push({ category, match: m[0], index: m.index, length: m[0].length, message: rule.message, suggestion });
      }
    }
  }
  for (const m of text.matchAll(PASSIVE)) {
    hits.push({ category: "passive", match: m[0], index: m.index, length: m[0].length, message: "Possible passive voice. Say who does the action.", suggestion: null });
  }
  // Sort by position and drop hits that sit inside an earlier, longer hit.
  hits.sort((a, b) => a.index - b.index || b.length - a.length);
  const out = [];
  let end = -1;
  for (const h of hits) {
    if (h.index < end) continue;
    out.push(h);
    end = h.index + h.length;
  }
  return out;
}

/** Count hits per category. */
export function summarise(hits) {
  return hits.reduce((acc, h) => ((acc[h.category] = (acc[h.category] || 0) + 1), acc), {});
}
