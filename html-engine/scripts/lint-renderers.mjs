#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

export const SANDBOX_RULES = [
  { name: "network: fetch()", regex: /\bfetch\s*\(/ },
  { name: "network: XMLHttpRequest", regex: /\bXMLHttpRequest\b/ },
  { name: "network: WebSocket", regex: /\bWebSocket\b/ },
  { name: "eval()", regex: /\beval\s*\(/ },
  { name: "new Function()", regex: /\bnew\s+Function\s*\(/ },
  { name: "Date.now()", regex: /\bDate\.now\s*\(/ },
  { name: "unseeded Math.random()", regex: /\bMath\.random\s*\(/ },
  { name: "DOM: document.*", regex: /\bdocument\s*\./ },
  { name: "DOM: window.*", regex: /\bwindow\s*\./ },
  { name: "import/require network", regex: /https?:\/\// },
];

export function lintRendererSource(src, label = "renderer.js") {
  const errors = [];
  const lines = src.split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const rule of SANDBOX_RULES) {
      if (rule.regex.test(lines[i])) {
        errors.push(`${label}:${i + 1} — forbidden ${rule.name}`);
      }
    }
  }
  if (!/export\s+(?:function|const)\s+render\b/.test(src)) {
    errors.push(`${label} — missing 'export function render(ctx)'`);
  }
  return errors;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve(import.meta.dirname, "..");
  const args = process.argv.slice(2);
  const dirs = args.length
    ? args.map((a) => path.resolve(a))
    : [path.join(root, "renderers"), path.join(root, "generated-renderers")];

  const allErrors = [];
  let checked = 0;
  function walk(p) {
    if (!fs.existsSync(p)) return;
    const st = fs.statSync(p);
    if (st.isFile()) {
      if (p.endsWith(".js") && path.basename(p) !== "registry.js" && path.basename(p) !== "helpers.js") {
        checked++;
        const errs = lintRendererSource(fs.readFileSync(p, "utf8"), path.relative(root, p));
        allErrors.push(...errs);
      }
      return;
    }
    for (const e of fs.readdirSync(p, { withFileTypes: true })) walk(path.join(p, e.name));
  }
  dirs.forEach(walk);

  if (allErrors.length > 0) {
    console.error(`❌ lint-renderers failed (${allErrors.length} violation(s)):`);
    for (const e of allErrors) console.error("  -", e);
    process.exit(1);
  }
  console.log(`✅ lint-renderers passed (${checked} renderer files, 0 violations).`);
}
