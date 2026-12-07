// ContentPath live demo: doc templates, readability, style linter and a
// Markdown preview over the sample help centre. All logic is the repo's lib/.
import { placeholders, fill, labelFor, body } from "/lib/template.js";
import { buildOutline, outlineToMarkdown, SAMPLE_BRIEF } from "/lib/outline.js";
import { analyse } from "/lib/readability.js";
import { lint, summarise } from "/lib/lint.js";
import { render } from "/lib/markdown.js";
import { search } from "/lib/kb.js";
import { initBoard, initTabs, toast, esc } from "./board.js";

const REPO = "https://github.com/SJA-Pathway/ContentPath";
const $ = (sel) => document.querySelector(sel);
const debounce = (fn, ms = 160) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

const SAMPLES = {
  "read-in": `Juniper Notes keeps meeting notes, decisions and follow-ups in one place. You can search everything your team has agreed.

To get started, open a meeting from your calendar and press N. Each note has three parts: notes, decisions and follow-ups.

Where organisational stakeholders necessitate comprehensive visibility into historical decision-making across interdependent workstreams, administrators can configure retention policies that preserve every revision indefinitely.

Need a copy of your data? Admins can export the whole workspace. The archive arrives by email, and large workspaces can take up to an hour.

Stuck? Ask in the help centre or email the support team. We reply within one working day.`,
  "lint-in": `To sync your notes, simply utilize the Juniper CLI prior to your first meeting.

The export was started by an admin and the archive was sent overnight. Due to the fact that large workspaces take longer, it is basically very important to plan ahead.

If an import fails, add the file to the blacklist and click here for the troubleshooting steps.`,
};

// --------------------------------------------------------------- Templates
let registry = [];
const sources = {};
const values = {};
const BLOG_EXTRA = { key_points: SAMPLE_BRIEF.points.join("\n"), goal: SAMPLE_BRIEF.goal };

async function loadTemplates() {
  registry = (await (await fetch("/templates/index.json")).json()).templates;
  await Promise.all(registry.map(async (t) => { sources[t.id] = body(await (await fetch(`/templates/${t.file}`)).text()); }));
  $("#tpl").innerHTML = registry.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("");
  selectTemplate(registry[0].id);
}

function selectTemplate(id) {
  const t = registry.find((x) => x.id === id);
  values[id] ||= { ...t.defaults, ...(id === "blog-post" ? BLOG_EXTRA : {}) };
  $("#tpl-desc").textContent = t.description;
  const names = placeholders(sources[id]).filter((n) => n !== "outline");
  if (id === "blog-post") names.push("key_points", "goal");
  $("#tpl-fields").innerHTML = names.map((n) => {
    const v = esc(values[id][n] ?? "");
    const long = n === "key_points" || String(values[id][n] ?? "").length > 70;
    const label = n === "key_points" ? "Key points (one per line)" : n === "goal" ? "Call to action" : labelFor(n);
    return `<label>${esc(label)}${long ? `<textarea data-k="${n}" rows="${n === "key_points" ? 5 : 3}">${v}</textarea>` : `<input data-k="${n}" value="${v}">`}</label>`;
  }).join("");
  renderTemplate();
}

function renderTemplate() {
  const id = $("#tpl").value, v = values[id];
  let extra = {};
  if (id === "blog-post") {
    try { extra.outline = outlineToMarkdown(buildOutline({ topic: v.title, audience: v.audience, points: v.key_points, goal: v.goal })); }
    catch (e) { extra.outline = "Add a title to build the outline."; }
  }
  $("#tpl-out").textContent = fill(sources[id], { ...v, ...extra });
}

$("#tpl").addEventListener("change", (e) => selectTemplate(e.target.value));
$("#tpl-fields").addEventListener("input", (e) => {
  const k = e.target.dataset.k; if (!k) return;
  values[$("#tpl").value][k] = e.target.value;
  renderTemplate();
});
$("#tpl-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#tpl-out").textContent); toast("Markdown copied"); }
  catch (e) { toast("Copy is blocked here. Select the text and copy it instead."); }
});

