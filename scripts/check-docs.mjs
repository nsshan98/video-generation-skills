#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const known = JSON.parse(fs.readFileSync(path.join(root, "template/src/knownTypes.json"), "utf8"));
const enums = JSON.parse(fs.readFileSync(path.join(root, "template/src/enums.json"), "utf8"));
const allTypes = [...(known.propTypes || []), ...(known.mgTypes || []), ...(known.overlayKeys || [])];

const modeFiles = fs.readdirSync(path.join(root, "references/modes")).map((f) => path.join(root, "references/modes", f));
const docCorpus = [
  fs.readFileSync(path.join(root, "references/catalog.md"), "utf8"),
  ...modeFiles.map((f) => fs.readFileSync(f, "utf8")),
].join("\n");

let failed = false;
for (const t of allTypes) {
  if (!docCorpus.includes(t)) {
    console.error(`❌ Missing type in modes/catalog docs: ${t}`);
    failed = true;
  }
}

const SECTION_ENUM_MAP = [
  { label: "Characters", key: "characterIds" },
  { label: "characterPose", key: "characterPoses" },
  { label: "characterPosition", key: "characterPositions" },
  { label: "lightingMood", key: "lightingMoods" },
  { label: "cameraMotion", key: "cameraMotions" },
  { label: "Background Themes", key: "backgroundThemes" },
  { label: "colorGrade", key: "colorGrades" },
  { label: "motion", key: "motions" },
  { label: "splitMode", key: "splitModes" },
];

for (const mf of modeFiles) {
  const txt = fs.readFileSync(mf, "utf8");
  const rel = path.relative(root, mf);

  // Compare enumerated sections against enums.json
  for (const { label, key } of SECTION_ENUM_MAP) {
    const markerRe = new RegExp(`<!--\\s*ENUM:${key}\\s*-->([\\s\\S]*?)<!--\\s*/ENUM\\s*-->`);
    const lineRe = new RegExp(`(?:#+\\s*${label}[^\\n]*\\n([^#\\n]+)|\\*\\*\`${label}\`[^\\n]*:\\*\\*\\s*([^\\n]+))`);
    const m = txt.match(markerRe) || txt.match(lineRe);
    if (!m) continue;
    const block = m[1] || m[2] || "";
    const docVals = [...new Set([...block.matchAll(/`([^`]+)`/g)].map((x) => x[1]))];
    const codeVals = enums[key] || [];
    const invented = docVals.filter((v) => !codeVals.includes(v));
    const missing = codeVals.filter((v) => !docVals.includes(v));
    if (invented.length > 0) {
      console.error(`❌ ${rel} [${key}] has invented values: ${invented.join(", ")}`);
      failed = true;
    }
    if (missing.length > 0) {
      console.error(`❌ ${rel} [${key}] is missing code values: ${missing.join(", ")}`);
      failed = true;
    }
  }

  // Validate Quick start JSON blocks through build-story-timeline.mjs
  const jsonBlocks = [...txt.matchAll(/```json\s*([\s\S]*?)```/g)];
  for (let i = 0; i < jsonBlocks.length; i++) {
    try {
      const obj = JSON.parse(jsonBlocks[i][1]);
      const tmp = `/tmp/doc_check_${path.basename(mf)}_${i}.json`;
      fs.writeFileSync(tmp, JSON.stringify({ scenes: [obj] }));
      execSync(`node "${path.join(root, "scripts/build-story-timeline.mjs")}" --input="${tmp}" --out="/tmp/doc_check_out_${i}.json"`, { cwd: root, stdio: "pipe" });
    } catch (e) {
      console.error(`❌ Quick-start JSON #${i + 1} in ${rel} failed builder validation: ${e.stderr?.toString().trim() || e.message}`);
      failed = true;
    }
  }
}

const mdFiles = [path.join(root, "SKILL.md"), ...modeFiles, path.join(root, "references/gotchas.md"), path.join(root, "references/catalog.md")];
for (const mf of mdFiles) {
  if (!fs.existsSync(mf)) continue;
  const txt = fs.readFileSync(mf, "utf8");
  const matches = [...txt.matchAll(/`((?:scripts|references|template|examples)\/[^`\s]+)`/g)].map((m) => m[1].replace(/\/$/, ""));
  for (const p of matches) {
    if (p.includes("*")) continue;
    if (!fs.existsSync(path.join(root, p))) {
      console.error(`❌ Broken path in ${path.relative(root, mf)}: ${p}`);
      failed = true;
    }
  }
}

if (failed) process.exit(1);
console.log(`✅ check-docs.mjs passed (${allTypes.length} types documented, all enums & Quick-starts valid).`);
