#!/usr/bin/env node
/**
 * Procedural Apple-Style Minimalist Electronic BGM Synthesizer (100% original, zero external deps).
 * Synthesizes a tight 124 BPM percussive electronic groove (kick, hats, clap, sub-bass, pluck chords)
 * and encodes to normalized MP3 via Remotion's bundled FFmpeg.
 *
 * Usage:
 *   node scripts/bgm-synth.mjs --out=generated/<project>/audio/bgm.mp3 [--bpm=124] [--duration=28]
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

const SAMPLE_RATE = 44100;

function parseArgs() {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const [k, v] = arg.slice(2).split("=");
      args[k] = v ?? true;
    }
  }
  return args;
}

function writeStereoWav(left, right, outPath) {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 4, 40);

  for (let i = 0; i < n; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
}

// Deterministic pseudo-random noise for crisp percussion
function hashNoise(idx) {
  let x = (idx * 1103515245 + 12345) & 0x7fffffff;
  return (x / 0x3fffffff) - 1;
}

function addKick(bufL, bufR, startSample, gain = 0.72) {
  const len = Math.floor(0.24 * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len && startSample + i < bufL.length; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 48 + 115 * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 14) * Math.min(1, t / 0.002);
    const click = Math.exp(-t * 180) * 0.25;
    const s = (Math.sin(phase) * env + click * hashNoise(i)) * gain;
    bufL[startSample + i] += s;
    bufR[startSample + i] += s;
  }
}

function addClapSnap(bufL, bufR, startSample, gain = 0.34) {
  const len = Math.floor(0.16 * SAMPLE_RATE);
  for (let i = 0; i < len && startSample + i < bufL.length; i++) {
    const t = i / SAMPLE_RATE;
    const burst =
      (t < 0.012 ? 1 : t < 0.024 ? 0.8 : t < 0.036 ? 0.9 : Math.exp(-(t - 0.036) * 28));
    const tone = Math.sin(2 * Math.PI * 195 * t) * Math.exp(-t * 35) * 0.3;
    const n = hashNoise(startSample + i * 7) * burst;
    const s = (n * 0.75 + tone) * gain;
    bufL[startSample + i] += s * 0.95;
    bufR[startSample + i] += s * 1.05;
  }
}

function addHat(bufL, bufR, startSample, isOpen = false, gain = 0.16) {
  const dur = isOpen ? 0.12 : 0.045;
  const len = Math.floor(dur * SAMPLE_RATE);
  let prev = 0;
  for (let i = 0; i < len && startSample + i < bufL.length; i++) {
    const t = i / SAMPLE_RATE;
    const raw = hashNoise(startSample + i * 13);
    const hp = raw - prev * 0.85; // simple high-pass shimmer
    prev = raw;
    const env = Math.exp(-t * (isOpen ? 26 : 85));
    const s = hp * env * gain;
    bufL[startSample + i] += s * 1.08;
    bufR[startSample + i] += s * 0.92;
  }
}

function addSubBass(bufL, bufR, startSample, freq, durSec, gain = 0.42) {
  const len = Math.floor(durSec * SAMPLE_RATE);
  let phase = 0;
  for (let i = 0; i < len && startSample + i < bufL.length; i++) {
    const t = i / SAMPLE_RATE;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.012) * Math.exp(-t * 3.8);
    // Warm fundamental + subtle 2nd harmonic saturation
    const s = (Math.sin(phase) * 0.85 + Math.sin(phase * 2) * 0.15) * env * gain;
    bufL[startSample + i] += s;
    bufR[startSample + i] += s;
  }
}

function addPluck(bufL, bufR, startSample, freq, durSec, pan = 0, gain = 0.22) {
  const len = Math.floor(durSec * SAMPLE_RATE);
  let phase = 0;
  const gL = gain * (1 - Math.max(0, pan) * 0.4);
  const gR = gain * (1 - Math.max(0, -pan) * 0.4);
  for (let i = 0; i < len && startSample + i < bufL.length; i++) {
    const t = i / SAMPLE_RATE;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 9.5);
    const body =
      Math.sin(phase) * 0.65 +
      Math.sin(phase * 2) * 0.22 * Math.exp(-t * 14) +
      Math.sin(phase * 3) * 0.13 * Math.exp(-t * 22);
    bufL[startSample + i] += body * env * gL;
    bufR[startSample + i] += body * env * gR;
  }
}

function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

const args = parseArgs();
const bpm = Number(args.bpm || 124);
const durationSec = Number(args.duration || 29);
const outPath = args.out
  ? path.resolve(ROOT_DIR, args.out)
  : path.join(ROOT_DIR, "generated/bgm-124bpm.mp3");

const totalSamples = Math.floor(durationSec * SAMPLE_RATE);
const left = new Float32Array(totalSamples);
const right = new Float32Array(totalSamples);

const stepSec = 60 / bpm / 4; // 16th note duration
const totalSteps = Math.floor(durationSec / stepSec);

// Sleek Apple-style minor progression (F minor -> Ab major -> Eb major -> C minor)
const chordRoots = [41, 44, 39, 36]; // F2, Ab2, Eb2, C2 (bass)
const arpChords = [
  [65, 68, 72, 75], // Fm7
  [68, 72, 75, 79], // Abmaj7
  [63, 67, 70, 75], // Ebadd9
  [60, 63, 67, 72], // Cm7
];

for (let step = 0; step < totalSteps; step++) {
  const startSample = Math.floor(step * stepSec * SAMPLE_RATE);
  const stepInBar = step % 16;
  const barIdx = Math.floor(step / 16) % 4;
  const isIntro = step < 16; // First bar: clean minimal pulse build-up
  const isOutro = step >= totalSteps - 16;

  // Kick on every quarter note (steps 0, 4, 8, 12) + subtle syncopation on step 14 every 2nd bar
  if (stepInBar % 4 === 0 && !isOutro) {
    addKick(left, right, startSample, isIntro ? 0.52 : 0.72);
  } else if (!isIntro && !isOutro && barIdx % 2 === 1 && stepInBar === 14) {
    addKick(left, right, startSample, 0.45);
  }

  // Snappy rim/clap on beats 2 & 4 (steps 4, 12)
  if (!isIntro && !isOutro && (stepInBar === 4 || stepInBar === 12)) {
    addClapSnap(left, right, startSample, 0.34);
  }

  // Crisp 16th/8th hi-hat drive
  if (!isOutro) {
    if (stepInBar % 4 === 2) {
      addHat(left, right, startSample, true, 0.16); // Offbeat open shimmer
    } else if (stepInBar % 2 === 0 || !isIntro) {
      addHat(left, right, startSample, false, stepInBar % 2 === 0 ? 0.12 : 0.07);
    }
  }

  // Groovy sub-bass pattern (steps 0, 3, 6, 8, 11)
  if (!isIntro && !isOutro && [0, 3, 6, 8, 11].includes(stepInBar)) {
    const rootMidi = chordRoots[barIdx];
    const noteMidi = stepInBar === 11 ? rootMidi + 7 : rootMidi;
    addSubBass(left, right, startSample, midiToHz(noteMidi), stepSec * 2.6, 0.44);
  }

  // Crisp pluck arpeggio every 8th note (even steps)
  if (!isOutro && stepInBar % 2 === 0) {
    const chord = arpChords[barIdx];
    const arpNote = chord[(stepInBar / 2) % chord.length];
    const pan = ((stepInBar / 2) % 2 === 0 ? -0.45 : 0.45);
    addPluck(left, right, startSample, midiToHz(arpNote), stepSec * 2.2, pan, isIntro ? 0.16 : 0.22);
  }
}

// Smooth 1.2s fade-out at tail
const fadeSamples = Math.floor(1.2 * SAMPLE_RATE);
for (let i = 0; i < fadeSamples && totalSamples - 1 - i >= 0; i++) {
  const g = i / fadeSamples;
  left[totalSamples - 1 - i] *= g;
  right[totalSamples - 1 - i] *= g;
}

const tmpWav = outPath.replace(/\.mp3$/, ".tmp.wav");
writeStereoWav(left, right, tmpWav);

if (outPath.endsWith(".mp3")) {
  execSync(
    `"${FFMPEG}" -y -i "${tmpWav}" -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a libmp3lame -b:a 192k "${outPath}"`,
    { stdio: "ignore" }
  );
  fs.unlinkSync(tmpWav);
}

console.log(`✓ Synthesized ${durationSec}s Apple-style ${bpm} BPM track → ${path.relative(ROOT_DIR, outPath)}`);
