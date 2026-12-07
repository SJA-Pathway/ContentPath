import { test } from "node:test";
import assert from "node:assert/strict";
import { syllables, sentences, analyse } from "../lib/readability.js";

test("counts syllables for common words", () => {
  assert.equal(syllables("cat"), 1);
  assert.equal(syllables("water"), 2);
  assert.equal(syllables("documentation"), 5);
});

test("splits sentences on terminal punctuation", () => {
  assert.equal(sentences("One here. Two there! Three? ").length, 3);
});

test("short plain text scores easier than dense text", () => {
  const easy = analyse("The cat sat on the mat. It was warm. We went home.");
  const hard = analyse("Organisational interoperability necessitates comprehensive documentation methodologies, particularly regarding infrastructural considerations.");
  assert.ok(easy.fleschEase > hard.fleschEase);
  assert.ok(hard.fleschKincaidGrade > 12);
  assert.equal(easy.sentences, 3);
});

test("flags long sentences", () => {
  const long = Array(30).fill("word").join(" ") + ".";
  assert.equal(analyse(long).sentenceDetails[0].long, true);
});
