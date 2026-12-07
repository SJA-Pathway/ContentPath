// Fills {{placeholder}} templates. Placeholders are snake_case names; values
// are inserted as-is (templates produce Markdown, not HTML).

const PLACEHOLDER = /\{\{\s*([a-z][a-z0-9_]*)\s*\}\}/g;

/** Unique placeholder names in the order they first appear. */
export function placeholders(src) {
  return [...new Set([...src.matchAll(PLACEHOLDER)].map((m) => m[1]))];
}

/** "project_name" -> "Project name" */
export function labelFor(name) {
  const s = name.replace(/_/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Replace every placeholder that has a value. Placeholders without one are left in place. */
export function fill(src, values = {}) {
  return src.replace(PLACEHOLDER, (whole, name) => {
    const v = values[name];
    return v === undefined || v === null || String(v).trim() === "" ? whole : String(v).trim();
  });
}

/** Strip the leading HTML comment that documents a template, if present. */
export function body(src) {
  return src.replace(/^<!--[\s\S]*?-->\s*/, "");
}
