#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import Ajv from "ajv";
import ffmpegPath from "../node_modules/ffmpeg-static/index.js";
import { sampleDesign, randomSeed, mulberry32 } from "../design/sample.js";
import { loadRegistry } from "../renderers/registry.js";
import { parameterDistance, NOVELTY_THRESHOLD } from "./design-distance.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const inputPath = args.find((a) => !a.startsWith("--"));
const outFlag = args.find((a) => a.startsWith("--out="));
const seedFlag = args.find((a) => a.startsWith("--seed="));
const voiceFlag = args.find((a) => a.startsWith("--voice-mode="));
const noHistory = args.includes("--no-history");

if (!inputPath) {
  console.error("Usage: node html-engine/scripts/build.mjs <script.json> [--out=generated/<name>/] [--seed=<n>]");
  process.exit(1);
}

const scriptData = JSON.parse(fs.readFileSync(path.resolve(inputPath), "utf8"));
const tmplName = scriptData.template;
const schemaPath = path.join(root, "html-engine/schemas", `${tmplName}.schema.json`);
const tmplPath = path.join(root, "html-engine/templates", `${tmplName}.html`);

if (!fs.existsSync(schemaPath) || !fs.existsSync(tmplPath)) {
  console.error(`❌ Unknown template "${tmplName}"`);
  process.exit(1);
}

const ajv = new Ajv({ allErrors: true });
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
const validate = ajv.compile(schema);
if (!validate(scriptData)) {
  console.error("❌ Schema validation failed:");
  for (const err of validate.errors) {
    console.error(`  - ${err.instancePath || "/"} ${err.message}`);
  }
  process.exit(1);
}

const registry = await loadRegistry();
const historyPath = path.join(root, "generated/.history.json");
let history = [];
if (!noHistory && fs.existsSync(historyPath)) {
  try { history = JSON.parse(fs.readFileSync(historyPath, "utf8")); } catch { history = []; }
}
const recent = history.slice(-15);

function buildCandidate(s) {
  const { design, repairs } = sampleDesign(s, {
    brand: scriptData.variation?.brand || (scriptData.brand ? { name: scriptData.brand } : null),
  });
  const Rblk = mulberry32(s ^ 0x9e3779b9);
  for (const [bName, list] of Object.entries(registry)) {
    if (list.length > 0 && design.blocks[bName]) {
      design.blocks[bName].family = list[Math.floor(Rblk() * list.length)].id;
    }
  }
  return { seed: s, design, repairs };
}

const explicitSeed = seedFlag ? Number(seedFlag.split("=")[1]) : scriptData.variation?.seed;
let chosen;
let resamples = 0;

if (explicitSeed != null && Number.isFinite(explicitSeed)) {
  chosen = buildCandidate(explicitSeed);
} else {
  for (let attempt = 0; attempt < 30; attempt++) {
    const cand = buildCandidate(randomSeed());
    const minDist = recent.length
      ? Math.min(...recent.map((h) => parameterDistance(cand.design, h.design)))
      : 1;
    const capHit =
      recent.filter((h) => h.design.composition?.caption?.form === cand.design.composition.caption.form).length >= 4 ||
      recent.filter((h) => h.design.blocks?.dataReveal?.family === cand.design.blocks.dataReveal.family).length >= 4 ||
      recent.filter((h) => h.design.typography?.displayFont === cand.design.typography.displayFont).length >= 4;
    if ((minDist >= NOVELTY_THRESHOLD && !capHit) || attempt === 29) {
      chosen = cand;
      break;
    }
    resamples++;
  }
  if (!noHistory) {
    history.push({ seed: chosen.seed, design: chosen.design });
    fs.mkdirSync(path.dirname(historyPath), { recursive: true });
    fs.writeFileSync(historyPath, JSON.stringify(history.slice(-30), null, 2));
  }
}

const { seed, design, repairs } = chosen;

