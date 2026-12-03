#!/usr/bin/env node
/**
 * Reference Video Style & Pacing Blueprint Extractor (Pure Node.js + Remotion bundled FFmpeg/FFprobe).
 * Analyzes any reference .mp4/.mov (or URL via yt-dlp if installed) to extract:
 *  - Exact shot cut timestamps & Average Shot Length (ASL) via RGB frame-diff
 *  - Estimated BPM & beat-peak timestamps from 16kHz PCM audio envelope
 *  - Resolution, aspect ratio, and keyframe stills for multimodal visual inspection
 *
 * Usage:
 *   node scripts/analyze-reference-video.mjs --input=ref.mp4 --project=my-clone
 *   node scripts/analyze-reference-video.mjs --url="https://youtube.com/..." --project=my-clone
 */

import fs from "node:fs";
import path from "node:path";
import { execSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");

const bundledFfmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
const bundledFfprobe = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffprobe");
const FFMPEG = fs.existsSync(bundledFfmpeg) ? bundledFfmpeg : "ffmpeg";
const FFPROBE = fs.existsSync(bundledFfprobe) ? bundledFfprobe : "ffprobe";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const idx = a.indexOf("=");
    if (idx === -1) return [a.replace(/^--/, ""), true];
    return [a.slice(2, idx), a.slice(idx + 1)];
  })
);

if (args.help || (!args.input && !args.url)) {
  console.log(
    "Usage: node scripts/analyze-reference-video.mjs --input=<ref.mp4> | --url=<video-url> --project=<name> [--threshold=0.22]"
  );
  process.exit(args.help ? 0 : 1);
}

const project = String(args.project || "ref-clone").replace(/[^a-zA-Z0-9_-]/g, "-");
const outDir = path.join(ROOT_DIR, "generated", project);
const refFramesDir = path.join(outDir, "ref-frames");
fs.mkdirSync(refFramesDir, { recursive: true });

const require = createRequire(path.join(TEMPLATE_DIR, "package.json"));
const sharp = require("sharp");

let videoPath = args.input ? path.resolve(ROOT_DIR, String(args.input)) : "";

if (args.url && !videoPath) {
  let ytdlpBin = "";
  const ytCheck = spawnSync("which", ["yt-dlp"], { encoding: "utf8" });
  if (ytCheck.status === 0 && ytCheck.stdout.trim()) {
    ytdlpBin = ytCheck.stdout.trim();
  } else {
    const localBinDir = path.join(TEMPLATE_DIR, ".yt-dlp");
    const localBin = path.join(localBinDir, process.platform === "win32" ? "yt-dlp.exe" : "yt-dlp");
    if (!fs.existsSync(localBin)) {
      fs.mkdirSync(localBinDir, { recursive: true });
      console.log("⬇️ Downloading standalone yt-dlp binary locally (one-time, no sudo/Python needed)...");
      const YTDlpWrap = require("yt-dlp-wrap").default;
      await YTDlpWrap.downloadFromGithub(localBin);
      if (process.platform !== "win32") fs.chmodSync(localBin, 0o755);
    }
    ytdlpBin = localBin;
  }

  videoPath = path.join(outDir, "reference.mp4");
  console.log(`⬇️ Downloading reference video...`);
  const rawDl = path.join(outDir, "reference_raw.mp4");
  execSync(
    `"${ytdlpBin}" --js-runtimes node --no-playlist -f "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/b" --ffmpeg-location "${path.dirname(FFMPEG)}" --merge-output-format mp4 -o "${rawDl}" "${args.url}"`,
    { stdio: "inherit" }
  );
  if (args["max-sec"]) {
    const maxSec = Number(args["max-sec"]) || 8;
    execSync(`"${FFMPEG}" -y -v quiet -t ${maxSec} -i "${rawDl}" -c copy "${videoPath}"`);
    fs.unlinkSync(rawDl);
  } else {
    fs.renameSync(rawDl, videoPath);
  }
} else if (args["max-sec"] && videoPath && fs.existsSync(videoPath)) {
  const maxSec = Number(args["max-sec"]) || 8;
  const trimmedPath = path.join(outDir, `reference_${maxSec}s.mp4`);
  execSync(`"${FFMPEG}" -y -v quiet -t ${maxSec} -i "${videoPath}" -c copy "${trimmedPath}"`);
  videoPath = trimmedPath;
}

if (!fs.existsSync(videoPath)) {
  console.error(`❌ Reference video not found: ${videoPath}`);
  process.exit(1);
}

