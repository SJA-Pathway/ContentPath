// Reads kb/articles/*.md and writes kb/dist/kb.json: parsed articles plus the
// search index, used by the live site's Markdown preview.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { toArticle, buildIndex } from "../lib/kb.js";

const here = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(join(here, "articles")).filter((f) => f.endsWith(".md")).sort();
const articles = files.map((f) => toArticle(f.replace(/\.md$/, ""), readFileSync(join(here, "articles", f), "utf8")));
mkdirSync(join(here, "dist"), { recursive: true });
writeFileSync(join(here, "dist/kb.json"), JSON.stringify({ articles, index: buildIndex(articles) }) + "\n");
console.log(`kb: ${articles.length} articles`);
