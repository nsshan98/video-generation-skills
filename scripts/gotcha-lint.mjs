#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "template/src");

const RULES = [
  { name: "Non-deterministic Date.now()", regex: /\bDate\.now\s*\(/ },
  { name: "Timer setTimeout/setInterval", regex: /\b(?:setTimeout|setInterval)\s*\(/ },
  { name: "Unseeded Math.random()", regex: /\bMath\.random\s*\(/ },
  { name: "CSS @keyframes", regex: /@keyframes\b/ },
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "demos" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(ts|tsx|css)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const violations = [];
for (const file of walk(srcDir)) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    for (const rule of RULES) {
      if (rule.regex.test(lines[i])) {
        violations.push(`${path.relative(root, file)}:${i + 1} — ${rule.name}`);
      }
    }
  }
}

if (violations.length > 0) {
  console.log(`⚠️ gotcha-lint found ${violations.length} violation(s):`);
  for (const v of violations.slice(0, 20)) console.log("  -", v);
  if (violations.length > 20) console.log(`  ... and ${violations.length - 20} more`);
  process.exit(1);
}
console.log("✅ gotcha-lint.mjs passed (0 violations).");
