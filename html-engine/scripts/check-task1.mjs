#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { sampleDesign, repairDesign } from "../design/sample.js";
import { contrastRatio } from "../design/color.js";

const N = 200;
const samples = [];
const hashes = new Set();
for (let i = 1; i <= N; i++) {
  const res = sampleDesign(i * 7919 + 13);
  samples.push(res.design);
  const h = crypto.createHash("sha256").update(JSON.stringify(res.design)).digest("hex");
  hashes.add(h);
}

const distinct = (fn) => new Set(samples.map(fn)).size;
const minMax = (fn) => {
  const vals = samples.map(fn);
  return `${Math.min(...vals).toFixed(2)}..${Math.max(...vals).toFixed(2)}`;
};

console.log(`Sampled ${N} designs | distinct SHA-256 hashes: ${hashes.size}/${N}`);
console.log("Per-dimension spread:");
console.log(`  palette.hue: ${minMax((d) => d.palette.hue)} (${distinct((d) => d.palette.harmony)} harmonies, ${distinct((d) => d.palette.mode)} modes)`);
console.log(`  typography: ${distinct((d) => d.typography.displayFont)} displayFonts, ${distinct((d) => d.typography.bodyFont)} bodyFonts, scaleFactor ${minMax((d) => d.typography.scaleFactor)}`);
console.log(`  shape: radius ${minMax((d) => d.shape.radius)}, stroke ${distinct((d) => d.shape.strokeWidth)} vals, shadow ${minMax((d) => d.shape.shadowOffset)}, wobble ${distinct((d) => d.shape.wobble)} vals`);
console.log(`  background: ${distinct((d) => d.background.kind)} kinds, angle ${minMax((d) => d.background.angle)}, speed ${minMax((d) => d.background.speed)}`);
console.log(`  motion: ${distinct((d) => d.motion.easing.type)} easing types, speed ${minMax((d) => d.motion.speed)}, camera ${distinct((d) => d.motion.camera.type)} types`);
console.log(`  composition: ${distinct((d) => d.composition.title.form)} titleForms, ${distinct((d) => d.composition.caption.form)} captionForms, ${distinct((d) => d.composition.number.position)} numPos`);
console.log(`  sound: ${distinct((d) => d.sound.waveform)} waveforms, basePitch ${minMax((d) => d.sound.basePitch)}`);
console.log(`  character: ${distinct((d) => d.character.skinTone)} skinTones, ${distinct((d) => d.character.headwear)} headwear, ${distinct((d) => d.character.accessory)} accessories`);

if (hashes.size !== N) {
  console.error("❌ Duplicate design hash detected!");
  process.exit(1);
}

// Contrast repair demonstration (before vs after)
const bad = sampleDesign(42).design;
bad.palette.bg = "#141820";
bad.palette.ink = "#1f242d"; // 1.15:1 broken contrast
bad.palette.acc[0] = "#1c222e"; // < 3:1 broken accent contrast
const beforeInkCon = contrastRatio(bad.palette.ink, bad.palette.bg).toFixed(2);
const beforeAccCon = contrastRatio(bad.palette.acc[0], bad.palette.bg).toFixed(2);
const fired = repairDesign(bad);
const afterInkCon = contrastRatio(bad.palette.ink, bad.palette.bg).toFixed(2);
const afterAccCon = contrastRatio(bad.palette.acc[0], bad.palette.bg).toFixed(2);
console.log("\nContrast repair check:");
console.log(`  BEFORE: ink=${bad.palette.ink === "#ffffff" ? "repaired" : ""} contrast=${beforeInkCon}:1, acc[0] contrast=${beforeAccCon}:1`);
console.log(`  REPAIRS FIRED: ${fired.join(", ")}`);
console.log(`  AFTER:  ink=${bad.palette.ink} contrast=${afterInkCon}:1, acc[0]=${bad.palette.acc[0]} contrast=${afterAccCon}:1`);

// Deterministic byte-identical rebuild check
const tmpA = "/tmp/gen-check-a";
const tmpB = "/tmp/gen-check-b";
execSync(`node html-engine/scripts/build.mjs html-engine/examples/explainer.json --seed=123456 --out=${tmpA}`, { stdio: "pipe" });
execSync(`node html-engine/scripts/build.mjs html-engine/examples/explainer.json --seed=123456 --out=${tmpB}`, { stdio: "pipe" });
const bufA = fs.readFileSync(path.join(tmpA, "index.html"));
const bufB = fs.readFileSync(path.join(tmpB, "index.html"));
const byteIdentical = bufA.equals(bufB);
console.log(`\nDeterministic rebuild byte-identical (seed=123456): ${byteIdentical} (${bufA.length} bytes)`);
if (!byteIdentical) process.exit(1);
