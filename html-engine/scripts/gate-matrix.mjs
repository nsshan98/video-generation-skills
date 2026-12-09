#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "../node_modules/playwright/index.mjs";
import { BENGALI_FONTS } from "../design/sample.js";
import { checkContrastOnPage } from "./contrast-check.mjs";
import { checkOverlapOnPage } from "./overlap-check.mjs";

const root = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const rangeArg = args.find((a) => a.startsWith("--seeds=")) || "--seeds=1..60";
const stepArg = args.find((a) => a.startsWith("--step="));
const step = stepArg ? Number(stepArg.split("=")[1]) : 1.0;
const [sStart, sEnd] = rangeArg.split("=")[1].split("..").map(Number);

const FIXTURES = [
  {
    name: "app-short",
    data: {
      template: "app-demo", brand: "BikroyPlus", duration: 8,
      title: "দ্রুত বিল", subtitle: "নমুনা",
      items: [{ name: "চাল", price: 120 }, { name: "তেল", price: 190 }],
      taps: [{ t: 1.5, row: 0 }, { t: 3.0, row: 1 }],
      payTap: 5.5,
      captions: [{ start: 0.5, end: 3.5, text: "ট্যাপ করুন" }],
    },
  },
  {
    name: "app-long-7digit",
    data: {
      template: "app-demo", brand: "BikroyPlus", duration: 9.6,
      title: "বড় পাইকারি অর্ডার ও দ্রুত বিলিং", subtitle: "POS বিলিং · নমুনা",
      items: [
        { name: "প্রিমিয়াম বাসমতি চাল ৫০ কেজি", price: 1250000 },
        { name: "খাঁটি সরিষার তেল ড্রাম", price: 450000 },
        { name: "ডাল প্যাকেট", price: 85000 },
      ],
      taps: [{ t: 1.6, row: 0 }, { t: 3.0, row: 1 }, { t: 4.2, row: 2 }],
      payTap: 6.8,
      captions: [{ start: 0.8, end: 4.0, text: "বড় হিসাব এক ট্যাপেই হয়ে যায়।" }],
    },
  },
  {
    name: "explainer-short",
    data: {
      template: "explainer", brand: "হিসাবমিত্র", duration: 14,
      question: "লাভ কত?",
      bigNumber: { label: "বিক্রি", from: 0, to: 500, prefix: "৳" },
      steps: [{ label: "মাল", value: 300, color: "#f87171" }, { label: "ভাড়া", value: 100, color: "#fbbf24" }],
      ask: { t: 3.5, prompt: "লাভ?", options: ["৳১০০", "৳২০০"], correctIndex: 0 },
      verdict: "লাভ মাত্র ৳১০০!", cta: "শুরু করুন",
      captions: [{ start: 0.5, end: 4.0, text: "হিসাব দেখুন" }],
    },
  },
  {
    name: "explainer-7digit",
    data: {
      template: "explainer", brand: "হিসাবমিত্র", duration: 14,
      question: "বাৎসরিক ১২,৫০,০০০ টাকা আয়ের আসল সঞ্চয় কত?",
      bigNumber: { label: "মোট আয়", from: 0, to: 1250000, prefix: "৳" },
      steps: [{ label: "বাসা ও কর", value: 750000, color: "#f87171" }, { label: "দৈনন্দিন খরচ", value: 320000, color: "#fbbf24" }],
      ask: { t: 3.5, prompt: "সঞ্চয় কত?", options: ["৳২,০০,০০০", "৳১,৮০,০০০"], correctIndex: 1 },
      verdict: "আসল সঞ্চয় ৳১,৮০,০০০!", cta: "হিসাব রাখুন",
      captions: [{ start: 0.5, end: 4.0, text: "ক্ষ ত্র জ্ঞ শ্র ট্যাপ ৳১২,৫০০" }],
    },
  },
  {
    name: "story-long-names",
    data: {
      template: "story", brand: "BikroyPlus", duration: 12, lighting: "night",
      scenes: [{ start: 0, end: 12, set: "shop", lighting: "night", label: "রাত ১০:০০", positions: { A: 300, B: 780 } }],
      characters: [
        { id: "A", name: "মোহাম্মদ আবদুর রহমান", skin: "#d9a07a", shirt: "#0f766e", x: 300 },
        { id: "B", name: "তানভীর আহমেদ চৌধুরী", skin: "#e3b08a", shirt: "#1d4ed8", x: 780 },
      ],
      dialogue: [
        { who: "A", start: 0.5, end: 4.5, text: "খাতায় হিসাব মেলাতে পারছি না!", emotion: "worried" },
        { who: "B", start: 5.0, end: 9.0, text: "ফোনেই সব হিসাব নিজে নিজে হয়!", emotion: "happy" },
      ],
      cta: "আজই শুরু করুন",
    },
  },
];

