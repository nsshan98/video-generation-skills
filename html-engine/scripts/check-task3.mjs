#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { computeBuildDistance, NOVELTY_THRESHOLD } from "./design-distance.mjs";

const N = 12;
const dirs = [];
const root = path.resolve(import.meta.dirname, "../..");
const histFile = path.join(root, "generated/.history.json");
if (fs.existsSync(histFile)) fs.writeFileSync(histFile, "[]");

for (let i = 0; i < N; i++) {
  const dir = `/tmp/t3-b${i}`;
  execSync(`node html-engine/scripts/build.mjs html-engine/examples/explainer.json --out=${dir}`, { stdio: "pipe" });
  dirs.push(dir);
}

const designs = dirs.map((d) => JSON.parse(fs.readFileSync(path.join(d, "variation.json"), "utf8")).design);

let minOffDiag = 1;
console.log(`12x12 Design Distance Matrix (threshold=${NOVELTY_THRESHOLD}):`);
for (let i = 0; i < N; i++) {
  const row = [];
  for (let j = 0; j < N; j++) {
    if (i === j) { row.push("0.00"); continue; }
    const d = computeBuildDistance(dirs[i], dirs[j]).combined;
    if (d < minOffDiag) minOffDiag = d;
    row.push(d.toFixed(2));
  }
  console.log(`  B${String(i).padStart(2, "0")}: ${row.join(" ")}`);
}

const maxCount = (fn) => {
  const counts = {};
  for (const d of designs) {
    const k = fn(d);
    counts[k] = (counts[k] || 0) + 1;
  }
  return Math.max(...Object.values(counts));
};

const maxChart = maxCount((d) => d.blocks.dataReveal.family);
const maxCap = maxCount((d) => d.composition.caption.form);
const maxFont = maxCount((d) => d.typography.displayFont);

console.log(`\nmin off-diagonal distance = ${minOffDiag.toFixed(4)} (threshold = ${NOVELTY_THRESHOLD})`);
console.log(`Max shared discrete choice across 12 builds: dataReveal=${maxChart}/12, captionForm=${maxCap}/12, displayFont=${maxFont}/12`);

if (minOffDiag < NOVELTY_THRESHOLD) {
  console.error(`❌ Off-diagonal distance ${minOffDiag.toFixed(4)} < ${NOVELTY_THRESHOLD}`);
  process.exit(1);
}
if (maxChart >= 6 || maxCap >= 6 || maxFont >= 6) {
  console.error("❌ Too many builds share a single discrete choice (>= 6/12)!");
  process.exit(1);
}
console.log("✅ Task 3 novelty check passed!");
