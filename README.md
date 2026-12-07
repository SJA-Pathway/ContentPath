# ContentPath

### ▶️ Live: **[contentpath.sjapathway.com](https://contentpath.sjapathway.com)**

**Documentation templates, a blog outline generator, a knowledge base framework and a style guide toolkit, built in the open.**

ContentPath is an open-source project by [SJA Pathway](https://sjapathway.com) for the **Technical Writing / Content** track. Most teams write docs from a blank page, in a different shape every time, and nobody checks them before they ship. ContentPath gives writers a starting structure for every common document, tools that check a draft before review, and a help-centre framework to publish into. Contributors get real, reviewable writing and tooling work for their portfolio.

![The ContentPath site: a manuscript hero that types itself and gets marked up by an editor](docs/screenshot.jpg)

## What's in here

| Part | What it does today | Where |
|---|---|---|
| **Doc templates** | README, ADR, runbook, API reference, release notes and blog post templates with `{{placeholders}}` | `templates/`, `lib/template.js` |
| **Blog post generator** | Turns a topic, audience and key points into a structured outline an editor writes from. The baseline for AI-assisted drafting, with a human in the loop | `lib/outline.js` |
| **Knowledge base** | Help articles in Markdown with front matter (version, review date, tags) and a keyword search index | `kb/`, `lib/kb.js` |
| **Style guide toolkit** | A linter for wordy phrases, plain language, filler words, passive voice, inclusive language and link text, plus readability scoring | `style/rules.json`, `lib/lint.js`, `lib/readability.js` |
| **Markdown renderer** | A small, safe renderer with a table of contents, used for previews | `lib/markdown.js` |

### Try the tools live

The [live site](https://contentpath.sjapathway.com/#demo) runs four tools in your browser, using the repo's own `lib/` code. Nothing is uploaded.

- **Doc templates**: pick a template, edit the fields, and copy the finished Markdown. The blog post template builds its outline from your key points.
- **Readability**: Flesch reading ease, Flesch-Kincaid grade, sentence and word counts, reading time, and highlights on sentences that are too long or too dense.
- **Style linter**: every suggestion highlighted in your text, with the reason and a replacement where there is one.
- **Markdown preview**: search the sample help centre, load an article, edit it, and see the rendered page with its table of contents.

All sample content is about Juniper Notes, a fictional product. No real people or companies appear in it.

## Run it locally

Requires Node 20 or newer. The libraries have no dependencies.

```bash
git clone https://github.com/SJA-Pathway/ContentPath.git
cd ContentPath
npm run verify          # builds the KB index, runs the tests, checks tasks.json and issues.json

cd site
npm install             # only Wrangler, for the local server and deploys
npm run dev             # builds site/dist and serves it at http://localhost:8787
```

Other scripts from the repo root:

```bash
npm test                # node --test test/
npm run build:kb        # kb/articles/*.md -> kb/dist/kb.json (articles + search index)
npm run issues          # regenerate issues.json from tasks.json
```

Use the libraries in your own scripts:

```js
import { readFileSync } from "node:fs";
import { fill, body } from "./lib/template.js";
import { analyse } from "./lib/readability.js";
import { lint } from "./lib/lint.js";

const rules = JSON.parse(readFileSync("style/rules.json", "utf8"));
const readme = fill(body(readFileSync("templates/readme.md", "utf8")), { project_name: "Juniper Notes" });

analyse(draft).fleschEase;           // 0-100, higher is easier
lint(draft, rules).map((h) => h.message);
```

### Environment variables

Nothing needs a secret today. AI tasks on the board read these names from your own `.env` (see `.env.example`; never commit values): `AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`.

## Project layout

| Path | What it is |
|---|---|
| `templates/*.md`, `templates/index.json` | The templates and their names, descriptions and sample values |
| `lib/template.js` | Finds and fills `{{placeholders}}` |
| `lib/outline.js` | Blog outline generator and a fictional sample brief |
| `lib/readability.js` | Syllables, sentence splitting, Flesch scores, long and hard sentences |
| `lib/lint.js`, `style/rules.json` | The style linter and its rules |
| `lib/markdown.js` | Safe Markdown renderer with a table of contents |
| `lib/kb.js`, `kb/articles/`, `kb/build.mjs` | Knowledge base front matter, search index and sample articles |
| `test/` | `node --test` suites |
| `scripts/verify.mjs` | Local verification. There is no hosted CI: run this before every PR |
| `scripts/make-issues.mjs` | Builds `issues.json` from `tasks.json` |
| `tasks.json`, `issues.json` | The task board (100 tasks) and the matching GitHub issues |
| `site/` | The live site: static assets on Cloudflare Workers |

## How the site and task board work

`site/scripts/build.mjs` builds the knowledge base index, then copies `site/public`, the repo's `lib/` and `templates/`, the style rules, the KB data and `tasks.json` into `site/dist`. The demo imports the libraries directly, so the site always runs the same code as the tests.

The task board on the site is rendered from [`tasks.json`](tasks.json): 100 tasks across templates, the blog generator, the knowledge base, the style toolkit and the site, filterable by track (Writing & content, Web, AI, Design), feature, level and status. **Claim on GitHub** opens a pre-filled issue titled with the task id. Mark the task `"status": "done"` in the same PR that ships it and its feature's progress bar fills.

Deploy (maintainers): `cd site && npm run deploy` publishes the `contentpath` Worker at contentpath.sjapathway.com.

## Design notes

The site shares a family look with the other SJA Pathway open-source projects: warm paper neutrals, the SJA Pathway gold as the single accent, Fraunces headings, Instrument Sans body text and JetBrains Mono for code. The hero is a manuscript on ruled paper that types itself line by line (a README, an ADR, a runbook), then an editor strikes through the weak words in gold, writes the fix above them and leaves a margin note.

- Light and dark mode follow your system setting, with a toggle in the navbar. Dark mode is its own palette, not an inversion.
- Motion: typing, editor marks, scroll reveals, card lifts, an animated readability gauge, a count-up challenge counter and skeleton loading states. All of it respects `prefers-reduced-motion`.
- Phone first: checked at 390px wide with no horizontal scroll and tap targets of at least 44px. Tabs support arrow keys, and every control has a visible focus ring.

## Who can contribute

Contributing is **completely free and open to everyone**. This track is aimed at people with **2–3 years of technical writing or content experience**, because the work is real and largely self-directed. **If you have strong projects, 1 year works too.**

1. Pick an open task on the [task board](https://contentpath.sjapathway.com/#tasks). Good first issues are a gentle start.
2. Click **Claim on GitHub** so nobody duplicates your work.
3. Fork, branch as `feat/<task-id>-short-name`, and run `npm run verify` before opening a PR.
4. Mark the task done in `tasks.json` in the same PR.
5. Say hello on Discord.

Keep PRs to one logical change, explain *why* as well as *what*, and be kind in reviews. Everyone here is learning.

### Monthly challenge

Make **50 meaningful commits this month** and you'll get a **certificate of appreciation**, plus a feature on SJA Pathway's LinkedIn and website. Meaningful means real work: features, fixes, tests and docs.

> This is separate from the **internship certificate and reference letter**, which come with the paid [internship plans](https://sjapathway.com/#pricing).

## Community

| | |
|---|---|
| Discord (100+ members) | [discord.gg/N2hvaYvQDS](https://discord.gg/N2hvaYvQDS) |
| WhatsApp channel (1,000+ followers) | [Follow the channel](https://whatsapp.com/channel/0029Vb6wksoL7UVaeAyIRA1N) |
| GitHub | [github.com/SJA-Pathway/ContentPath](https://github.com/SJA-Pathway/ContentPath) |
| Other Paths | [Cairn (WebPath)](https://webpath.sjapathway.com) · [AIPath](https://aipath.sjapathway.com) · [Lifeloop (AppPath)](https://apppath.sjapathway.com) · [PlayPath](https://playpath.sjapathway.com) · [DesignPath](https://designpath.sjapathway.com) |
| Website | [sjapathway.com](https://sjapathway.com) |
| Contact | info@sjapathway.com |

## Deployment

The live site at [contentpath.sjapathway.com](https://contentpath.sjapathway.com) is served by one shared Cloudflare Worker that hosts every SJA Pathway Path site. Its source is in [`SJA-Pathway/AIPath` → `hub/`](https://github.com/SJA-Pathway/AIPath/tree/main/hub). `npm run deploy` in `site/` builds `site/dist` locally; maintainers then deploy from the hub (`cd hub && node build.mjs && npx wrangler deploy`), which picks up this repo's `site/` build.

## Licence

MIT. See [LICENSE](LICENSE).
