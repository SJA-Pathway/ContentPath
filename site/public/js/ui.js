// Page chrome: theme toggle, scroll reveals, nav state, the manuscript hero, challenge counter and copy buttons.
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js");

  // Theme: system by default, toggle saves a choice.
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const themeBtn = document.getElementById("theme");
  const label = () => themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
  label();
  themeBtn.addEventListener("click", () => {
    root.dataset.theme = isDark() ? "light" : "dark";
    try { localStorage.setItem("sja-theme", root.dataset.theme); } catch (e) { /* storage blocked: still works this visit */ }
    label();
  });

  // Nav gets a surface once you scroll.
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 12);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll, with a small stagger for siblings.
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter((c) => c.classList.contains("reveal"));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 6) * 70}ms`;
      e.target.classList.add("in"); io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Challenge counter counts up to 50 when it comes into view.
  const count = document.getElementById("count");
  if (count) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    if (reduce) { count.textContent = "50"; return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1600); count.textContent = Math.round(50 * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }, { threshold: .5 }).observe(count);

  // Copy buttons.
  document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(document.querySelector(b.dataset.copy).innerText); b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); } catch (e) { /* clipboard blocked: text stays selectable */ }
  }));

  // Hero: a manuscript that types itself, then an editor marks it up in gold.
  const ms = document.getElementById("ms");
  if (!ms) return;
  const note = document.getElementById("ms-note");
  // Each line: [class, text]. Inside text, [old|new] becomes an editor's fix.
  const DOCS = [
    { note: "Grade 6 · plain English", lines: [
      ["h1", "# Juniper Notes"],
      ["l", "Meeting notes, decisions and follow-ups in one searchable place."],
      ["h2", "## Quick start"],
      ["l", "- npm install juniper-notes"],
      ["l", "To sync, [simply |]run the CLI and [utilize|use] your team key."],
    ] },
    { note: "Passive voice fixed", lines: [
      ["h1", "# ADR 012: Drafts as Markdown"],
      ["l", "Status: Accepted"],
      ["h2", "## Decision"],
      ["l", "[It was decided by the team|The team decided] to store drafts as Markdown."],
      ["l", "HTML is rendered on read."],
    ] },
    { note: "Filler words cut", lines: [
      ["h1", "# Runbook: queue backlog"],
      ["h2", "## Fix"],
      ["l", "1. Open the export queue dashboard."],
      ["l", "2. [Basically just |]restart the oldest stuck worker."],
      ["l", "3. Escalate [prior to|before] the 30 minute mark."],
    ] },
  ];
  const escH = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // Visible characters of a line (the old text shows while typing).
  const plain = (t) => t.replace(/\[([^|\]]*)\|[^\]]*\]/g, "$1");
  const html = (cls, t, upto) => {
    let out = "", n = 0;
    const md = (s) => escH(s).replace(/^(#+|-|\d+\.)(\s)/, '<span class="md">$1</span>$2');
    const parts = t.split(/(\[[^\]]*\])/);
    for (const p of parts) {
      const m = p.match(/^\[([^|\]]*)\|([^\]]*)\]$/);
      const text = m ? m[1] : p;
      const take = Math.max(0, Math.min(text.length, upto - n));
      n += text.length;
      if (!take) continue;
      const shown = text.slice(0, take);
      out += m ? `<span class="fix" data-ins="${escH(m[2])}">${escH(shown)}</span>` : (out ? escH(shown) : md(shown));
    }
    return out;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const paint = (doc, line, ch, caret) => {
    ms.innerHTML = doc.lines.map(([cls, t], i) => {
      if (i > line) return "";
      const full = plain(t).length;
      const inner = html(cls, t, i < line ? full : ch);
      return `<div class="l ${cls}">${inner}${caret && i === line ? '<span class="caret"></span>' : ""}</div>`;
    }).join("");
  };
  const mark = (doc) => {
    paint(doc, doc.lines.length - 1, 1e9, false);
    if (note) { note.textContent = doc.note; }
  };
  if (reduce) { mark(DOCS[0]); ms.querySelectorAll(".fix").forEach((f) => f.classList.add("on")); note?.classList.add("on"); return; }
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(ms);
  (async () => {
    for (let d = 0; ; d = (d + 1) % DOCS.length) {
      const doc = DOCS[d];
      note?.classList.remove("on");
      for (let i = 0; i < doc.lines.length; i++) {
        const len = plain(doc.lines[i][1]).length;
        for (let c = 0; c <= len; c++) {
          while (!visible) await sleep(300);
          paint(doc, i, c, true);
          await sleep(doc.lines[i][0] === "h1" ? 55 : 26 + Math.random() * 30);
        }
        await sleep(240);
      }
      mark(doc);
      await sleep(500);
      for (const f of ms.querySelectorAll(".fix")) { f.classList.add("on"); await sleep(650); }
      note?.classList.add("on");
      await sleep(3600);
      ms.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
      await sleep(420);
      ms.innerHTML = "";
      ms.getAnimations().forEach((a) => a.cancel());
    }
  })();
})();