// ------------------------------------------------------------- Readability
function renderRead() {
  const text = $("#read-in").value;
  if (!text.trim()) { $("#read-out").innerHTML = `<p class="empty">Paste a draft to see how easy it is to read.</p>`; return; }
  const r = analyse(text);
  const meters = [["Reading ease", r.fleschEase], ["Grade level", r.fleschKincaidGrade], ["Words", r.words], ["Sentences", r.sentences], ["Avg sentence", `${r.avgSentenceLength}w`], ["Read time", `${r.readingMinutes} min`]];
  const flagged = r.sentenceDetails.filter((s) => s.long || s.hard).length;
  $("#read-out").innerHTML =
    `<div class="score"><b>${r.fleschEase}</b><span>${esc(r.label)} · Flesch reading ease</span></div>` +
    `<div class="gauge" role="img" aria-label="Reading ease ${r.fleschEase} out of 100"><i style="left:${r.fleschEase}%"></i></div><div class="gauge-labels"><span>Hard</span><span>Plain English</span><span>Easy</span></div>` +
    `<div class="meters">${meters.map(([k, v], i) => `<div class="meter" style="animation-delay:${i * 40}ms"><small>${k}</small><b>${v}</b></div>`).join("")}</div>` +
    `<div class="group"><h4>Sentences to look at (${flagged})</h4><p class="legend"><span class="l-long">25+ words</span><span class="l-hard">Above grade 12</span></p>` +
    `<p class="sent-view">${r.sentenceDetails.map((s) => `<span class="${s.hard ? "hard" : s.long ? "long" : ""}" title="${s.words} words, grade ${s.grade}">${esc(s.text)}</span>`).join(" ")}</p></div>`;
}
$("#read-in").addEventListener("input", debounce(renderRead));

// ------------------------------------------------------------------- Lint
let rules = null;
const CAT = { wordy: "Wordy", plain: "Plain language", weasel: "Filler", inclusive: "Inclusive", links: "Link text", passive: "Passive voice" };
function renderLint() {
  const text = $("#lint-in").value;
  if (!rules) return;
  if (!text.trim()) { $("#lint-out").innerHTML = `<p class="empty">Paste a draft to check it against the style guide.</p>`; return; }
  const hits = lint(text, rules);
  if (!hits.length) {
    $("#lint-out").innerHTML = `<div class="all-clear"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/></svg><p>No style issues found. Try the Readability tab next to check sentence length.</p></div>`;
    return;
  }
  let html = "", at = 0;
  for (const h of hits) {
    html += esc(text.slice(at, h.index)) + `<mark class="${h.category}" title="${esc(h.message)}">${esc(text.slice(h.index, h.index + h.length))}</mark>`;
    at = h.index + h.length;
  }
  html += esc(text.slice(at));
  const counts = summarise(hits);
  $("#lint-out").innerHTML =
    `<div class="score"><b>${hits.length}</b><span>suggestion${hits.length === 1 ? "" : "s"} · ${Object.entries(counts).map(([k, n]) => `${n} ${CAT[k].toLowerCase()}`).join(", ")}</span></div>` +
    `<div class="lint-view">${html}</div>` +
    `<ul class="hits">${hits.map((h, i) => `<li style="animation-delay:${Math.min(i, 12) * 30}ms"><span class="badge cat">${CAT[h.category]}</span><b>“${esc(h.match)}”${h.suggestion !== null ? ` → ${h.suggestion ? esc(h.suggestion) : "cut it"}` : ""}</b><p>${esc(h.message)}</p></li>`).join("")}</ul>`;
}
$("#lint-in").addEventListener("input", debounce(renderLint));

