import { test } from "node:test";
import assert from "node:assert/strict";
import { render } from "../lib/markdown.js";

test("renders headings with ids and a table of contents", () => {
  const { html, toc } = render("# Title\n\n## Set it up\n\nText");
  assert.match(html, /<h2 id="set-it-up">Set it up<\/h2>/);
  assert.deepEqual(toc.map((t) => t.id), ["title", "set-it-up"]);
});

test("escapes HTML and blocks javascript: links", () => {
  const { html } = render('<script>alert(1)</script> [x](javascript:alert(1))');
  assert.ok(!html.includes("<script>"));
  assert.match(html, /href="#"/);
});

test("lists, code and inline formatting", () => {
  const { html } = render("- **bold** and *em*\n- `code`\n\n```js\nconst a = 1 < 2;\n```");
  assert.match(html, /<ul><li><strong>bold<\/strong> and <em>em<\/em><\/li><li><code>code<\/code><\/li><\/ul>/);
  assert.match(html, /<pre><code data-lang="js">const a = 1 &lt; 2;<\/code><\/pre>/);
});
