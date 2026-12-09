#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegPath from "ffmpeg-static";

const file = process.argv[2];
if (!file || !fs.existsSync(file)) {
  console.error("Usage: node html-engine/scripts/review-video.mjs <file.mp4> [--contact=<out.png>]");
  process.exit(1);
}
const contactFlag = process.argv.find((a) => a.startsWith("--contact="));
const contactOut = contactFlag ? path.resolve(contactFlag.split("=")[1]) : path.join(path.dirname(path.resolve(file)), "contact.png");
const bin = ffmpegPath || "ffmpeg";

const probe = spawnSync(bin, ["-i", file, "-af", "volumedetect,silencedetect=n=-40dB:d=1.5", "-f", "null", "-"], { encoding: "utf8" });
const log = (probe.stderr || "") + (probe.stdout || "");

const resM = log.match(/Video: [^,]+, [^,]+, (\d+x\d+)/);
const fpsM = log.match(/(\d+(?:\.\d+)?) fps/);
const durM = log.match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
const audM = log.match(/Audio:\s*([^\r\n]+)/);
const meanM = log.match(/mean_volume:\s*([-\d.]+) dB/);
const maxM = log.match(/max_volume:\s*([-\d.]+) dB/);
const silences = (log.match(/silence_end:/g) || []).length;

if (!resM || !audM) {
  console.error(`❌ Missing video or audio stream in ${file}`);
  process.exit(1);
}
const durSec = durM ? Number(durM[1]) * 3600 + Number(durM[2]) * 60 + Number(durM[3]) : 0;

const dir = path.dirname(path.resolve(file));
const manifestPath = path.join(dir, "voice-manifest.json");
const varPath = path.join(dir, "variation.json");
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : null;
const varData = fs.existsSync(varPath) ? JSON.parse(fs.readFileSync(varPath, "utf8")) : null;
const hasVoice = process.argv.includes("--has-voice") || Boolean(manifest?.hasVoice || varData?.hasVoice);
const durFlag = process.argv.find((a) => a.startsWith("--expected-duration="));
const expectedDur = durFlag ? Number(durFlag.split("=")[1]) : (manifest?.totalDuration ?? varData?.duration ?? null);

const meanDb = meanM ? Number(meanM[1]) : null;
const maxDb = maxM ? Number(maxM[1]) : null;
const errs = [];
if (hasVoice) {
  if (meanDb == null || meanDb < -26 || meanDb > -14) {
    errs.push(`mean_volume ${meanDb}dB out of range [-26, -14] dB for voiced video`);
  }
}
if (expectedDur != null && Math.abs(durSec - expectedDur) > 0.3) {
  errs.push(`duration ${durSec.toFixed(2)}s differs from script ${expectedDur.toFixed(2)}s by > 0.3s`);
}

// Generate 6-frame contact sheet
spawnSync(bin, [
  "-y", "-i", file,
  "-vf", `fps=${Math.max(0.2, 6 / Math.max(1, durSec)).toFixed(3)},scale=270:480,tile=6x1`,
  "-frames:v", "1", contactOut,
], { stdio: "pipe" });

const status = errs.length ? "❌" : "✅";
console.log(`${status} ${path.basename(dir)}/${path.basename(file)}: ${resM[1]} @ ${fpsM?.[1] || 30}fps | ${durSec.toFixed(2)}s (expected=${expectedDur != null ? expectedDur.toFixed(2) + "s" : "?"}) | audio=${audM[1].split(",")[0]} | mean=${meanDb ?? "?"}dB max=${maxDb ?? "?"}dB | silences=${silences} | hasVoice=${hasVoice} | contact=${contactOut}`);
if (errs.length > 0) {
  for (const e of errs) console.error("  FAIL:", e);
  process.exit(1);
}
