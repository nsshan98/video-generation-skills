#!/usr/bin/env node
/**
 * Procedural Pro NLE Trailer SFX Synthesizer (Zero-API WAV generator).
 * Generates Premiere/CapCut-style trailer sound hits into template/public/media/sfx/:
 *   - sub_boom.wav      : Deep 100Hz->34Hz cinematic sub-bass impact
 *   - riser_whoosh.wav  : Ascending tension sweep (110Hz->880Hz + breath)
 *   - glitch_hit.wav    : Crisp FM metallic glitch & strobe transient
 *   - shutter_snap.wav  : Tight double mechanical camera shutter snap
 *
 * Usage:
 *   node scripts/sfx-synth.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, "../template/public/media/sfx");
const SAMPLE_RATE = 44100;

function writeWav(filePath, samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(numSamples * 2, 40);

  let peak = 0;
  for (let i = 0; i < numSamples; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const scale = peak > 0 ? 0.85 / peak : 1;

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * scale));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

function deterministicRand(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

function synthSubBoom() {
  const dur = 0.95;
  const n = Math.floor(dur * SAMPLE_RATE);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 34 + 78 * Math.exp(-t * 11);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const subEnv = Math.exp(-t * 3.8) * Math.min(1, t / 0.008);
    const punch = deterministicRand(i) * Math.exp(-t * 65) * 0.65;
    out[i] = Math.tanh(Math.sin(phase) * 1.35) * subEnv + punch;
  }
  return out;
}

function synthRiserWhoosh() {
  const dur = 1.1;
  const n = Math.floor(dur * SAMPLE_RATE);
  const out = new Float32Array(n);
  let phase = 0;
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    const freq = 110 * Math.pow(8, p);
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const swell = Math.pow(p, 2.2) * (t > dur - 0.05 ? (dur - t) / 0.05 : 1);
    const noise = deterministicRand(i + 5000);
    const alpha = 0.03 + 0.35 * p;
    lp = lp + alpha * (noise - lp);
    out[i] = (Math.sin(phase) * 0.45 + lp * 0.8) * swell;
  }
  return out;
}

function synthGlitchHit() {
  const dur = 0.24;
  const n = Math.floor(dur * SAMPLE_RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.exp(-t * 24);
    const step = Math.floor(t * 48);
    const carrier = 240 + (step % 3) * 185;
    const mod = Math.sin(2 * Math.PI * 115 * t) * 4.2;
    const metallic = Math.sin(2 * Math.PI * carrier * t + mod);
    const zap = deterministicRand(i + 9000) * Math.exp(-t * 40) * 0.55;
    out[i] = (metallic * 0.7 + zap) * env;
  }
  return out;
}

function synthShutterSnap() {
  const dur = 0.16;
  const n = Math.floor(dur * SAMPLE_RATE);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const c1 = Math.exp(-t * 140) * (deterministicRand(i) * 0.8 + Math.sin(2 * Math.PI * 1650 * t) * 0.4);
    const dt = t - 0.055;
    const c2 =
      dt >= 0
        ? Math.exp(-dt * 120) * (deterministicRand(i + 2000) * 0.7 + Math.sin(2 * Math.PI * 2100 * dt) * 0.4)
        : 0;
    out[i] = c1 + c2 * 0.85;
  }
  return out;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const assets = [
  ["sub_boom.wav", synthSubBoom()],
  ["riser_whoosh.wav", synthRiserWhoosh()],
  ["glitch_hit.wav", synthGlitchHit()],
  ["shutter_snap.wav", synthShutterSnap()],
];

for (const [name, samples] of assets) {
  const dest = path.join(OUT_DIR, name);
  writeWav(dest, samples);
}
console.log(`✓ Synthesized ${assets.length} Pro NLE SFX WAVs in ${OUT_DIR}`);