// Bundle selected block renderers + shared helpers into window.__RENDERERS
const helpersSrc = fs
  .readFileSync(path.join(root, "html-engine/renderers/helpers.js"), "utf8")
  .replace(/export\s+/g, "");
const rendererBlocks = [];
for (const [bName, list] of Object.entries(registry)) {
  const fam = design.blocks[bName]?.family;
  const entry = list.find((x) => x.id === fam) || list[0];
  if (!entry) continue;
  const fullPath = entry.generated
    ? path.join(root, "html-engine", entry.file)
    : path.join(root, "html-engine/renderers", entry.file);
  const src = fs
    .readFileSync(fullPath, "utf8")
    .replace(/import\s+\{[^}]*\}\s+from\s+["'][^"']+["'];?\s*/g, "")
    .replace(/export\s+const\s+(?:id|block)\s*=[^\n]*\n?/g, "")
    .replace(/export\s+function\s+render/, "function render");
  rendererBlocks.push(`  "${bName}": (() => {\n${src}\n  return render;\n})()`);
}
const renderersBundle = `window.__RENDERERS = (() => {\n${helpersSrc}\nreturn {\n${rendererBlocks.join(",\n")}\n};\n})();`;

const outDir = outFlag
  ? path.resolve(outFlag.split("=")[1])
  : path.join(root, "generated", path.basename(inputPath, ".json"));
fs.mkdirSync(outDir, { recursive: true });

// Voice synthesis / file loading & duration chaining (Task E)
function probeAudioDuration(filePath) {
  const ffprobe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", filePath], { encoding: "utf8" });
  if (ffprobe.status === 0 && ffprobe.stdout.trim()) {
    const d = parseFloat(ffprobe.stdout.trim());
    if (Number.isFinite(d) && d > 0) return d;
  }
  const ff = spawnSync(ffmpegPath || "ffmpeg", ["-i", filePath, "-f", "null", "-"], { encoding: "utf8" });
  const m = ((ff.stderr || "") + (ff.stdout || "")).match(/Duration:\s*(\d+):(\d+):(\d+\.\d+)/);
  if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  throw new Error(`Could not probe audio duration for ${filePath}`);
}

const voiceCfg = scriptData.voice || { mode: "none" };
const voiceMode = voiceFlag ? voiceFlag.split("=")[1] : (voiceCfg.mode || "none");
const voiceManifest = { mode: voiceMode, hasVoice: false, lines: [], music: voiceCfg.music || null, totalDuration: scriptData.duration || 10 };

