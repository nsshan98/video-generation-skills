#!/usr/bin/env node
/**
 * Local Zero-Cost AI Resolution Upscaler (Images & Videos via Real-ESRGAN NCNN Vulkan).
 * Auto-downloads the standalone realesrgan-ncnn-vulkan binary into template/.realesrgan/ on first run.
 * Zero Python, zero sudo, zero paid APIs.
 *
 * Usage:
 *   node scripts/upscale-media.mjs --input=photo.jpg --scale=4 [--project=my-proj]
 *   node scripts/upscale-media.mjs --input=clip.mp4 --scale=2 [--model=realesrgan-x4plus] [--project=my-proj]
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");
const BIN_DIR = path.join(TEMPLATE_DIR, ".realesrgan");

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

if (args.help || !args.input) {
  console.log(
    "Usage: node scripts/upscale-media.mjs --input=<image-or-video> [--out=<path>] [--project=<name>] [--scale=2|4] [--model=realesrgan-x4plus|realesr-animevideov3]"
  );
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(ROOT_DIR, String(args.input));
if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input file not found: ${inputPath}`);
  process.exit(1);
}

const ext = path.extname(inputPath).toLowerCase();
const isImage = [".png", ".jpg", ".jpeg", ".webp"].includes(ext);
const isVideo = [".mp4", ".mov", ".mkv", ".webm", ".avi"].includes(ext);
if (!isImage && !isVideo) {
  console.error(`❌ Unsupported file type: ${ext}`);
  process.exit(1);
}

const scale = Number(args.scale) === 4 ? 4 : 2;
const model = String(args.model || (isVideo ? "realesr-animevideov3" : "realesrgan-x4plus"));
const baseName = path.basename(inputPath, ext);
const outExt = isImage ? ".png" : ".mp4";

const outPath = args.out
  ? path.resolve(ROOT_DIR, String(args.out))
  : args.project
  ? path.join(
      ROOT_DIR,
      "generated",
      String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"),
      "media",
      `${baseName}-${scale}x${outExt}`
    )
  : path.join(TEMPLATE_DIR, "public/media", `${baseName}-${scale}x${outExt}`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });

// Ensure standalone realesrgan-ncnn-vulkan binary exists locally
const binName = process.platform === "win32" ? "realesrgan-ncnn-vulkan.exe" : "realesrgan-ncnn-vulkan";
const binPath = path.join(BIN_DIR, binName);

if (!fs.existsSync(binPath)) {
  fs.mkdirSync(BIN_DIR, { recursive: true });
  const zipUrl =
    process.platform === "darwin"
      ? "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-macos.zip"
      : process.platform === "win32"
      ? "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip"
      : "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-ubuntu.zip";

  const zipPath = path.join(BIN_DIR, "realesrgan.zip");
  console.log("⬇️ Downloading standalone Real-ESRGAN binary (one-time, no Python/sudo needed)...");
  execSync(`curl -fsSL "${zipUrl}" -o "${zipPath}"`, { stdio: "inherit" });
  execSync(`unzip -qo "${zipPath}" -d "${BIN_DIR}"`, { stdio: "inherit" });
  fs.unlinkSync(zipPath);
  if (process.platform !== "win32") fs.chmodSync(binPath, 0o755);
}

if (isImage) {
  console.log(`✨ AI Upscaling image (${scale}x, ${model})...`);
  execSync(`"${binPath}" -i "${inputPath}" -o "${outPath}" -s ${scale} -n ${model}`, {
    stdio: "inherit",
  });
  console.log(`✓ Upscaled image saved: ${path.relative(ROOT_DIR, outPath)}`);
} else {
  // Probe source FPS
  let fps = "30";
  try {
    const fpsRaw = execSync(
      `"${FFPROBE}" -v quiet -select_streams v:0 -show_entries stream=r_frame_rate -of default=noprint_wrappers=1:nokey=1 "${inputPath}"`,
      { encoding: "utf8" }
    ).trim();
    if (fpsRaw.includes("/")) {
      const [n, d] = fpsRaw.split("/").map(Number);
      if (n && d) fps = (n / d).toFixed(2);
    } else if (Number(fpsRaw)) {
      fps = fpsRaw;
    }
  } catch {}

  const workDir = path.join(path.dirname(outPath), `.upscale-${baseName}-${Date.now()}`);
  const rawDir = path.join(workDir, "raw");
  const upDir = path.join(workDir, "up");
  fs.mkdirSync(rawDir, { recursive: true });
  fs.mkdirSync(upDir, { recursive: true });

  try {
    console.log(`🎞️ Extracting video frames (${fps} fps)...`);
    execSync(`"${FFMPEG}" -y -v quiet -i "${inputPath}" "${path.join(rawDir, "frame_%05d.png")}"`, {
      stdio: "inherit",
    });

    console.log(`✨ AI Upscaling video frames (${scale}x, ${model})...`);
    execSync(`"${binPath}" -i "${rawDir}" -o "${upDir}" -s ${scale} -n ${model} -f png`, {
      stdio: "inherit",
    });

    console.log(`🎬 Re-encoding upscaled MP4 with audio...`);
    execSync(
      `"${FFMPEG}" -y -v quiet -framerate ${fps} -i "${path.join(upDir, "frame_%05d.png")}" -i "${inputPath}" -map 0:v:0 -map 1:a? -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -c:a copy "${outPath}"`,
      { stdio: "inherit" }
    );
    console.log(`✓ Upscaled video saved: ${path.relative(ROOT_DIR, outPath)}`);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}
