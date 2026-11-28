#!/usr/bin/env node
/**
 * Universal TTS Engine — Video Generation Skill
 *
 * Usage:
 *   node scripts/tts-engine.mjs --input=scripts/my-story-input.json [options]
 *
 * Options:
 *   --input=<path>          Story input JSON (required, has scenes[] with narration fields)
 *   --prefix=<str>          Audio filename prefix (default: auto from input filename, e.g. "vo-jamal")
 *   --provider=<str>        TTS backend: cartesia (default) | openai | elevenlabs | free
 *   --apiKey=<str>          API key (or set CARTESIA_API_KEY / OPENAI_API_KEY / ELEVENLABS_API_KEY)
 *   --voiceId=<str>         Voice ID for Cartesia/ElevenLabs
 *   --voice=<str>           Voice name for OpenAI
 *   --model=<str>           Model ID
 *   --lang=<str>            Language code override (default: auto-detect, bn for Bengali)
 *   --padding=<float>       Silence gap after each clip in seconds (default: 0.35)
 *   --out=<path>            Where to write updated story-input JSON with audio timing (default: overwrites input)
 *
 * After running, the input JSON is updated in-place with:
 *   - audioSrc, start, duration, audioDuration, durationInFrames on each scene
 * Then run:
 *   node scripts/build-story-timeline.mjs --input=scripts/my-story-input.json
 */

import fs from "node:fs/promises";
import { existsSync, mkdirSync, symlinkSync, lstatSync } from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");

// ─── Arg Parser ─────────────────────────────────────────────────────────────
function parseArgs() {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      if (eq !== -1) {
        args[arg.slice(2, eq)] = arg.slice(eq + 1);
      } else {
        args[arg.slice(2)] = true;
      }
    }
  }
  return args;
}

// ─── Language Detection ───────────────────────────────────────────────────────
function detectLanguage(text) {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[áéíóúñ¿¡]/i.test(text)) return "es";
  return "en";
}

// ─── TTS Providers ───────────────────────────────────────────────────────────
async function ttsCartesia(text, outputPath, voiceId, model, apiKey) {
  const key = apiKey || process.env.CARTESIA_API_KEY;
  if (!key) throw new Error("No Cartesia API key. Set CARTESIA_API_KEY or pass --apiKey=");

  const res = await fetch("https://api.cartesia.ai/tts/bytes", {
    method: "POST",
    headers: {
      "X-API-Key": key,
      "Cartesia-Version": "2024-06-10",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model_id: model || "sonic-3.6",
      transcript: text,
      voice: { mode: "id", id: voiceId || "314be1d2-3d14-468d-be40-08a1af7df49d" },
      output_format: { container: "mp3", encoding: "mp3", sample_rate: 44100 },
      language: detectLanguage(text)
    })
  });
  if (!res.ok) throw new Error(`Cartesia error: ${await res.text()}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, buf);
}

async function ttsOpenAI(text, outputPath, voice, model, apiKey) {
  const key = apiKey || process.env.OPENAI_API_KEY;
  if (!key) throw new Error("No OpenAI API key. Set OPENAI_API_KEY or pass --apiKey=");
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: model || "tts-1", voice: voice || "alloy", input: text })
  });
  if (!res.ok) throw new Error(`OpenAI TTS error (${res.status}): ${await res.text()}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, buf);
}

async function ttsElevenLabs(text, outputPath, voiceId, model, apiKey) {
  const key = apiKey || process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("No ElevenLabs API key. Set ELEVENLABS_API_KEY or pass --apiKey=");
  const targetVoice = voiceId || "pNInz6obpgDQGcFmaJgB"; // Default: Adam (Rich expressive voice)

  let attempts = 0;
  while (attempts < 3) {
    attempts++;
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${targetVoice}`, {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: model || "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.8,
          style: 0.35,
          use_speaker_boost: true
        }
      })
    });

    if (res.status === 429) {
      console.warn(`    ⚠ Rate limit (429), waiting 2.5s before retry (attempt ${attempts}/3)...`);
      await new Promise((r) => setTimeout(r, 2500));
      continue;
    }

    if (!res.ok) throw new Error(`ElevenLabs error (${res.status}): ${await res.text()}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, buf);
    // Safe delay to respect rate limits
    await new Promise((r) => setTimeout(r, 800));
    return;
  }
  throw new Error("ElevenLabs failed after 3 attempts due to rate limit.");
}