if (voiceMode === "tts" || voiceMode === "files") {
  const lineKey = tmplName === "story" ? "dialogue" : "captions";
  const rawLines = Array.isArray(scriptData[lineKey]) ? scriptData[lineKey] : [];
  const voiceDir = voiceMode === "files"
    ? path.resolve(voiceCfg.dir || path.join(path.dirname(path.resolve(inputPath)), "voice"))
    : path.join(outDir, "voice");
  fs.mkdirSync(voiceDir, { recursive: true });

  let EdgeTTSClass = null;
  if (voiceMode === "tts") {
    const mod = await import(path.join(root, "template/node_modules/node-edge-tts/dist/edge-tts.js"));
    EdgeTTSClass = mod.EdgeTTS;
  }

  let cursor = voiceCfg.leadIn ?? 0.5;
  const gap = voiceCfg.gap ?? 0.35;
  for (let i = 0; i < rawLines.length; i++) {
    const ln = rawLines[i];
    const lineId = ln.id || `line_${String(i + 1).padStart(2, "0")}`;
    let audioFile = null;
    if (voiceMode === "files") {
      for (const ext of [".wav", ".mp3"]) {
        const cand = path.join(voiceDir, `${lineId}${ext}`);
        if (fs.existsSync(cand)) { audioFile = cand; break; }
      }
      if (!audioFile) {
        const rootCandWav = path.join(root, "voice", `${lineId}.wav`);
        const rootCandMp3 = path.join(root, "voice", `${lineId}.mp3`);
        if (fs.existsSync(rootCandWav)) audioFile = rootCandWav;
        else if (fs.existsSync(rootCandMp3)) audioFile = rootCandMp3;
      }
      if (!audioFile) throw new Error(`Missing voice recording for ${lineId} in ${voiceDir} (.wav/.mp3)`);
    } else {
      audioFile = path.join(voiceDir, `${lineId}.mp3`);
      if (!fs.existsSync(audioFile)) {
        const isBn = /[\u0980-\u09FF]/.test(ln.text || "");
        const voiceName = (ln.who === "B" ? voiceCfg.voiceB : voiceCfg.voiceA) || voiceCfg.voice || (isBn ? "bn-BD-PradeepNeural" : "en-US-AndrewMultilingualNeural");
        const tts = new EdgeTTSClass({ voice: voiceName, lang: isBn ? "bn-BD" : "en-US" });
        await tts.ttsPromise(ln.text, audioFile);
      }
    }

    const dur = probeAudioDuration(audioFile);
    const start = (ln.start === "auto" || voiceCfg.autoChain || ln.start == null) ? Number(cursor.toFixed(3)) : Number(ln.start);
    const end = Number((start + dur).toFixed(3));
    cursor = end + gap;

    // Word timings: external .words.json if available, else proportional (marked approx: true)
    const wordsSidecar = audioFile.replace(/\.(wav|mp3)$/i, ".words.json");
    let words = null;
    let approx = true;
    if (fs.existsSync(wordsSidecar)) {
      words = JSON.parse(fs.readFileSync(wordsSidecar, "utf8"));
      approx = false;
    } else {
      const toks = String(ln.text || "").trim().split(/\s+/).filter(Boolean);
      const totalChars = toks.reduce((s, w) => s + w.length, 0) || 1;
      let wt = start;
      words = toks.map((w) => {
        const wd = (w.length / totalChars) * dur;
        const obj = { word: w, start: Number(wt.toFixed(3)), end: Number((wt + wd).toFixed(3)), approx: true };
        wt += wd;
        return obj;
      });
    }

    ln.id = lineId;
    ln.start = start;
    ln.end = end;
    ln.wordTimings = words;
    ln.approxTimings = approx;
    voiceManifest.lines.push({ id: lineId, text: ln.text, file: audioFile, start, end, duration: Number(dur.toFixed(3)), approx });
  }

  if (voiceManifest.lines.length > 0) {
    voiceManifest.hasVoice = true;
    const tail = voiceCfg.tail ?? 1.2;
    const totalDur = Number(Math.max(scriptData.duration || 0, cursor + tail).toFixed(2));
    scriptData.duration = totalDur;
    voiceManifest.totalDuration = totalDur;
  }
}

fs.writeFileSync(path.join(outDir, "voice-manifest.json"), JSON.stringify(voiceManifest, null, 2));

const engineJs = fs.readFileSync(path.join(root, "html-engine/core/engine.js"), "utf8");
let html = fs.readFileSync(tmplPath, "utf8");
html = html.replace(
  "<head>",
  `<head>\n  <script>window.__SCRIPT = ${JSON.stringify(scriptData)};\n  window.__DESIGN = ${JSON.stringify(design)};\n  ${renderersBundle}</script>`
);
html = html.replace(
  /import\s+\{[^}]+\}\s+from\s+"\.\.\/core\/engine\.js";/,
  engineJs.replace(/export\s+/g, "")
);

const outHtml = path.join(outDir, "index.html");
fs.writeFileSync(outHtml, html);
fs.writeFileSync(path.join(outDir, "variation.json"), JSON.stringify({ seed, repairs, resamples, design, duration: scriptData.duration, hasVoice: voiceManifest.hasVoice }, null, 2));
console.log(`✅ Built ${outHtml} (seed=${seed}, repairs=${repairs.length}, resamples=${resamples}, duration=${scriptData.duration}s, voice=${voiceMode})`);
