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