async function ttsEdge(text, outputPath, voice, lang) {
  const { EdgeTTS } = await import(path.join(TEMPLATE_DIR, "node_modules/node-edge-tts/dist/edge-tts.js"));
  const detectedLang = lang || detectLanguage(text);
  const defaultVoice = detectedLang === "bn" ? "bn-BD-PradeepNeural" : "en-US-AndrewMultilingualNeural";
  
  let attempts = 0;
  while (attempts < 5) {
    attempts++;
    try {
      const tts = new EdgeTTS({
        voice: voice || defaultVoice,
        lang: detectedLang === "bn" ? "bn-BD" : "en-US"
      });
      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await tts.ttsPromise(text, outputPath);
      await new Promise((r) => setTimeout(r, 1200));
      return;
    } catch (err) {
      if (attempts < 5) {
        console.warn(`    ⚠ Edge TTS transient error (${err?.message || err || "socket closed"}), retrying (${attempts}/5)...`);
        await new Promise((r) => setTimeout(r, 2000 * attempts));
        continue;
      }
      throw err;
    }
  }
}

async function ttsGemini(text, outputPath, voice, model, apiKey) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) throw new Error("No Gemini API key. Set GEMINI_API_KEY or pass --apiKey=");

  const targetModel = model || "gemini-3.8-flash-tts";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${key}`;

  let attempts = 0;
  while (attempts < 8) {
    attempts++;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice || "Charon" }
            }
          }
        }
      })
    });

    if (res.status === 429) {
      console.warn(`    ⚠ Rate limit (429 - 3 RPM limit on Gemini Free Tier). Waiting 62s for full quota window reset (attempt ${attempts}/8)...`);
      await new Promise((r) => setTimeout(r, 62000));
      continue;
    }

    if (!res.ok) throw new Error(`Gemini Audio error (${res.status}): ${await res.text()}`);
    const data = await res.json();
    const part = data.candidates?.[0]?.content?.parts?.[0];
    if (!part?.inlineData?.data) throw new Error("No audio returned from Gemini");
    const wavBuf = Buffer.from(part.inlineData.data, "base64");

    const tmpWav = outputPath.replace(/\.mp3$/, ".tmp.wav");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(tmpWav, wavBuf);

    try {
      const ffmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
      execSync(`"${ffmpeg}" -y -i "${tmpWav}" -b:a 192k "${outputPath}"`, { stdio: "ignore" });
      await fs.unlink(tmpWav).catch(() => { });
    } catch {
      await fs.rename(tmpWav, outputPath);
    }

    // Safe pause between calls to respect 3 RPM rate limit on Gemini Free Tier
    await new Promise((r) => setTimeout(r, 22000));
    return;
  }
  throw new Error("Gemini Audio failed after 8 attempts due to rate limit.");
}

async function ttsFree(text, outputPath, lang) {
  const detectedLang = lang || detectLanguage(text);
  // Split long text to avoid Google TTS truncation
  const parts = text.length > 150
    ? text.split(/(?<=[।?!.,\n])/).reduce((acc, p) => {
      if (!acc.length || (acc[acc.length - 1] + p).length > 140) acc.push(p.trim());
      else acc[acc.length - 1] += p;
      return acc;
    }, []).filter(Boolean)
    : [text.trim()];

  const buffers = [];
  for (const chunk of parts) {
    if (!chunk) continue;
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${detectedLang}&q=${encodeURIComponent(chunk)}`;
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`Free TTS failed: ${res.statusText}`);
    buffers.push(Buffer.from(await res.arrayBuffer()));
  }
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, Buffer.concat(buffers));
}

