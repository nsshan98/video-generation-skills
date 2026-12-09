#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Usage: node scripts/review-video.mjs <file.mp4>");
  process.exit(1);
}

try {
  execSync("which ffprobe ffmpeg", { stdio: "pipe" });
} catch {
  console.error("❌ ffmpeg/ffprobe not found in PATH. Install ffmpeg to run review-video.mjs.");
  process.exit(1);
}

const probe = JSON.parse(
  execSync(`ffprobe -v quiet -print_format json -show_format -show_streams "${file}"`, { encoding: "utf8" })
);
const vStream = probe.streams.find((s) => s.codec_type === "video");
const aStream = probe.streams.find((s) => s.codec_type === "audio");
if (!vStream || !aStream) {
  console.error("❌ Missing video or audio stream.");
  process.exit(1);
}
const dur = parseFloat(probe.format.duration);
console.log(`Resolution: ${vStream.width}x${vStream.height} | FPS: ${vStream.r_frame_rate} | Duration: ${dur.toFixed(2)}s | Audio: ${aStream.codec_name}`);
const outDir = path.join(path.dirname(file), "review-frames");
fs.mkdirSync(outDir, { recursive: true });
execSync(`ffmpeg -y -i "${file}" -vf "fps=0.5" "${outDir}/f_%03d.png"`, { stdio: "pipe" });
console.log(`✅ Extracted 2s-interval frames to ${outDir}`);
