#!/usr/bin/env node
/**
 * Local Zero-Cost Word-Level Transcription (pure Node.js via @remotion/install-whisper-cpp).
 * Extracts 16kHz mono WAV using Remotion's bundled FFmpeg, caches whisper.cpp + model locally,
 * and outputs Remotion Captions + wordTimings JSON for burned-in karaoke subtitles.
 *
 * Usage:
 *   node scripts/transcribe-captions.mjs --input=raw/clip.mp4 --project=my-reel [--model=small] [--lang=auto]
 *   node scripts/transcribe-captions.mjs --input=audio.mp3 --out=generated/my-reel/captions.json
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");
const WHISPER_DIR = path.join(TEMPLATE_DIR, ".whisper-cpp");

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
    "Usage: node scripts/transcribe-captions.mjs --input=<audio-or-video> [--out=<captions.json>] [--project=<name>] [--model=tiny|base|small|medium] [--lang=auto|en|bn]"
  );
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(ROOT_DIR, String(args.input));
if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input media not found: ${inputPath}`);
  process.exit(1);
}

const model = String(args.model || "small");
const language = String(args.lang || "auto");
const baseName = path.basename(inputPath, path.extname(inputPath));

const outPath = args.out
  ? path.resolve(ROOT_DIR, String(args.out))
  : args.project
  ? path.join(
      ROOT_DIR,
      "generated",
      String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"),
      `${baseName}-captions.json`
    )
  : path.join(TEMPLATE_DIR, "public/media", `${baseName}-captions.json`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.mkdirSync(WHISPER_DIR, { recursive: true });

const require = createRequire(path.join(TEMPLATE_DIR, "package.json"));
const {
  installWhisperCpp,
  downloadWhisperModel,
  transcribe,
  toCaptions,
} = require("@remotion/install-whisper-cpp");

console.log(`🔧 Ensuring local whisper.cpp & "${model}" model in ${path.relative(ROOT_DIR, WHISPER_DIR)}...`);
await installWhisperCpp({ to: WHISPER_DIR, version: "1.5.5" });
await downloadWhisperModel({ model, folder: WHISPER_DIR });

const tempWav = path.join(path.dirname(outPath), `.${baseName}-16k.wav`);
console.log(`🎧 Extracting 16kHz WAV from ${path.relative(ROOT_DIR, inputPath)}...`);
execSync(`"${FFMPEG}" -y -i "${inputPath}" -ar 16000 -ac 1 -c:a pcm_s16le "${tempWav}"`, {
  stdio: "inherit",
});

try {
  console.log(`🗣️ Transcribing locally (lang=${language}, word-level timestamps)...`);
  const whisperCppOutput = await transcribe({
    model,
    whisperPath: WHISPER_DIR,
    whisperCppVersion: "1.5.5",
    inputPath: tempWav,
    tokenLevelTimestamps: true,
    language: language === "auto" ? undefined : language,
  });

  const { captions } = toCaptions({ whisperCppOutput });
  const wordTimings = captions.map((c) => ({
    word: c.text.trim(),
    startMs: c.startMs,
    endMs: c.endMs,
  }));

  fs.writeFileSync(
    outPath,
    JSON.stringify({ model, language, captions, wordTimings }, null, 2)
  );
  console.log(`✓ Saved ${captions.length} word-level captions to ${path.relative(ROOT_DIR, outPath)}`);
} finally {
  if (fs.existsSync(tempWav)) {
    fs.unlinkSync(tempWav);
  }
}