// --------------------------------------------------------------- Markdown
let kb = null;
function renderMd() {
  const md = $("#md-in").value;
  if (!md.trim()) {
    $("#md-out").innerHTML = `<div class="md-empty"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg><p>Write some Markdown, or pick a help article on the left to preview it.</p></div>`;
    return;
  }
  const { html, toc } = render(md);
  const words = (md.match(/[A-Za-z0-9'’-]+/g) || []).length;
  $("#md-out").innerHTML =
    `<div class="kb-meta"><span class="badge">${words} words</span><span class="badge">${Math.max(1, Math.round(words / 230))} min read</span><span class="badge">${toc.length} headings</span></div>` +
    (toc.length > 1 ? `<ul class="toc" aria-label="On this page">${toc.map((t) => `<li class="lv${t.level}"><a href="#md-${t.id}" data-target="${t.id}">${esc(t.text)}</a></li>`).join("")}</ul>` : "") +
    `<div class="prose">${html.replace(/ id="/g, ' id="md-')}</div>`;
}
$("#md-in").addEventListener("input", debounce(renderMd, 120));
$("#md-out").addEventListener("click", (e) => {
  const a = e.target.closest("a[data-target]"); if (!a) return;
  e.preventDefault();
  const el = document.getElementById(`md-${a.dataset.target}`);
  el?.closest(".prose").scrollTo({ top: el.offsetTop - el.closest(".prose").offsetTop, behavior: "smooth" });
});

function loadArticle(slug) {
  const a = kb.articles.find((x) => x.slug === slug);
  $("#md-in").value = a.body.trim();
  document.querySelectorAll("#kb-results button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.slug === slug)));
  renderMd();
}
function renderResults() {
  const q = $("#kb-q").value;
  const list = q.trim() ? search(kb.index, q).map((r) => kb.articles.find((a) => a.slug === r.slug)) : kb.articles;
  $("#kb-results").innerHTML = list.length
    ? list.map((a) => `<li><button type="button" data-slug="${a.slug}" aria-pressed="false">${esc(a.title)} <small>v${esc(a.version)}</small></button></li>`).join("")
    : `<li class="empty">No articles match “${esc(q)}”. Try “calendar” or “export”.</li>`;
}
$("#kb-q").addEventListener("input", debounce(renderResults, 100));
$("#kb-results").addEventListener("click", (e) => { const b = e.target.closest("button[data-slug]"); if (b) loadArticle(b.dataset.slug); });

// -------------------------------------------------------------------- Init
document.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", () => {
  const id = b.dataset.reset; $(`#${id}`).value = SAMPLES[id];
  id === "read-in" ? renderRead() : renderLint();
}));
$("#read-in").value = SAMPLES["read-in"];
$("#lint-in").value = SAMPLES["lint-in"];
initTabs(() => {});
renderRead();

const fail = (sel, what, path) => { $(sel).innerHTML = `<p class="empty">The ${what} didn't load. Refresh the page, or read <a href="${REPO}/tree/main/${path}">${path}</a> on GitHub.</p>`; };
const templatesLoaded = loadTemplates().catch(() => fail("#tpl-fields", "templates", "templates"));
fetch("/data/rules.json").then((r) => r.json()).then((r) => { rules = r; renderLint(); }).catch(() => fail("#lint-out", "style rules", "style/rules.json"));
fetch("/data/kb.json").then((r) => r.json()).then((d) => { kb = d; renderResults(); loadArticle(kb.articles.find((a) => a.slug === "getting-started")?.slug ?? kb.articles[0].slug); })
  .catch(() => fail("#md-out", "help centre", "kb/articles"));

templatesLoaded.finally(() => initBoard({
  repo: REPO,
  site: "https://contentpath.sjapathway.com",
  trackLabel: { content: "Writing & content", web: "Web development", ai: "AI feature", design: "Design" },
  stats: (b, open) => [
    ["Open tasks", open.length],
    ["Good first issues", open.filter((t) => t.level === "good-first-issue").length],
    ["AI tasks", open.filter((t) => t.track === "ai").length],
    ["Templates", registry.length],
  ],
}));
