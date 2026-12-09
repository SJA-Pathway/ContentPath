import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOutline, outlineToMarkdown, SAMPLE_BRIEF } from "../lib/outline.js";

test("one section per key point plus intro, summary and next steps", () => {
  const o = buildOutline({ topic: "writing runbooks", audience: "on-call engineers", points: ["keep steps short", "link dashboards"] });
  assert.equal(o.title, "Writing runbooks");
  assert.deepEqual(o.sections.map((s) => s.heading), ["Introduction", "Keep steps short", "Link dashboards", "Putting it together", "Next steps"]);
});

test("accepts points as newline text and renders Markdown", () => {
  const md = outlineToMarkdown(buildOutline({ ...SAMPLE_BRIEF, points: "one\n\ntwo" }));
  assert.match(md, /^## Introduction/);
  assert.equal((md.match(/^## /gm) || []).length, 5);
});

test("requires a topic", () => {
  assert.throws(() => buildOutline({ topic: "  " }));
});

test("uses a useful default outline when key points are empty", () => {
  const outline = buildOutline({ topic: "Writing release notes", points: [] });

  assert.deepEqual(outline.sections.map((section) => section.heading), [
    "Introduction",
    "The main idea",
    "Next steps",
  ]);
  assert.match(outline.sections[1].notes[0], /at least two key points/);
});

test("keeps very long topics in the title and introduction", () => {
  const topic = `A ${"very ".repeat(200)}long topic`;
  const outline = buildOutline({ topic });

  assert.equal(outline.title, topic.replace(/^./, (character) => character.toUpperCase()));
  assert.ok(outline.sections[0].notes[0].includes(topic.toLowerCase()));
});

test("merges duplicate key points into one section", () => {
  const outline = buildOutline({
    topic: "Release planning",
    points: ["Plan the release", "  plan   the release  ", "Publish notes"],
  });

  assert.deepEqual(outline.sections.map((section) => section.heading), [
    "Introduction",
    "Plan the release",
    "Publish notes",
    "Putting it together",
    "Next steps",
  ]);
});

test("preserves non-English topics and key points", () => {
  const outline = buildOutline({ topic: "日本語の文章", points: ["利用者の声"] });

  assert.equal(outline.title, "日本語の文章");
  assert.ok(outline.sections.some((section) => section.heading === "利用者の声"));
  assert.ok(outline.sections[0].notes[0].includes("日本語の文章"));
});
