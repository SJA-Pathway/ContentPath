import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { placeholders, fill, labelFor, body } from "../lib/template.js";

const index = JSON.parse(readFileSync(new URL("../templates/index.json", import.meta.url)));

test("finds placeholders in order without duplicates", () => {
  assert.deepEqual(placeholders("{{a}} {{ b }} {{a}}"), ["a", "b"]);
});

test("fills values and leaves missing ones in place", () => {
  assert.equal(fill("Hi {{name}}, see {{link}}", { name: "Ada" }), "Hi Ada, see {{link}}");
  assert.equal(labelFor("project_name"), "Project name");
});

test("every template's defaults fill every placeholder except generated ones", () => {
  for (const t of index.templates) {
    const src = body(readFileSync(new URL(`../templates/${t.file}`, import.meta.url), "utf8"));
    const left = placeholders(fill(src, t.defaults)).filter((p) => p !== "outline");
    assert.deepEqual(left, [], `${t.file} has unfilled placeholders`);
  }
});
