#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

function extractUnion(txt, typeName) {
  const m = txt.match(new RegExp(`export\\s+type\\s+${typeName}\\s*=([\\s\\S]*?);`));
  if (!m) return [];
  return [...new Set([...m[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => x[1] || x[2]))];
}

function extractPropUnion(txt, propName) {
  const m = txt.match(new RegExp(`${propName}\\??:\\s*([^;\\n]+);`));
  if (!m) return [];
  return [...new Set([...m[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => x[1] || x[2]))];
}

function extractCases(txt) {
  return [...new Set([...txt.matchAll(/case\s+"([^"]+)"\s*:/g)].map((m) => m[1]))];
}

const presetsTxt = read("template/src/components/characters/characterPresets.ts");
const charBlock = presetsTxt.match(/export const CHARACTER_PRESETS[^=]*=\s*\{([\s\S]*?)\n\};/);
const characterIds = charBlock
  ? [...new Set([...charBlock[1].matchAll(/^\s{2}([a-zA-Z0-9_]+)\s*:\s*\{/gm)].map((m) => m[1]))]
  : [];

const bgTxt = read("template/src/components/scenes/SceneBackground.tsx");
const backgroundThemes = extractCases(bgTxt);

const sceneTypesTxt = read("template/src/components/scenes/sceneTypes.ts");
const timelineTypesTxt = read("template/src/timelineTypes.ts");

const enums = {
  characterIds,
  characterPoses: extractUnion(presetsTxt, "CharacterPose"),
  characterPositions: extractPropUnion(sceneTypesTxt, "characterPosition"),
  backgroundThemes,
  colorGrades: extractUnion(timelineTypesTxt, "VideoColorGrade"),
  motions: extractUnion(timelineTypesTxt, "MotionPreset"),
  splitModes: extractUnion(timelineTypesTxt, "VideoSplitMode"),
  shapeMaskShapes: ["circle", "ellipse", "rect", "linear_top", "linear_bottom"],
  lightingMoods: extractUnion(sceneTypesTxt, "LightingMood"),
  cameraMotions: extractUnion(sceneTypesTxt, "CameraMotion"),
  transitions: extractPropUnion(timelineTypesTxt, "type").length
    ? extractPropUnion(timelineTypesTxt, "type")
    : ["fade", "wipe", "slide", "none"],
  overlayKeys: ["cyberHud", "cinematicOverlay", "progressBar", "subtitlePill", "kineticText", "countUp", "tornPaperCard", "particleBurst", "interactiveCursor", "bentoShowcase", "appScreen"],
};

const outPath = path.join(root, "template/src/enums.json");
if (process.argv.includes("--verify")) {
  const existing = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, "utf8")) : null;
  if (!existing) {
    console.error("❌ template/src/enums.json is missing.");
    process.exit(1);
  }
  const emptyKeys = Object.entries(existing).filter(([, v]) => !Array.isArray(v) || v.length === 0).map(([k]) => k);
  if (emptyKeys.length > 0) {
    console.error(`❌ Empty enum arrays in enums.json: ${emptyKeys.join(", ")}`);
    process.exit(1);
  }
  if (JSON.stringify(existing) !== JSON.stringify(enums)) {
    console.error("❌ template/src/enums.json is out of date. Run: node scripts/gen-enums.mjs");
    process.exit(1);
  }
  console.log("✅ enums.json is up to date.");
} else {
  fs.writeFileSync(outPath, JSON.stringify(enums, null, 2));
  for (const [k, v] of Object.entries(enums)) {
    console.log(`${k}: ${v.length} [${v.slice(0, 3).join(", ")}]`);
  }
}
