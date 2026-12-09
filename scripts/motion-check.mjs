#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(path.resolve("template/package.json"));
const { PNG } = require("pngjs");
const pixelmatch = require("pixelmatch").default || require("pixelmatch");

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? "true"];
  })
);

const project = args.project || "motion-check";
const threshold = parseFloat(args.threshold ?? "2.0");
const comp = args.comp || "Main";

const timelinePath = path.resolve("template/src/timeline.json");
const timeline = JSON.parse(fs.readFileSync(timelinePath, "utf8"));
const fps = timeline.fps || 30;
const NON_VISUAL = new Set(["audio", "bgm", "sfx", "voiceover", "caption"]);
const rawList = (timeline.items || timeline.scenes || []).filter((it) => !NON_VISUAL.has(it.type));
let cursor = 0;
const items = rawList.map((it) => {
  const dur = it.durationInFrames ?? Math.round((it.duration || 3) * fps);
  const from = it.from ?? it.startFrame ?? (it.start !== undefined ? Math.round(it.start * fps) : cursor);
  cursor = from + dur;
  return { ...it, from, durationInFrames: dur };
}).filter((it) => it.durationInFrames > 0);

if (items.length === 0) {
  console.error("❌ No scenes found in template/src/timeline.json");
  process.exit(1);
}

const stillsDir = path.resolve("generated", project, "stills");
fs.mkdirSync(stillsDir, { recursive: true });

function diffPct(fileA, fileB) {
  const imgA = PNG.sync.read(fs.readFileSync(fileA));
  const imgB = PNG.sync.read(fs.readFileSync(fileB));
  const diff = pixelmatch(imgA.data, imgB.data, null, imgA.width, imgA.height, { threshold: 0.1 });
  return (diff / (imgA.width * imgA.height)) * 100;
}

const rows = [];
const allStills = [];
let failed = false;

for (let i = 0; i < items.length; i++) {
  const it = items[i];
  const start = it.from ?? it.startFrame ?? 0;
  const dur = it.durationInFrames || 90;
  const f1 = start + Math.min(10, Math.floor(dur / 4));
  const f2 = start + Math.floor(dur / 2);
  const f3 = start + Math.max(1, dur - Math.min(10, Math.floor(dur / 4)));

  const s1 = path.join(stillsDir, `s${i + 1}_1.png`);
  const s2 = path.join(stillsDir, `s${i + 1}_2.png`);
  const s3 = path.join(stillsDir, `s${i + 1}_3.png`);

  for (const [f, out] of [[f1, s1], [f2, s2], [f3, s3]]) {
    execSync(`npx remotion still ${comp} "${out}" --frame=${f} --quiet`, {
      cwd: path.resolve("template"),
      stdio: "pipe",
    });
  }

  const d12 = diffPct(s1, s2);
  const d23 = diffPct(s2, s3);
  const maxD = Math.max(d12, d23);
  const pass = maxD >= threshold;
  if (!pass) failed = true;

  rows.push({
    scene: `#${i + 1} (${it.prop?.type || it.type || "scene"})`,
    frames: `${f1}/${f2}/${f3}`,
    diff12: `${d12.toFixed(2)}%`,
    diff23: `${d23.toFixed(2)}%`,
    status: pass ? "PASS" : "FAIL",
  });
  allStills.push([s1, s2, s3]);
}

// Build contact sheet (3 cols x N rows, 1/4 scale)
const sample = PNG.sync.read(fs.readFileSync(allStills[0][0]));
const tw = Math.floor(sample.width / 4);
const th = Math.floor(sample.height / 4);
const contact = new PNG({ width: tw * 3, height: th * allStills.length });

for (let r = 0; r < allStills.length; r++) {
  for (let c = 0; c < 3; c++) {
    const src = PNG.sync.read(fs.readFileSync(allStills[r][c]));
    for (let y = 0; y < th; y++) {
      for (let x = 0; x < tw; x++) {
        const si = ((y * 4) * src.width + (x * 4)) * 4;
        const di = ((r * th + y) * contact.width + (c * tw + x)) * 4;
        contact.data[di] = src.data[si];
        contact.data[di + 1] = src.data[si + 1];
        contact.data[di + 2] = src.data[si + 2];
        contact.data[di + 3] = src.data[si + 3];
      }
    }
  }
}
const contactPath = path.join(stillsDir, "contact.png");
fs.writeFileSync(contactPath, PNG.sync.write(contact));

console.table(rows);
console.log(`Contact sheet: ${contactPath}`);
if (failed) {
  console.error(`❌ One or more scenes had < ${threshold}% motion!`);
  process.exit(1);
}
console.log(`✅ All scenes passed >= ${threshold}% motion threshold.`);