// 1. Probe metadata
const probeRaw = execSync(
  `"${FFPROBE}" -v quiet -print_format json -show_format -show_streams "${videoPath}"`,
  { encoding: "utf8" }
);
const probe = JSON.parse(probeRaw);
const vStream = probe.streams?.find((s) => s.codec_type === "video") || {};
const aStream = probe.streams?.find((s) => s.codec_type === "audio");
const durationSec = parseFloat(probe.format?.duration || vStream.duration || "0");
const width = Number(vStream.width || 1080);
const height = Number(vStream.height || 1920);
const orientation = width > height ? "landscape" : "vertical";

// 2. Shot Cut Detection via 5fps 64x36 PNG pipe + sharp raw pixel diff
const sampleFps = 5;
const w = 64;
const h = 36;
const cutThreshold = Number(args.threshold) || 0.22;

console.log(`🔍 Detecting shot cuts & pacing (${durationSec.toFixed(1)}s @ ${width}x${height})...`);
const pngStream = execSync(
  `"${FFMPEG}" -v quiet -i "${videoPath}" -vf "scale=${w}:${h}" -r ${sampleFps} -f image2pipe -c:v png pipe:1`,
  { maxBuffer: 64 * 1024 * 1024 }
);

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngOffsets = [];
let pos = 0;
while (pos < pngStream.length) {
  const idx = pngStream.indexOf(PNG_SIG, pos);
  if (idx === -1) break;
  pngOffsets.push(idx);
  pos = idx + 8;
}

const rawFrames = [];
for (let i = 0; i < pngOffsets.length; i++) {
  const start = pngOffsets[i];
  const end = i + 1 < pngOffsets.length ? pngOffsets[i + 1] : pngStream.length;
  const raw = await sharp(pngStream.subarray(start, end)).removeAlpha().raw().toBuffer();
  rawFrames.push(raw);
}

const cutTimes = [0];
let lastCutIdx = 0;
for (let i = 1; i < rawFrames.length; i++) {
  const bufA = rawFrames[i - 1];
  const bufB = rawFrames[i];
  const len = Math.min(bufA.length, bufB.length);
  let diffSum = 0;
  for (let b = 0; b < len; b++) {
    diffSum += Math.abs(bufB[b] - bufA[b]);
  }
  const normDiff = diffSum / (len * 255);
  if (normDiff >= cutThreshold && i - lastCutIdx >= 2) {
    cutTimes.push(parseFloat((i / sampleFps).toFixed(2)));
    lastCutIdx = i;
  }
}

const cuts = cutTimes.map((startSec, idx) => {
  const endSec = idx + 1 < cutTimes.length ? cutTimes[idx + 1] : parseFloat(durationSec.toFixed(2));
  return {
    shotIndex: idx + 1,
    startSec,
    endSec,
    durationSec: parseFloat((endSec - startSec).toFixed(2)),
  };
});

const avgShotLengthSec = cuts.length
  ? parseFloat((cuts.reduce((s, c) => s + c.durationSec, 0) / cuts.length).toFixed(2))
  : durationSec;

// 3. Audio Energy & BPM Estimation (if audio exists)
let estimatedBpm = 120;
const beatDropsSec = [];
if (aStream) {
  try {
    const wavBuf = execSync(
      `"${FFMPEG}" -v quiet -i "${videoPath}" -vn -ar 8000 -ac 1 -c:a pcm_s16le -f wav pipe:1`,
      { maxBuffer: 64 * 1024 * 1024 }
    );
    const pcm = wavBuf.subarray(44);
    const winSamples = 400; // 50ms windows @ 8kHz
    const totalWin = Math.floor(pcm.length / 2 / winSamples);
    const energies = [];
    for (let wi = 0; wi < totalWin; wi++) {
      let sumSq = 0;
      const base = wi * winSamples * 2;
      for (let s = 0; s < winSamples; s++) {
        const val = pcm.readInt16LE(base + s * 2) / 32768;
        sumSq += val * val;
      }
      energies.push(Math.sqrt(sumSq / winSamples));
    }
    const avgE = energies.reduce((a, b) => a + b, 0) / Math.max(1, energies.length);
    let lastPeak = -0.3;
    for (let wi = 1; wi < energies.length - 1; wi++) {
      const t = wi * 0.05;
      if (
        energies[wi] > avgE * 1.45 &&
        energies[wi] > energies[wi - 1] &&
        energies[wi] >= energies[wi + 1] &&
        t - lastPeak >= 0.3
      ) {
        beatDropsSec.push(parseFloat(t.toFixed(2)));
        lastPeak = t;
      }
    }
    if (beatDropsSec.length >= 4) {
      const intervals = [];
      for (let i = 1; i < beatDropsSec.length; i++) {
        const d = beatDropsSec[i] - beatDropsSec[i - 1];
        if (d >= 0.3 && d <= 1.2) intervals.push(d);
      }
      if (intervals.length > 0) {
        const med = intervals.sort((a, b) => a - b)[Math.floor(intervals.length / 2)];
        estimatedBpm = Math.max(70, Math.min(180, Math.round(60 / med)));
      }
    }
  } catch {
    // Fallback to 120 BPM
  }
}

