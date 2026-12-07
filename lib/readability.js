// Readability scoring for English prose: syllables, Flesch reading ease,
// Flesch-Kincaid grade and sentence-level stats. Heuristic, dependency-free.

/** Approximate syllables in one English word. */
export function syllables(word) {
  let w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  w = w.replace(/(?:[^laeiouy]es|[^td]ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = w.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function sentences(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/)
    .map((s) => s.trim())
    .filter((s) => /[a-z0-9]/i.test(s));
}

export const words = (text) => text.match(/[A-Za-z0-9'’-]+/g) || [];

export function grade(ease) {
  if (ease >= 80) return "Very easy";
  if (ease >= 60) return "Plain English";
  if (ease >= 50) return "Fairly difficult";
  if (ease >= 30) return "Difficult";
  return "Very difficult";
}

/**
 * Score a passage. Long sentences are 25+ words; hard sentences have a
 * Flesch-Kincaid grade above 12 on their own.
 */
export function analyse(text, { longSentence = 25, wordsPerMinute = 230 } = {}) {
  const sents = sentences(text);
  const allWords = words(text);
  const w = allWords.length, s = Math.max(1, sents.length);
  const syl = allWords.reduce((n, x) => n + syllables(x), 0);
  const ease = w ? 206.835 - 1.015 * (w / s) - 84.6 * (syl / w) : 0;
  const fk = w ? 0.39 * (w / s) + 11.8 * (syl / w) - 15.59 : 0;
  const complex = allWords.filter((x) => syllables(x) >= 3).length;
  return {
    words: w,
    sentences: sents.length,
    syllables: syl,
    avgSentenceLength: +(w / s).toFixed(1),
    complexWordShare: w ? +(complex / w).toFixed(3) : 0,
    fleschEase: +Math.max(0, Math.min(100, ease)).toFixed(1),
    fleschKincaidGrade: +Math.max(0, fk).toFixed(1),
    label: grade(ease),
    readingMinutes: Math.max(1, Math.round(w / wordsPerMinute)),
    sentenceDetails: sents.map((text) => {
      const sw = words(text), n = sw.length || 1, sy = sw.reduce((a, x) => a + syllables(x), 0);
      const g = 0.39 * n + 11.8 * (sy / n) - 15.59;
      return { text, words: sw.length, grade: +Math.max(0, g).toFixed(1), long: sw.length >= longSentence, hard: g > 12 };
    }),
  };
}
