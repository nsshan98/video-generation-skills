#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const enums = JSON.parse(fs.readFileSync(path.join(root, "template/src/enums.json"), "utf8"));
const modeFiles = fs.readdirSync(path.join(root, "references/modes")).map((f) => path.join(root, "references/modes", f));
const verifyOnly = process.argv.includes("--verify");

let dirty = false;
for (const mf of modeFiles) {
  const orig = fs.readFileSync(mf, "utf8");
  const updated = orig.replace(/<!--\s*ENUM:([a-zA-Z0-9_]+)\s*-->[\s\S]*?<!--\s*\/ENUM\s*-->/g, (full, key) => {
    const vals = enums[key];
    if (!vals) return full;
    return `<!-- ENUM:${key} -->\n${vals.map((v) => `\`${v}\``).join(", ")}\n<!-- /ENUM -->`;
  });
  if (updated !== orig) {
    if (verifyOnly) {
      console.error(`❌ Enum section out of date in ${path.relative(root, mf)}. Run: node scripts/gen-docs-enums.mjs`);
      dirty = true;
    } else {
      fs.writeFileSync(mf, updated);
    }
  }
}

if (verifyOnly && dirty) process.exit(1);
console.log(verifyOnly ? "✅ All mode doc ENUM sections are up to date." : "✅ Updated mode doc ENUM sections from enums.json.");