// 4. Extract up to 8 keyframe stills for multimodal visual inspection
const maxFrames = Math.min(8, Math.max(3, cuts.length));
const keyframePaths = [];
for (let i = 0; i < maxFrames; i++) {
  const cut = cuts[Math.floor((i * cuts.length) / maxFrames)] || { startSec: 0, durationSec: 1 };
  const seekSec = Math.min(Math.max(0, durationSec - 0.1), cut.startSec + Math.min(0.4, cut.durationSec * 0.3));
  const frameOut = path.join(refFramesDir, `shot_${String(i + 1).padStart(2, "0")}.png`);
  execSync(
    `"${FFMPEG}" -y -v quiet -ss ${seekSec.toFixed(2)} -i "${videoPath}" -frames:v 1 -vf "scale=540:-1" "${frameOut}"`
  );
  keyframePaths.push(path.relative(ROOT_DIR, frameOut));
}

const pacingProfile =
  avgShotLengthSec <= 1.2
    ? "hyper_fast"
    : avgShotLengthSec <= 2.5
    ? "beat_sync"
    : avgShotLengthSec <= 4.5
    ? "cinematic"
    : "calm";

const suggestedEditStyle =
  pacingProfile === "hyper_fast" || pacingProfile === "beat_sync"
    ? "hype_viral"
    : pacingProfile === "cinematic"
    ? "cinematic"
    : "minimal_explainer";

const blueprint = {
  source: args.url || path.relative(ROOT_DIR, videoPath),
  orientation,
  width,
  height,
  durationSec: parseFloat(durationSec.toFixed(2)),
  estimatedBpm,
  totalCuts: cuts.length,
  avgShotLengthSec,
  pacingProfile,
  suggestedEditStyle,
  cuts,
  beatDropsSec: beatDropsSec.slice(0, 30),
  keyframePaths,
};

const blueprintPath = path.join(outDir, "reference-blueprint.json");
fs.writeFileSync(blueprintPath, JSON.stringify(blueprint, null, 2));

// 5. Generate REA Video-style shot-by-shot VIDEO.md breakdown
const videoMdLines = [
  `# Reference Shot-by-Shot Breakdown (VIDEO.md)`,
  ``,
  `- **Source:** ${blueprint.source}`,
  `- **Format:** ${orientation} (${width}x${height}) | **Duration:** ${blueprint.durationSec}s | **BPM:** ~${estimatedBpm}`,
  `- **Pacing:** ${pacingProfile} (Avg shot: ${avgShotLengthSec}s) → **Suggested Style:** \`${suggestedEditStyle}\``,
  ``,
  `## Shot List`,
  ``,
  `| Shot | Time | Duration | Keyframe | Production Method (Fill via Vision) |`,
  `| :--- | :--- | :--- | :--- | :--- |`,
  ...cuts.map((c, idx) => {
    const kf = keyframePaths[Math.min(idx, keyframePaths.length - 1)] || "";
    return `| Shot ${c.shotIndex} | ${c.startSec}s–${c.endSec}s | ${c.durationSec}s | ${kf ? `\`${kf}\`` : "-"} | Inspect keyframe: filmed / 3D coded (\`three-d-scene\`) / kinetic (\`motion-graphics-scene\`) |`;
  }),
  ``,
];
const videoMdPath = path.join(outDir, "VIDEO.md");
fs.writeFileSync(videoMdPath, videoMdLines.join("\n"));

console.log(`✓ Reference blueprint saved: ${path.relative(ROOT_DIR, blueprintPath)}`);
console.log(`✓ Shot-by-shot breakdown: ${path.relative(ROOT_DIR, videoMdPath)}`);
console.log(
  `📊 ${cuts.length} cuts | Avg shot: ${avgShotLengthSec}s (${pacingProfile}) | ~${estimatedBpm} BPM | ${keyframePaths.length} keyframes`
);
