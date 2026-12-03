#!/usr/bin/env node
/**
 * Local Zero-Cost Optical-Flow Smooth Slow-Motion (via Remotion bundled FFmpeg minterpolate).
 * Generates silky-smooth 60fps interpolated slow-motion clips without stuttering.
 *
 * Usage:
 *   node scripts/smooth-slowmo.mjs --input=raw/lift.mp4 --factor=2.5 --project=my-gym
 *   node scripts/smooth-slowmo.mjs --input=raw/lift.mp4 --factor=2 --fps=60 --out=generated/my-gym/media/lift-slow.mp4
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
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

if (args.help || !args.input) {
  console.log(
    "Usage: node scripts/smooth-slowmo.mjs --input=<video> [--factor=2.0] [--fps=60] [--out=<out.mp4>] [--project=<name>]"
  );
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(ROOT_DIR, String(args.input));
if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input video not found: ${inputPath}`);
  process.exit(1);
}

const factor = Math.max(1.25, Math.min(8, Number(args.factor || 2.0)));
const targetFps = Math.max(30, Math.min(120, Number(args.fps || 60)));
const baseName = path.basename(inputPath, path.extname(inputPath));

const outPath = args.out
  ? path.resolve(ROOT_DIR, String(args.out))
  : args.project
  ? path.join(
      ROOT_DIR,
      "generated",
      String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"),
      "media",
      `${baseName}-slowmo.mp4`
    )
  : path.join(TEMPLATE_DIR, "public/media", `${baseName}-slowmo.mp4`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });

console.log(`🎞️ Generating ${factor}x optical-flow slow-mo (${targetFps}fps) via FFmpeg minterpolate...`);
const vf = `setpts=${factor}*PTS,minterpolate=fps=${targetFps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`;
const cmd = `"${FFMPEG}" -y -i "${inputPath}" -vf "${vf}" -an -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p "${outPath}"`;
execSync(cmd, { stdio: "inherit" });
console.log(`✓ Smooth slow-mo saved: ${path.relative(ROOT_DIR, outPath)}`);
