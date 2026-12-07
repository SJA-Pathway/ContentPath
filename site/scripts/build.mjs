// Builds the knowledge base index, then copies the static site plus the repo's
// shared code and data into dist/, so the live site runs the repo's own files.
import { cpSync, mkdirSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(site, "..");
const dist = join(site, "dist");

execSync("node kb/build.mjs", { cwd: repo, stdio: "inherit" });
rmSync(dist, { recursive: true, force: true });
cpSync(join(site, "public"), dist, { recursive: true });
cpSync(join(repo, "lib"), join(dist, "lib"), { recursive: true });
cpSync(join(repo, "templates"), join(dist, "templates"), { recursive: true });
mkdirSync(join(dist, "data"), { recursive: true });
cpSync(join(repo, "style/rules.json"), join(dist, "data/rules.json"));
cpSync(join(repo, "kb/dist/kb.json"), join(dist, "data/kb.json"));
cpSync(join(repo, "tasks.json"), join(dist, "data/tasks.json"));
console.log("Built site/dist");
