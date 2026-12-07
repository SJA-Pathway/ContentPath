import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { parseFrontMatter, toArticle, buildIndex, search } from "../lib/kb.js";

const dir = new URL("../kb/articles/", import.meta.url);
const articles = readdirSync(dir).map((f) => toArticle(f.replace(/\.md$/, ""), readFileSync(new URL(f, dir), "utf8")));

test("parses front matter", () => {
  const { data, body } = parseFrontMatter("---\ntitle: Hello\nversion: 2\n---\n# Body");
  assert.deepEqual(data, { title: "Hello", version: "2" });
  assert.equal(body, "# Body");
});

test("every sample article has a title, version and tags", () => {
  for (const a of articles) {
    assert.ok(a.title && a.version && a.tags.length, a.slug);
  }
});

test("search ranks title matches first and requires every term", () => {
  const index = buildIndex(articles);
  assert.equal(search(index, "calendar")[0].slug, "calendar-sync");
  assert.equal(search(index, "export zip")[0].slug, "export-data");
  assert.deepEqual(search(index, "calendar zebra"), []);
});
