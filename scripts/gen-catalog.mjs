#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const extractCases = (rel) => {
  const txt = read(rel);
  return [...new Set([...txt.matchAll(/case\s+"([^"]+)"\s*:/g)].map((m) => m[1]))].sort();
};

const sceneProps = extractCases("template/src/components/scenes/ScenePropRenderer.tsx");
const actionProps = extractCases("template/src/components/scenes/ActionPropsRenderer.tsx");
const timelineTxt = read("template/src/timelineTypes.ts");
const mgMatch = timelineTxt.match(/mgType:\s*([\s\S]*?);/);
const mgTypes = mgMatch
  ? [...new Set([...mgMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]))].sort()
  : [];
const overlayKeys = ["cyberHud", "cinematicOverlay", "progressBar", "subtitlePill", "kineticText", "countUp", "tornPaperCard", "particleBurst", "interactiveCursor", "bentoShowcase", "appScreen"];

const rows = [
  ...sceneProps.map((t) => `| \`prop.type\` | \`${t}\` | \`template/src/components/scenes/ScenePropRenderer.tsx\` |`),
  ...actionProps.map((t) => `| \`prop.type\` | \`${t}\` | \`template/src/components/scenes/ActionPropsRenderer.tsx\` |`),
  ...mgTypes.map((t) => `| \`mgType\` | \`${t}\` | \`template/src/components/scenes/MotionGraphicsScene.tsx\` |`),
  ...overlayKeys.map((t) => `| \`overlayKey\` | \`${t}\` | \`template/src/Video.tsx\` |`),
];

const md = `# Component & Prop Catalog (Auto-Generated)

| Kind | Type | Renderer |
| :--- | :--- | :--- |
${rows.join("\n")}
`;

fs.writeFileSync(path.join(root, "references/catalog.md"), md);
console.log(`Generated references/catalog.md (${rows.length} entries)`);
