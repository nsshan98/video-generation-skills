#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const extractCases = (rel) => {
  const txt = read(rel);
  return [...new Set([...txt.matchAll(/case\s+"([^"]+)"\s*:/g)].map((m) => m[1]))].sort();
};

function extractPropFields(rel) {
  const txt = read(rel);
  const map = {};
  const parts = txt.split(/case\s+"([^"]+)"\s*:/);
  for (let i = 1; i < parts.length; i += 2) {
    const name = parts[i];
    const body = parts[i + 1].split(/\bcase\s+"|\bdefault\s*:/)[0];
    const fields = [...new Set([...body.matchAll(/\bprop\.([a-zA-Z0-9_]+)/g)].map((m) => m[1]))].filter((f) => f !== "type");
    map[name] = [...new Set([...(map[name] || []), ...fields])].sort();
  }
  return map;
}

const propFields = {
  ...extractPropFields("template/src/components/scenes/ScenePropRenderer.tsx"),
  ...extractPropFields("template/src/components/scenes/ActionPropsRenderer.tsx"),
};

const propTypes = Object.keys(propFields).sort();
const timelineTxt = read("template/src/timelineTypes.ts");
const mgMatch = timelineTxt.match(/mgType:\s*([\s\S]*?);/);
const mgTypes = mgMatch
  ? [...new Set([...mgMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]))].sort()
  : [];
const overlayKeys = ["cyberHud", "cinematicOverlay", "progressBar", "subtitlePill", "kineticText", "countUp", "tornPaperCard", "particleBurst", "interactiveCursor", "bentoShowcase", "appScreen"];

const knownPath = path.join(root, "template/src/knownTypes.json");
const fieldsPath = path.join(root, "template/src/propFields.json");
const data = { propTypes, mgTypes, overlayKeys };

if (process.argv.includes("--verify")) {
  const existing = fs.existsSync(knownPath) ? JSON.parse(fs.readFileSync(knownPath, "utf8")) : null;
  if (JSON.stringify(existing) !== JSON.stringify(data)) {
    console.error("❌ template/src/knownTypes.json is out of date. Run: node scripts/gen-known-types.mjs");
    process.exit(1);
  }
  console.log("✅ knownTypes.json is up to date.");
} else {
  fs.writeFileSync(knownPath, JSON.stringify(data, null, 2));
  fs.writeFileSync(fieldsPath, JSON.stringify(propFields, null, 2));
  console.log(`Generated knownTypes.json (${propTypes.length} propTypes) & propFields.json`);
}