// ─── Duration Probe & Audio Normalization (Broadcast Standard) ────────────────
function normalizeAudioLoudness(filePath) {
  const gnuFfmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
  const bin = existsSync(gnuFfmpeg) ? gnuFfmpeg : "ffmpeg";
  const tmpOut = filePath + ".norm.mp3";
  try {
    // Target: ITU-R BS.1770-4 -16 LUFS, -2.0 dBTP (voice-and-audio standard)
    execSync(
      `"${bin}" -y -i "${filePath}" -af "loudnorm=I=-16:TP=-2.0:LRA=11" -c:a libmp3lame -q:a 2 "${tmpOut}"`,
      { cwd: TEMPLATE_DIR, stdio: "ignore" }
    );
    if (existsSync(tmpOut)) {
      execSync(`mv "${tmpOut}" "${filePath}"`);
    }
  } catch {
    // Graceful fallback if ffmpeg fails
  }
}

function probeDuration(filePath) {
  const gnuProbe = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffprobe");
  const bin = existsSync(gnuProbe) ? gnuProbe : "npx remotion ffprobe";
  try {
    const out = execSync(
      `"${bin}" -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${filePath}"`,
      { cwd: TEMPLATE_DIR, encoding: "utf-8" }
    ).trim();
    const sec = parseFloat(out);
    return isNaN(sec) ? 3.0 : sec;
  } catch {
    console.warn(`⚠ Could not probe ${path.basename(filePath)}, using 3s fallback.`);
    return 3.0;
  }
}

function ensureGeneratedBridge() {
  const genDir = path.join(ROOT_DIR, "generated");
  const linkPath = path.join(TEMPLATE_DIR, "public", "generated");
  mkdirSync(genDir, { recursive: true });
  try {
    const stat = lstatSync(linkPath);
    if (!stat.isSymbolicLink()) return;
  } catch {
    symlinkSync("../../generated", linkPath);
  }
}

