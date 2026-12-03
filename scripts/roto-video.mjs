#!/usr/bin/env node
/**
 * Local Zero-Cost Video Subject Rotoscope (Text-Behind-Subject Alpha Mask).
 * Extracts frames via bundled FFmpeg, removes background per frame via @imgly/background-removal-node,
 * and encodes a transparent VP9 WebM overlay for Remotion (`rotoOverlaySrc`).
 *
 * Usage:
 *   node scripts/roto-video.mjs --input=raw/lift.mp4 --project=my-gym [--fps=15] [--max-sec=4]
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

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
    "Usage: node scripts/roto-video.mjs --input=<clip.mp4> [--out=<roto.webm>] [--project=<name>] [--fps=15] [--max-sec=4]"
  );
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(ROOT_DIR, String(args.input));
if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input video not found: ${inputPath}`);
  process.exit(1);
}

const fps = Math.max(5, Math.min(30, Number(args.fps) || 15));
const maxSec = Math.max(1, Math.min(15, Number(args["max-sec"]) || 4));
const baseName = path.basename(inputPath, path.extname(inputPath));

const outPath = args.out
  ? path.resolve(ROOT_DIR, String(args.out))
  : args.project
  ? path.join(
      ROOT_DIR,
      "generated",
      String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"),
      "media",
      `${baseName}-roto.webm`
    )
  : path.join(TEMPLATE_DIR, "public/media", `${baseName}-roto.webm`);

const workDir = path.join(path.dirname(outPath), `.roto-${baseName}-${Date.now()}`);
const rawDir = path.join(workDir, "raw");
const alphaDir = path.join(workDir, "alpha");
fs.mkdirSync(rawDir, { recursive: true });
fs.mkdirSync(alphaDir, { recursive: true });

const pkgPath = path.join(
  TEMPLATE_DIR,
  "node_modules/@imgly/background-removal-node/dist/index.mjs"
);
const { removeBackground } = await import(pathToFileURL(pkgPath).href);

try {
  console.log(`🎞️ Extracting frames (${fps} fps, max ${maxSec}s)...`);
  execSync(
    `"${FFMPEG}" -y -t ${maxSec} -i "${inputPath}" -vf "fps=${fps}" "${path.join(rawDir, "frame_%04d.png")}"`,
    { stdio: "inherit" }
  );

  const frames = fs.readdirSync(rawDir).filter((f) => f.endsWith(".png")).sort();
  console.log(`🪄 Rotoscoping ${frames.length} frames locally...`);
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const blob = await removeBackground(pathToFileURL(path.join(rawDir, f)).href, {
      output: { format: "image/png" },
    });
    fs.writeFileSync(path.join(alphaDir, f), Buffer.from(await blob.arrayBuffer()));
    if ((i + 1) % 10 === 0 || i === frames.length - 1) {
      console.log(`   Processed ${i + 1}/${frames.length} frames`);
    }
  }

  console.log(`🎬 Encoding transparent VP9 WebM overlay...`);
  execSync(
    `"${FFMPEG}" -y -framerate ${fps} -i "${path.join(alphaDir, "frame_%04d.png")}" -c:v libvpx-vp9 -pix_fmt yuva420p -auto-alt-ref 0 "${outPath}"`,
    { stdio: "inherit" }
  );
  console.log(`✓ Rotoscope alpha overlay ready: ${path.relative(ROOT_DIR, outPath)}`);
} finally {
  fs.rmSync(workDir, { recursive: true, force: true });
}
