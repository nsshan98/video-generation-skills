#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const targets = process.argv.slice(2);
if (targets.length === 0) {
  targets.push(path.join(root, "core"), path.join(root, "templates"));
}

const RULES = [
  { name: "Date.now()", regex: /\bDate\.now\s*\(/ },
  { name: "setTimeout/setInterval", regex: /\b(?:setTimeout|setInterval)\s*\(/ },
  { name: "CSS @keyframes", regex: /@keyframes\b/ },
  { name: "Unseeded Math.random()", regex: /\bMath\.random\s*\(/ },
];
const TEMPLATE_ONLY_RULES = [
  { name: "Hardcoded hex colour literal", regex: /#[0-9a-fA-F]{3,8}\b/ },
];

function walk(p, out = []) {
  if (!fs.existsSync(p)) return out;
  const st = fs.statSync(p);
  if (st.isFile()) { out.push(p); return out; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    walk(path.join(p, e.name), out);
  }
  return out;
}

const violations = [];
for (const t of targets) {
  for (const f of walk(t)) {
    if (!/\.(js|html)$/.test(f)) continue;
    const lines = fs.readFileSync(f, "utf8").split("\n");
    for (let i = 0; i < lines.length; i++) {
      for (const r of RULES) {
        if (r.regex.test(lines[i])) {
          violations.push(`${path.relative(root, f)}:${i + 1} — ${r.name}`);
        }
      }
      if (f.endsWith(".html")) {
        for (const r of TEMPLATE_ONLY_RULES) {
          if (r.regex.test(lines[i])) {
            violations.push(`${path.relative(root, f)}:${i + 1} — ${r.name}`);
          }
        }
      }
    }
  }
}

if (violations.length > 0) {
  console.log(`❌ lint-engine found ${violations.length} violation(s):`);
  for (const v of violations.slice(0, 20)) console.log("  -", v);
  process.exit(1);
}
console.log("✅ lint-engine passed (0 violations).");
