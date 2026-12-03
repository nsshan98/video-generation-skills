#!/usr/bin/env node
/**
 * Beat-Onset Auto-Sync & Virtual Multi-Angle Helper (Pure Node.js + bundled FFmpeg, ~0.5s).
 * Extracts real beat-onset timestamps from any BGM (.mp3/.wav) and optionally snaps
 * scene durations in input.json to exact musical beat drops + adds virtual multi-angle keyframes.
 *
 * Usage:
 *   node scripts/beat-sync.mjs --audio=generated/my-edit/audio/bgm.mp3 [--input=generated/my-edit/input.json] [--virtual-angles]
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");

const bundledFfmpeg = path.join(
  TEMPLATE_DIR,
  "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg"
);
const FFMPEG = fs.existsSync(bundledFfmpeg) ? bundledFfmpeg : "ffmpeg";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const idx = a.indexOf("=");
    if (idx === -1) return [a.replace(/^--/, ""), true];
    return [a.slice(2, idx), a.slice(idx + 1)];
  })
);

if (args.help || !args.audio) {
  console.log(
    "Usage: node scripts/beat-sync.mjs --audio=<bgm.mp3> [--input=<input.json>] [--min-cut=1.4] [--virtual-angles]"
  );
  process.exit(args.help ? 0 : 1);
}

const audioPath = path.resolve(ROOT_DIR, String(args.audio));
if (!fs.existsSync(audioPath)) {
  console.error(`❌ Audio file not found: ${audioPath}`);
  process.exit(1);
}

const wavBuf = execSync(
  `"${FFMPEG}" -v quiet -i "${audioPath}" -vn -ar 8000 -ac 1 -c:a pcm_s16le -f wav pipe:1`,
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
const peaks = [];
let lastPeak = -0.35;
for (let wi = 1; wi < energies.length - 1; wi++) {
  const t = wi * 0.05;
  if (
    energies[wi] > avgE * 1.38 &&
    energies[wi] > energies[wi - 1] &&
    energies[wi] >= energies[wi + 1] &&
    t - lastPeak >= 0.35
  ) {
    peaks.push(parseFloat(t.toFixed(2)));
    lastPeak = t;
  }
}

const minCut = Number(args["min-cut"]) || 1.4;
const cutPoints = [0];
for (const p of peaks) {
  if (p - cutPoints[cutPoints.length - 1] >= minCut) {
    cutPoints.push(p);
  }
}

if (args.input) {
  const inputPath = path.resolve(ROOT_DIR, String(args.input));
  if (fs.existsSync(inputPath)) {
    const data = JSON.parse(fs.readFileSync(inputPath, "utf8"));
    const scenes = data.scenes || [];
    const uniqueSrcs = new Set(scenes.map((s) => s.src).filter(Boolean));
    const applyVirtualAngles = Boolean(args["virtual-angles"]) || uniqueSrcs.size === 1;

    const whipCycle = ["left", "right", "up", "down"];
    for (let i = 0; i < scenes.length; i++) {
      if (i + 1 < cutPoints.length) {
        const beatDur = parseFloat((cutPoints[i + 1] - cutPoints[i]).toFixed(2));
        if (beatDur >= minCut && beatDur <= 5.5) {
          scenes[i].duration = beatDur;
        }
      }
      if (applyVirtualAngles && scenes[i].type === "video" && !scenes[i].keyframes) {
        const dur = scenes[i].duration || 2.5;
        const mode = i % 4;
        if (mode === 0) {
          // Wide -> Tight Punch-In
          scenes[i].keyframes = [
            { t: 0, scale: 1.0, x: 0, y: 0 },
            { t: dur, scale: 1.24, x: 0, y: -20 },
          ];
        } else if (mode === 1) {
          // Tight Close-Up -> Pull Back + Pan
          scenes[i].keyframes = [
            { t: 0, scale: 1.32, x: -60, y: 15 },
            { t: dur, scale: 1.08, x: 50, y: 0 },
          ];
          scenes[i].whipPan = scenes[i].whipPan ?? whipCycle[i % whipCycle.length];
        } else if (mode === 2) {
          // Diagonal Pan + Subtle Tilt
          scenes[i].keyframes = [
            { t: 0, scale: 1.22, x: 70, y: -25, rotate: -1.5 },
            { t: dur, scale: 1.12, x: -60, y: 15, rotate: 0 },
          ];
          scenes[i].chromaticSplit = scenes[i].chromaticSplit ?? true;
        } else {
          // Spin-In -> Settle
          scenes[i].keyframes = [
            { t: 0, scale: 1.28, x: 0, y: 20 },
            { t: dur, scale: 1.02, x: 0, y: 0 },
          ];
          scenes[i].spinBlur = scenes[i].spinBlur ?? true;
        }
      }
    }
    fs.writeFileSync(inputPath, JSON.stringify(data, null, 2));
    console.log(
      `✓ Beat-synced ${scenes.length} scenes to ${peaks.length} detected audio beats${applyVirtualAngles ? " (+ virtual multi-angle keyframes)" : ""}`
    );
  }
} else {
  console.log(JSON.stringify({ totalPeaks: peaks.length, cutPoints: cutPoints.slice(0, 20), peaks: peaks.slice(0, 30) }, null, 2));
}