function resolveProjectSlug(inputPath, projectArg) {
  if (projectArg) return String(projectArg).replace(/[^a-zA-Z0-9_-]/g, "-");
  const rel = path.relative(path.join(ROOT_DIR, "generated"), inputPath);
  if (rel && !rel.startsWith("..") && !path.isAbsolute(rel)) {
    const first = rel.split(path.sep)[0];
    if (first) return first;
  }
  return null;
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  const args = parseArgs();

  if (!args.input) {
    console.error("❌ Usage: node scripts/tts-engine.mjs --input=generated/<project>/input.json");
    process.exit(1);
  }

  const inputPath = path.resolve(ROOT_DIR, args.input);
  if (!existsSync(inputPath)) {
    console.error(`❌ Input file not found: ${inputPath}`);
    process.exit(1);
  }

  const storyData = JSON.parse(await fs.readFile(inputPath, "utf-8"));
  const scenes = storyData.scenes || [];
  if (!scenes.length) {
    console.error("❌ No scenes found in input JSON.");
    process.exit(1);
  }

  const projectSlug = resolveProjectSlug(inputPath, args.project);
  if (projectSlug) ensureGeneratedBridge();

  // Auto-derive file prefix from input filename: "scripts/jamal-story-input.json" → "vo-jamal"
  const baseName = path.basename(inputPath, ".json").replace(/-story-input$/, "").replace(/-input$/, "");
  const prefix = args.prefix || `vo-${baseName}`;

  // Provider selection: CLI arg > env var > default
  const provider = args.provider ||
    (process.env.ELEVENLABS_API_KEY ? "elevenlabs" :
      process.env.GEMINI_API_KEY ? "gemini" :
        process.env.CARTESIA_API_KEY ? "cartesia" :
          process.env.OPENAI_API_KEY ? "openai" : "edge");

  const padding = parseFloat(args.padding ?? 0.35);

  console.log(`\n🎙 TTS Engine — ${provider.toUpperCase()}`);
  console.log(`📋 Input  : ${args.input}`);
  if (projectSlug) console.log(`📁 Project: generated/${projectSlug}/`);
  console.log(`🔖 Prefix : ${prefix}`);
  console.log(`📦 Scenes : ${scenes.length}\n`);

  let currentTime = 0;

  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const narration = scene.ttsText || scene.narration || scene.text || "";
    if (!narration) {
      console.log(`  [Scene ${i + 1}] ⚠ No narration, skipping audio.`);
      continue;
    }

    const filename = projectSlug
      ? `generated/${projectSlug}/audio/vo-${i + 1}.mp3`
      : `media/${prefix}-${i + 1}.mp3`;
    const fullOut = projectSlug
      ? path.join(ROOT_DIR, filename)
      : path.join(TEMPLATE_DIR, "public", filename);
    const shortText = narration.slice(0, 45).replace(/\n/g, " ");

    const alreadyExists = existsSync(fullOut) && (await fs.stat(fullOut)).size > 1000;
    if (alreadyExists) {
      console.log(`  [${i + 1}/${scenes.length}] ♻ (Cached) "${shortText}..."`);
    } else {
      console.log(`  [${i + 1}/${scenes.length}] "${shortText}..."`);
      try {
        if (provider === "elevenlabs") {
          await ttsElevenLabs(narration, fullOut, args.voiceId || scene.voiceId, args.model, args.apiKey);
        } else if (provider === "gemini") {
          await ttsGemini(narration, fullOut, args.voice || scene.voice, args.model, args.apiKey);
        } else if (provider === "cartesia") {
          await ttsCartesia(narration, fullOut, args.voiceId || scene.voiceId, args.model, args.apiKey);
        } else if (provider === "openai") {
          await ttsOpenAI(narration, fullOut, args.voice || scene.voice, args.model, args.apiKey);
        } else if (provider === "edge") {
          await ttsEdge(narration, fullOut, args.voice || scene.voice, args.lang || scene.lang);
        } else {
          await ttsFree(narration, fullOut, args.lang || scene.lang);
        }
        // Normalize loudness to broadcast standard (-16 LUFS, -2.0 dBTP)
        normalizeAudioLoudness(fullOut);
      } catch (err) {
        console.error(`  ❌ Scene ${i + 1} failed: ${err.message}`);
        process.exit(1);
      }
    }

    const audioDuration = probeDuration(fullOut);
    const sceneDuration = parseFloat((audioDuration + padding).toFixed(2));
    const fps = storyData.fps || 30;
    const incomingTransition = i > 0 ? (scene.transition || storyData.defaultTransition) : undefined;
    const transitionFrames =
      incomingTransition && incomingTransition.type && incomingTransition.type !== "none"
        ? (incomingTransition.durationFrames || 12)
        : 0;
    const overlapSec = transitionFrames > 0 ? transitionFrames / fps : 0;
    const sceneStart = Math.max(0, parseFloat((currentTime - overlapSec).toFixed(2)));

    // Write timing back into the scene
    scene.audioSrc = filename;
    scene.start = sceneStart;
    scene.duration = sceneDuration;
    scene.audioDuration = parseFloat(audioDuration.toFixed(3));
    scene.durationInFrames = Math.round(sceneDuration * fps);

    console.log(`     ✓ ${filename} — ${audioDuration.toFixed(2)}s audio → ${sceneDuration.toFixed(2)}s scene (start: ${sceneStart.toFixed(2)}s)`);
    currentTime = sceneStart + sceneDuration;
  }

  const totalDuration = parseFloat(currentTime.toFixed(2));

  // Write updated story input (with audio timing embedded) back to file
  const outPath = args.out ? path.resolve(ROOT_DIR, args.out) : inputPath;
  await fs.writeFile(outPath, JSON.stringify(storyData, null, 2));

  console.log(`\n✅ All ${scenes.length} audio clips generated!`);
  console.log(`⏱  Total duration : ${totalDuration}s`);
  console.log(`💾 Updated input  : ${path.relative(ROOT_DIR, outPath)}`);
  console.log(`\nNext step:`);
  console.log(`  node scripts/build-story-timeline.mjs --input=${path.relative(ROOT_DIR, outPath)}\n`);
}

main().catch(err => {
  console.error("TTS error:", err.message);
  process.exit(1);
});
