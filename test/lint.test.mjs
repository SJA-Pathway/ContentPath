import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { lint, summarise } from "../lib/lint.js";

const rules = JSON.parse(readFileSync(new URL("../style/rules.json", import.meta.url)));

test("finds wordy, plain-language, weasel and link problems", () => {
  const hits = lint("Simply utilize the CLI prior to launch. Click here for more.", rules);
  const cats = summarise(hits);
  assert.equal(cats.weasel, 1);
  assert.equal(cats.plain, 1);
  assert.equal(cats.wordy, 1);
  assert.equal(cats.links, 1);
  assert.equal(hits.find((h) => h.category === "plain").suggestion, "use");
});

test("hints at passive voice and keeps offsets accurate", () => {
  const text = "The report was written by the team.";
  const [h] = lint(text, rules);
  assert.equal(h.category, "passive");
  assert.equal(text.slice(h.index, h.index + h.length), "was written");
});

test("whole words only", () => {
  assert.equal(lint("Justice adjusted the plan.", rules).length, 0);
});
