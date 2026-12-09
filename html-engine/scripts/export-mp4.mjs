#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import ffmpegPath from "ffmpeg-static";
import { chromium } from "../node_modules/playwright/index.mjs";

const dir = process.argv[2];
const fpsArg = process.argv.find((a) => a.startsWith("--fps="));
const fps = fpsArg ? parseInt(fpsArg.split("=")[1], 10) : 30;
if (!dir) {
  console.error("Usage: node html-engine/scripts/export-mp4.mjs <generated/dir> [--fps=30]");
  process.exit(1);
}

const htmlPath = path.resolve(dir, "index.html");
const framesDir = path.resolve(dir, "frames");
fs.mkdirSync(framesDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto("file://" + htmlPath + "?export=1");
const duration = await page.evaluate(() => window.__engine.duration);
const totalFrames = Math.ceil(duration * fps);
const t0 = Date.now();

for (let i = 0; i < totalFrames; i++) {
  await page.evaluate((t) => window.__engine.setTime(t), i / fps);
  await page.screenshot({ path: path.join(framesDir, `f_${String(i).padStart(5, "0")}.png`) });
  if (i > 0 && i % (fps * 5) === 0) {
    console.log(`Progress: ${i}/${totalFrames} frames (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
}

// Render audio using OfflineAudioContext inside the browser (single synth source of truth)
const pcm = await page.evaluate(() => window.__engine.renderOfflineAudio());
await browser.close();
console.log(`✅ Captured ${totalFrames} frames + OfflineAudioContext (${pcm.length} samples) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

const sr = 44100;
const wavPath = path.resolve(dir, "sfx.wav");
const buf = Buffer.alloc(44 + pcm.length * 2);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + pcm.length * 2, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(1, 22);
buf.writeUInt32LE(sr, 24);
buf.writeUInt32LE(sr * 2, 28);
buf.writeUInt16LE(2, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(pcm.length * 2, 40);
for (let i = 0; i < pcm.length; i++) {
  const s = Math.max(-1, Math.min(1, pcm[i]));
  buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
}
fs.writeFileSync(wavPath, buf);

const outMp4 = path.resolve(dir, "output.mp4");
const ffmpegBin = ffmpegPath || "ffmpeg";
const manifestPath = path.resolve(dir, "voice-manifest.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : { hasVoice: false, lines: [] };

if (manifest.hasVoice && manifest.lines.length > 0) {
  // Mix: voice (0 dB), SFX (-12 dB relative to voice), optional music ducked -12 dB, final loudnorm (-20 LUFS, TP -3 dB)
  const inputs = [`-i "${wavPath}"`];
  const filterParts = [`[0:a]aresample=44100,volume=-12dB[sfx]`];
  const vLabels = [];
  manifest.lines.forEach((ln, i) => {
    const idx = i + 1;
    inputs.push(`-i "${ln.file}"`);
    const delayMs = Math.max(0, Math.round(ln.start * 1000));
    filterParts.push(`[${idx}:a]aresample=44100,adelay=${delayMs}|${delayMs}[v${i}]`);
    vLabels.push(`[v${i}]`);
  });
  let mixInputs = `[sfx]${vLabels.join("")}`;
  let mixCount = 1 + vLabels.length;
  if (manifest.music && fs.existsSync(path.resolve(manifest.music))) {
    const mIdx = 1 + manifest.lines.length;
    inputs.push(`-stream_loop -1 -i "${path.resolve(manifest.music)}"`);
    filterParts.push(`[${mIdx}:a]aresample=44100,volume=-12dB[mus]`);
    mixInputs += `[mus]`;
    mixCount += 1;
  }
  const mixedWav = path.resolve(dir, "mixed.wav");
  const filter = `${filterParts.join(";")};${mixInputs}amix=inputs=${mixCount}:duration=first:normalize=0,loudnorm=I=-20:TP=-3:LRA=7[outa]`;
  execSync(`"${ffmpegBin}" -y ${inputs.join(" ")} -filter_complex "${filter}" -map "[outa]" -t ${duration.toFixed(3)} "${mixedWav}"`, { stdio: "inherit" });
  execSync(
    `"${ffmpegBin}" -y -framerate ${fps} -i "${framesDir}/f_%05d.png" -i "${mixedWav}" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -movflags +faststart -t ${duration.toFixed(3)} "${outMp4}"`,
    { stdio: "inherit" }
  );
  console.log(`✅ Exported MP4 with voice+SFX mix & loudnorm (I=-20:TP=-3:LRA=7): ${outMp4}`);
} else {
  execSync(
    `"${ffmpegBin}" -y -framerate ${fps} -i "${framesDir}/f_%05d.png" -i "${wavPath}" -c:v libx264 -c:a aac -b:a 128k -pix_fmt yuv420p -movflags +faststart -shortest "${outMp4}"`,
    { stdio: "inherit" }
  );
  console.log(`✅ Exported MP4 with OfflineAudioContext audio: ${outMp4}`);
}
