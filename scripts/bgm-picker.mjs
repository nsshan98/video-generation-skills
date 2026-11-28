#!/usr/bin/env node
/**
 * Smart Mood-Aware Royalty-Free BGM Picker (Zero-Repeat Mixkit Selector + FFmpeg Normalizer).
 * Automatically matches video mood/type, avoids repeating recently used tracks across videos,
 * trims to target duration with smooth fade-out, and normalizes to -14 LUFS via Remotion FFmpeg.
 * Falls back cleanly to `scripts/bgm-synth.mjs` if offline.
 *
 * Usage:
 *   node scripts/bgm-picker.mjs --mood=tech --duration=38 --out=generated/<name>/audio/bgm.mp3
 *   node scripts/bgm-picker.mjs --prompt="website login demo for gym SaaS" --project=my-demo --duration=40
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");
const bundledFfmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
const FFMPEG = fs.existsSync(bundledFfmpeg) ? bundledFfmpeg : "ffmpeg";
const HISTORY_FILE = path.join(ROOT_DIR, "generated/.bgm-history.json");

const MOOD_CATEGORIES = {
  apple_launch: ["technology", "electronica", "percussion"],
  web_demo: ["technology", "electronica", "dance"],
  fitness: ["hip-hop", "dance", "percussion", "electronica"],
  funk: ["funk", "hip-hop", "percussion"],
  explainer: ["technology", "ambient", "chill"],
  story: ["ambient", "chill", "cinematic"],
  cinematic: ["cinematic", "ambient", "orchestral"],
};

// Curated verified fallback Mixkit catalog IDs in case live page scan yields few results
const VERIFIED_POOLS = {
  apple_launch: [
    { id: "130", title: "Tech House vibes", url: "https://assets.mixkit.co/music/130/130.mp3" },
    { id: "744", title: "House 02", url: "https://assets.mixkit.co/music/744/744.mp3" },
    { id: "371", title: "Cat Walk", url: "https://assets.mixkit.co/music/371/371.mp3" },
    { id: "872", title: "Gimme that Groove!", url: "https://assets.mixkit.co/music/872/872.mp3" },
    { id: "1167", title: "Close Up", url: "https://assets.mixkit.co/music/1167/1167.mp3" },
  ],
  web_demo: [
    { id: "744", title: "House 02", url: "https://assets.mixkit.co/music/744/744.mp3" },
    { id: "371", title: "Cat Walk", url: "https://assets.mixkit.co/music/371/371.mp3" },
    { id: "623", title: "Deep Urban", url: "https://assets.mixkit.co/music/623/623.mp3" },
    { id: "1167", title: "Close Up", url: "https://assets.mixkit.co/music/1167/1167.mp3" },
    { id: "175", title: "Digital Clouds", url: "https://assets.mixkit.co/music/175/175.mp3" },
  ],
  fitness: [
    { id: "738", title: "Hip Hop 02", url: "https://assets.mixkit.co/music/738/738.mp3" },
    { id: "130", title: "Tech House vibes", url: "https://assets.mixkit.co/music/130/130.mp3" },
    { id: "474", title: "What About Action?", url: "https://assets.mixkit.co/music/474/474.mp3" },
    { id: "288", title: "One More Dance", url: "https://assets.mixkit.co/music/288/288.mp3" },
    { id: "349", title: "Basketball Training", url: "https://assets.mixkit.co/music/349/349.mp3" },
  ],
  funk: [
    { id: "872", title: "Gimme that Groove!", url: "https://assets.mixkit.co/music/872/872.mp3" },
    { id: "1140", title: "Funkee Monkeee", url: "https://assets.mixkit.co/music/1140/1140.mp3" },
    { id: "1147", title: "Midnight Funk", url: "https://assets.mixkit.co/music/1147/1147.mp3" },
    { id: "1077", title: "Sounds Good", url: "https://assets.mixkit.co/music/1077/1077.mp3" },
  ],
  explainer: [
    { id: "1167", title: "Close Up", url: "https://assets.mixkit.co/music/1167/1167.mp3" },
    { id: "175", title: "Digital Clouds", url: "https://assets.mixkit.co/music/175/175.mp3" },
    { id: "623", title: "Deep Urban", url: "https://assets.mixkit.co/music/623/623.mp3" },
    { id: "729", title: "Pop Track 03", url: "https://assets.mixkit.co/music/729/729.mp3" },
  ],
  story: [
    { id: "132", title: "Hazy After Hours", url: "https://assets.mixkit.co/music/132/132.mp3" },
    { id: "184", title: "Vastness", url: "https://assets.mixkit.co/music/184/184.mp3" },
    { id: "593", title: "Opalescent", url: "https://assets.mixkit.co/music/593/593.mp3" },
  ],
  cinematic: [
    { id: "32", title: "Driving Ambition", url: "https://assets.mixkit.co/music/32/32.mp3" },
    { id: "676", title: "Epical Drums 01", url: "https://assets.mixkit.co/music/676/676.mp3" },
    { id: "140", title: "Cyberpunk City", url: "https://assets.mixkit.co/music/140/140.mp3" },
  ],
};

function parseArgs() {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const idx = arg.indexOf("=");
      if (idx === -1) args[arg.slice(2)] = true;
      else args[arg.slice(2, idx)] = arg.slice(idx + 1);
    }
  }
  return args;
}

function inferMood(promptText = "", explicitMood = "") {
  if (explicitMood && MOOD_CATEGORIES[explicitMood]) return explicitMood;
  const p = promptText.toLowerCase();
  if (/web|website|saas|browser|url|login|dashboard|portal/.test(p)) return "web_demo";
  if (/gym|fitness|workout|sport|athlete|train|energy/.test(p)) return "fitness";
  if (/apple|launch|play store|app store|promo|kinetic|product/.test(p)) return "apple_launch";
  if (/funk|groove|funny|meme|comedy|playful/.test(p)) return "funk";
  if (/epic|dramatic|trailer|hacker|crime|suspense/.test(p)) return "cinematic";
  if (/story|doc|emotional|life|village|journey/.test(p)) return "story";
  return "explainer";
}

function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const data = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
      return Array.isArray(data.recentIds) ? data.recentIds : [];
    }
  } catch {}
  return [];
}

function saveHistory(id, title, mood) {
  try {
    fs.mkdirSync(path.dirname(HISTORY_FILE), { recursive: true });
    const recent = loadHistory().filter((x) => x !== id);
    recent.unshift(id);
    fs.writeFileSync(
      HISTORY_FILE,
      JSON.stringify({ recentIds: recent.slice(0, 10), lastPick: { id, title, mood, at: new Date().toISOString() } }, null, 2)
    );
  } catch {}
}

async function fetchMixkitCategory(category) {
  const res = await fetch(`https://mixkit.co/free-stock-music/${category}/`, {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) return [];
  const html = await res.text();
  const cards = html.split('class="item-grid__item"').slice(1, 18);
  const found = [];
  for (const c of cards) {
    const title = (c.match(/item-grid-card__title[^>]*>([^<]+)</) || [])[1]?.trim() || "Track";
    const mp3 = (c.match(/https:\/\/assets\.mixkit\.co\/music\/(\d+)\/\1\.mp3/) || [])[0];
    const id = mp3 ? mp3.match(/\/(\d+)\.mp3$/)?.[1] : null;
    if (id && mp3) found.push({ id, title: title.replace(/&#39;/g, "'"), url: mp3 });
  }
  return found;
}

function applyFadeAndNormalize(rawMp3Path, outMp3Path, durationSec, fadeOutSec) {
  const tmpWav = outMp3Path.replace(/\.mp3$/i, ".tmp.wav");
  execSync(
    `"${FFMPEG}" -y -stream_loop -1 -i "${rawMp3Path}" -t ${durationSec} -af "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -ar 48000 "${tmpWav}"`,
    { stdio: "pipe" }
  );

  // Smooth fade-in (0.12s) and fade-out directly on 16-bit 48kHz stereo PCM
  const buf = fs.readFileSync(tmpWav);
  const idx = buf.indexOf(Buffer.from("data"));
  if (idx !== -1) {
    const dataStart = idx + 8;
    const totalSamples = Math.floor((buf.length - dataStart) / 4);
    const fadeInSamples = Math.min(totalSamples, Math.floor(0.12 * 48000));
    const fadeOutSamples = Math.min(totalSamples, Math.floor(fadeOutSec * 48000));
    for (let i = 0; i < fadeInSamples; i++) {
      const g = i / fadeInSamples;
      const off = dataStart + i * 4;
      buf.writeInt16LE(Math.round(buf.readInt16LE(off) * g), off);
      buf.writeInt16LE(Math.round(buf.readInt16LE(off + 2) * g), off + 2);
    }
    const startFade = Math.max(0, totalSamples - fadeOutSamples);
    for (let i = startFade; i < totalSamples; i++) {
      const g = Math.max(0, (totalSamples - i) / fadeOutSamples);
      const off = dataStart + i * 4;
      buf.writeInt16LE(Math.round(buf.readInt16LE(off) * g), off);
      buf.writeInt16LE(Math.round(buf.readInt16LE(off + 2) * g), off + 2);
    }
    fs.writeFileSync(tmpWav, buf);
  }

  execSync(`"${FFMPEG}" -y -i "${tmpWav}" -c:a libmp3lame -b:a 192k "${outMp3Path}"`, { stdio: "pipe" });
  fs.rmSync(tmpWav, { force: true });
}

async function main() {
  const args = parseArgs();
  const mood = inferMood(String(args.prompt || ""), String(args.mood || ""));
  const durationSec = Math.max(8, Number(args.duration || 40));
  const fadeOutSec = Math.min(3, Math.max(0.6, Number(args.fadeOut || 1.8)));

  let outPath = args.out ? path.resolve(ROOT_DIR, String(args.out)) : null;
  if (!outPath && args.project) {
    const slug = String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-");
    outPath = path.join(ROOT_DIR, "generated", slug, "audio", "bgm-selected.mp3");
  }
  if (!outPath) outPath = path.join(ROOT_DIR, "generated/bgm-selected.mp3");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const recentIds = new Set(loadHistory());
  if (args.avoid) {
    for (const id of String(args.avoid).split(",")) recentIds.add(id.trim());
  }

  let pool = [];
  const categories = MOOD_CATEGORIES[mood] || ["technology", "electronica"];
  try {
    const fetched = await Promise.all(categories.slice(0, 2).map(fetchMixkitCategory));
    pool = fetched.flat();
  } catch {}

  if (pool.length === 0) {
    pool = [...(VERIFIED_POOLS[mood] || VERIFIED_POOLS.apple_launch)];
  }

  // Deduplicate and prefer tracks NOT in recentIds
  const byId = new Map();
  for (const item of pool) if (!byId.has(item.id)) byId.set(item.id, item);
  const allTracks = [...byId.values()];
  const freshTracks = allTracks.filter((t) => !recentIds.has(t.id));
  const candidates = freshTracks.length > 0 ? freshTracks : allTracks;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];

  const rawTmp = outPath.replace(/\.mp3$/i, ".raw.mp3");
  try {
    const resp = await fetch(pick.url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const arr = await resp.arrayBuffer();
    fs.writeFileSync(rawTmp, Buffer.from(arr));
    applyFadeAndNormalize(rawTmp, outPath, durationSec, fadeOutSec);
    fs.rmSync(rawTmp, { force: true });
    saveHistory(pick.id, pick.title, mood);

    const relOut = path.relative(ROOT_DIR, outPath);
    console.log(JSON.stringify({ ok: true, mood, trackId: pick.id, title: pick.title, out: relOut, durationSec }));
  } catch (err) {
    fs.rmSync(rawTmp, { force: true });
    console.warn(`⚠ Mixkit download failed (${err.message}); falling back to procedural bgm-synth.mjs`);
    execSync(`node "${path.join(__dirname, "bgm-synth.mjs")}" --out="${outPath}" --duration=${durationSec}`, {
      stdio: "inherit",
    });
  }
}

main();