const tmpDir = "/tmp/gate-matrix-work";
fs.mkdirSync(tmpDir, { recursive: true });

let builds = 0;
const failures = [];
const counts = {
  pageerror: 0,
  externalUrl: 0,
  nan: 0,
  font: 0,
  glyph: 0,
  contrast: 0,
  overlap: 0,
  edge: 0,
  "dup-chart": 0,
  "empty-end": 0,
};

function addFail(type, msg) {
  counts[type] = (counts[type] || 0) + 1;
  failures.push(`[${type}] ${msg}`);
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
let pageErrors = [];
page.on("pageerror", (err) => {
  pageErrors.push(err.message);
});

for (let seed = sStart; seed <= sEnd; seed++) {
  const fix = FIXTURES[(seed - 1) % FIXTURES.length];
  const inJson = path.join(tmpDir, `${fix.name}.json`);
  if (!fs.existsSync(inJson)) fs.writeFileSync(inJson, JSON.stringify(fix.data));
  const outDir = path.join(tmpDir, `b_${fix.name}`);

  execSync(`node html-engine/scripts/build.mjs "${inJson}" --seed=${seed} --out="${outDir}" --no-history`, {
    cwd: root,
    stdio: "pipe",
  });
  builds++;

  const html = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
  const { design } = JSON.parse(fs.readFileSync(path.join(outDir, "variation.json"), "utf8"));

  if (/https?:\/\//i.test(html)) {
    addFail("externalUrl", `seed=${seed} (${fix.name}): external URL found in generated index.html`);
  }
  if (/\bNaN\b/.test(JSON.stringify(design))) {
    addFail("nan", `seed=${seed} (${fix.name}): NaN found in design JSON`);
  }
  if (!BENGALI_FONTS.includes(design.typography.displayFont)) {
    addFail("font", `seed=${seed} (${fix.name}): non-Bengali displayFont ${design.typography.displayFont}`);
  }

  pageErrors = [];
  await page.goto("file://" + path.join(outDir, "index.html") + "?export=1");
  if (pageErrors.length > 0) {
    addFail("pageerror", `seed=${seed} (${fix.name}): ${pageErrors.join("; ")}`);
  }

  const domCheck = await page.evaluate(() => {
    const htmlText = document.getElementById("stage")?.innerHTML || "";
    const hasNaN = /\bNaN\b/.test(htmlText);
    const c = document.createElement("canvas").getContext("2d");
    c.font = "700 44px 'Hind Siliguri', 'Noto Sans Bengali', sans-serif";
    const glyphW = c.measureText("ক্ষ ত্র জ্ঞ শ্র ট্যাপ ৳১২,৫০০").width;
    return { hasNaN, glyphW };
  });
  if (domCheck.hasNaN) addFail("nan", `seed=${seed} (${fix.name}): NaN in rendered DOM/SVG`);
  if (domCheck.glyphW < 100) addFail("glyph", `seed=${seed} (${fix.name}): glyph measurement too small (${domCheck.glyphW})`);

  const cFails = await checkContrastOnPage(page, fix.data.duration, { seed, step });
  for (const f of cFails) {
    addFail("contrast", `seed=${seed} (${fix.name}) t=${f.time}s id="${f.id}" text="${f.text}" ratio=${f.ratio}:1 (< ${f.minRatio}:1)`);
  }

  const oFails = await checkOverlapOnPage(page, fix.data.duration, { seed, step });
  for (const f of oFails) {
    addFail(f.type, `(${fix.name}) ${f.msg}`);
  }
}

await browser.close();
console.log(`builds=${builds} failures=${failures.length}`);
console.log("Failure counts by type:", JSON.stringify(counts));
if (failures.length > 0) {
  console.log("First 10 failures:");
  failures.slice(0, 10).forEach((f) => console.log("  -", f));
  process.exit(1);
}
console.log("✅ gate-matrix passed with 0 failures!");
