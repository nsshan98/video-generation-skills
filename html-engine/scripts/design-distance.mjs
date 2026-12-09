#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import { hexToRgb } from "../design/color.js";

// Calibrated 10th percentile from 60 random designs (1770 pairs -> p10 = 0.5586)
export const NOVELTY_THRESHOLD = 0.5586;
// Calibrated 10th percentile from 60 random designs (1770 pairs -> p10 = 0.5045)
export const LAYOUT_THRESHOLD = 0.5045;

export function structureFingerprint(design) {
  const b = design?.blocks || {};
  const dev = b.device || {};
  const st = b.storyStage || {};
  const dlg = b.dialogue || {};
  return {
    device: `${dev.form || "phone"}|${dev.contentLayout || "list"}|${dev.screenOrder || "products-first"}|${dev.family || "none"}`,
    set: `${st.set || "shop"}`,
    composition: `${st.composition || "two-shot"}|${st.camera || "slow-push"}`,
    dialogue: `${dlg.style || "speech-bubbles"}|${dlg.family || "none"}`,
    chart: `${b.dataReveal?.family || "none"}`,
  };
}

function boxIou(a, b) {
  const ix = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]));
  const iy = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const inter = ix * iy;
  const union = a[2] * a[3] + b[2] * b[3] - inter;
  return union > 0 ? inter / union : 1;
}

function designBoxes(d) {
  const devForm = d?.blocks?.device?.form || "phone";
  const DEV = {
    phone: [220, 290, 640, 1210],
    tablet: [100, 300, 880, 1160],
    "pos-terminal": [170, 285, 740, 1180],
    "browser-window": [80, 320, 920, 1120],
    "floating-card": [150, 300, 780, 1160],
  }[devForm] || [220, 290, 640, 1210];

  const comp = d?.blocks?.storyStage?.composition || "two-shot";
  const CH = comp === "over-the-shoulder"
    ? [[0, 770, 500, 650], [540, 720, 420, 560]]
    : comp === "side-by-side-gap"
    ? [[0, 740, 440, 624], [640, 740, 440, 624]]
    : [[60, 740, 480, 624], [540, 740, 480, 624]];

  const cPos = d?.composition?.caption?.position || "bottom";
  const CAP = cPos === "top" ? [40, 220, 1000, 120] : [40, 1640, 1000, 120];
  const nPos = d?.composition?.number?.position || "top";
  const NUM = nPos === "low" ? [40, 1325, 1000, 160] : [40, 300, 1000, 160];
  const CHART = [90, d?.composition?.chart?.cy || 960, d?.composition?.chart?.width || 880, d?.composition?.chart?.height || 400];
  return [DEV, CH[0], CH[1], CAP, NUM, CHART];
}

export function layoutDistance(A, B) {
  const bA = designBoxes(A);
  const bB = designBoxes(B);
  let iouDiff = 0;
  for (let i = 0; i < bA.length; i++) {
    iouDiff += 1 - boxIou(bA[i], bB[i]);
  }
  const fpA = structureFingerprint(A);
  const fpB = structureFingerprint(B);
  let structDiff = 0;
  const keys = ["device", "set", "composition", "dialogue", "chart"];
  for (const k of keys) {
    if (fpA[k] !== fpB[k]) structDiff += 1;
  }
  return 0.45 * (iouDiff / bA.length) + 0.55 * (structDiff / keys.length);
}

function rgbDist(hexA, hexB) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 441.67;
}

export function parameterDistance(A, B) {
  let score = 0;
  let weight = 0;
  const add = (val, w) => { score += val * w; weight += w; };

  add(rgbDist(A.palette.bg, B.palette.bg), 2.5);
  add(rgbDist(A.palette.acc[0], B.palette.acc[0]), 1.5);
  add(rgbDist(A.palette.acc[1], B.palette.acc[1]), 1.2);
  add(A.palette.mode !== B.palette.mode ? 1 : 0, 1.5);
  add(A.palette.harmony !== B.palette.harmony ? 1 : 0, 0.8);
  add(A.typography.displayFont !== B.typography.displayFont ? 1 : 0, 1.5);
  add(A.typography.bodyFont !== B.typography.bodyFont ? 1 : 0, 1.0);
  add(A.background.kind !== B.background.kind ? 1 : 0, 1.8);
  add(A.motion.easing.type !== B.motion.easing.type ? 1 : 0, 1.2);
  add(A.motion.camera.type !== B.motion.camera.type ? 1 : 0, 1.0);
  add(A.composition.title.form !== B.composition.title.form ? 1 : 0, 1.2);
  add(A.composition.caption.form !== B.composition.caption.form ? 1 : 0, 1.2);
  add(A.composition.caption.position !== B.composition.caption.position ? 1 : 0, 0.8);
  add(A.composition.number.position !== B.composition.number.position ? 1 : 0, 0.8);
  add(A.blocks.dataReveal.family !== B.blocks.dataReveal.family ? 1 : 0, 2.2);
  add(A.blocks.steps.family !== B.blocks.steps.family ? 1 : 0, 1.2);
  add(A.blocks.storyStage?.family !== B.blocks.storyStage?.family ? 1 : 0, 1.5);
  add(A.blocks.cta.family !== B.blocks.cta.family ? 1 : 0, 1.0);
  add(A.sound.waveform !== B.sound.waveform ? 1 : 0, 0.6);

  return weight > 0 ? score / weight : 0;
}

