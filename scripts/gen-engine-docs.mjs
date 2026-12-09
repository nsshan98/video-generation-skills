#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const schemasDir = path.join(root, "html-engine/schemas");
const outPath = path.join(root, "references/modes/html-engine.md");

const sections = ["# Mode 6: HTML Scene Engine (Recommended)\n"];
for (const f of fs.readdirSync(schemasDir).sort()) {
  if (!f.endsWith(".schema.json")) continue;
  const s = JSON.parse(fs.readFileSync(path.join(schemasDir, f), "utf8"));
  sections.push(`## Template: \`${s.title}\`\n`);
  sections.push("| Field | Type | Default | Required |\n| :--- | :--- | :--- | :--- |");
  const req = new Set(s.required || []);
  for (const [k, v] of Object.entries(s.properties || {})) {
    const def = v.default !== undefined ? `\`${JSON.stringify(v.default)}\`` : "-";
    const typ = v.enum ? `enum(${v.enum.join(", ")})` : (v.type || "any");
    sections.push(`| \`${k}\` | \`${typ}\` | ${def} | ${req.has(k) ? "yes" : "no"} |`);
  }
  sections.push("");
}

const content = sections.join("\n");
if (process.argv.includes("--verify")) {
  const existing = fs.existsSync(outPath) ? fs.readFileSync(outPath, "utf8") : "";
  if (existing !== content) {
    console.error("❌ references/modes/html-engine.md is out of date. Run: node scripts/gen-engine-docs.mjs");
    process.exit(1);
  }
  console.log("✅ html-engine.md is up to date.");
} else {
  fs.writeFileSync(outPath, content);
  console.log(`✅ Generated ${outPath}`);
}
