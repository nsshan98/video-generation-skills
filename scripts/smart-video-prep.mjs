#!/usr/bin/env node
/**
 * Smart FFmpeg Video Prep & Silence-Trimmer (uses Remotion's bundled ffmpeg/ffprobe).
 * Zero extra installs required.
 *
 * Usage:
 *   node scripts/smart-video-prep.mjs --input=raw/clip.mp4 --out=template/public/media/clip-ready.mp4 \
 *     [--trim-silence] [--vertical] [--normalize] [--start=0] [--duration=15]
 */

import { existsSync } from "node:fs";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");

const bundledFfmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
const FFMPEG = existsSync(bundledFfmpeg) ? bundledFfmpeg : "ffmpeg";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

if (!args.input) {
  console.error(
    "Usage: node scripts/smart-video-prep.mjs --input=<video> [--out=template/public/media/prepped.mp4] [--trim-silence] [--vertical] [--normalize] [--start=SEC] [--duration=SEC]"
  );
  process.exit(1);
}

const inputPath = path.resolve(ROOT_DIR, args.input);
if (!existsSync(inputPath)) {
  console.error(`❌ Input video not found: ${inputPath}`);
  process.exit(1);
}

const outPath = args.out
  ? path.resolve(ROOT_DIR, args.out)
  : args.project
  ? path.join(ROOT_DIR, "generated", String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"), "media", `${path.basename(inputPath, path.extname(inputPath))}-prepped.mp4`)
  : path.join(TEMPLATE_DIR, "public/media", `${path.basename(inputPath, path.extname(inputPath))}-prepped.mp4`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });

const vFilters = [];
const aFilters = [];

if (args["hdr-to-sdr"]) {
  // Convert iPhone/DSLR HDR (HLG/PQ BT.2020) to natural SDR BT.709 using bundled zscale + tonemap
  vFilters.push(
    "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"
  );
}

if (args.vertical) {
  // Reframe any aspect ratio cleanly to 1080x1920 vertical without distortion
  vFilters.push("scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1");
}

if (args.slowmo) {
  // Optical-flow smooth slow-motion (e.g. --slowmo=0.5 for 2x slow-mo at 60fps)
  const factor = Math.max(0.2, Math.min(1, Number(args.slowmo) || 0.5));
  const setpts = (1 / factor).toFixed(2);
  vFilters.push(`setpts=${setpts}*PTS,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`);
}

if (args["trim-silence"]) {
  // Remove dead air (>0.45s below -35dB) while keeping natural speech cadence
  aFilters.push("silenceremove=start_periods=1:start_duration=0.1:start_threshold=-35dB:stop_periods=-1:stop_duration=0.45:stop_threshold=-35dB");
}

if (args.normalize !== false) {
  aFilters.push("loudnorm=I=-16:TP=-2.0:LRA=11");
}

const sliceFlags = [
  args.start !== undefined ? `-ss ${args.start}` : "",
  args.duration !== undefined ? `-t ${args.duration}` : "",
]
  .filter(Boolean)
  .join(" ");

const vfFlag = vFilters.length ? `-vf "${vFilters.join(",")}"` : "";
const afFlag = aFilters.length ? `-af "${aFilters.join(",")}"` : "";

const cmd = `"${FFMPEG}" -y ${sliceFlags} -i "${inputPath}" ${vfFlag} ${afFlag} -c:v libx264 -preset fast -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k "${outPath}"`;
console.log(`🎬 Processing video via ${path.basename(FFMPEG)}...`);
execSync(cmd, { stdio: "inherit" });
console.log(`✓ Ready for timeline.json: ${path.relative(ROOT_DIR, outPath)}`);