function downscaleLumaAndHist(pngBuf) {
  const png = PNG.sync.read(pngBuf);
  const W = 36;
  const H = 64;
  const luma = new Float32Array(W * H);
  const hist = new Float32Array(64); // 4x4x4 RGB bins
  const sx = png.width / W;
  const sy = png.height / H;
  let total = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = Math.min(png.width - 1, Math.floor(x * sx));
      const py = Math.min(png.height - 1, Math.floor(y * sy));
      const idx = (py * png.width + px) * 4;
      const r = png.data[idx];
      const g = png.data[idx + 1];
      const b = png.data[idx + 2];
      luma[y * W + x] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const bin = ((r >> 6) << 4) | ((g >> 6) << 2) | (b >> 6);
      hist[bin]++;
      total++;
    }
  }
  for (let i = 0; i < 64; i++) hist[i] /= total;
  return { luma, hist, W, H };
}

export function framePairDistance(pngA, pngB) {
  const a = downscaleLumaAndHist(pngA);
  const b = downscaleLumaAndHist(pngB);
  let histL1 = 0;
  for (let i = 0; i < 64; i++) histL1 += Math.abs(a.hist[i] - b.hist[i]);
  const colorHistDist = Math.min(1, histL1 / 2);

  let edgeDiff = 0;
  for (let y = 1; y < a.H - 1; y++) {
    for (let x = 1; x < a.W - 1; x++) {
      const i = y * a.W + x;
      const gxA = a.luma[i + 1] - a.luma[i - 1];
      const gyA = a.luma[i + a.W] - a.luma[i - a.W];
      const gxB = b.luma[i + 1] - b.luma[i - 1];
      const gyB = b.luma[i + a.W] - b.luma[i - a.W];
      edgeDiff += Math.abs(Math.hypot(gxA, gyA) - Math.hypot(gxB, gyB));
    }
  }
  const edgeDist = Math.min(1, edgeDiff / ((a.W - 2) * (a.H - 2) * 0.45));
  return { colorHistDist, edgeDist };
}

export function computeBuildDistance(dirA, dirB) {
  const varA = JSON.parse(fs.readFileSync(path.join(dirA, "variation.json"), "utf8"));
  const varB = JSON.parse(fs.readFileSync(path.join(dirB, "variation.json"), "utf8"));
  const paramDist = parameterDistance(varA.design, varB.design);
  const layoutDist = layoutDistance(varA.design, varB.design);

  const framesA = path.join(dirA, "frames");
  const framesB = path.join(dirB, "frames");
  let colorHistDist = null;
  let edgeDist = null;
  if (fs.existsSync(framesA) && fs.existsSync(framesB)) {
    const listA = fs.readdirSync(framesA).filter((f) => f.endsWith(".png")).sort();
    const listB = fs.readdirSync(framesB).filter((f) => f.endsWith(".png")).sort();
    if (listA.length > 0 && listB.length > 0) {
      let cSum = 0;
      let eSum = 0;
      const samples = 6;
      for (let i = 0; i < samples; i++) {
        const fA = listA[Math.min(listA.length - 1, Math.floor((i / samples) * listA.length))];
        const fB = listB[Math.min(listB.length - 1, Math.floor((i / samples) * listB.length))];
        const d = framePairDistance(
          fs.readFileSync(path.join(framesA, fA)),
          fs.readFileSync(path.join(framesB, fB))
        );
        cSum += d.colorHistDist;
        eSum += d.edgeDist;
      }
      colorHistDist = cSum / samples;
      edgeDist = eSum / samples;
    }
  }

  const combined =
    colorHistDist != null
      ? 0.45 * paramDist + 0.35 * colorHistDist + 0.2 * edgeDist
      : paramDist;
  return {
    paramDist: Number(paramDist.toFixed(4)),
    layoutDist: Number(layoutDist.toFixed(4)),
    colorHistDist: colorHistDist != null ? Number(colorHistDist.toFixed(4)) : null,
    edgeDist: edgeDist != null ? Number(edgeDist.toFixed(4)) : null,
    combined: Number(combined.toFixed(4)),
    fingerprintA: structureFingerprint(varA.design),
    fingerprintB: structureFingerprint(varB.design),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dirA, dirB] = process.argv.slice(2);
  if (!dirA || !dirB) {
    console.error("Usage: node html-engine/scripts/design-distance.mjs <dirA> <dirB>");
    process.exit(1);
  }
  const res = computeBuildDistance(path.resolve(dirA), path.resolve(dirB));
  console.log(JSON.stringify(res, null, 2));
}
