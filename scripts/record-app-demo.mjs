#!/usr/bin/env node
/**
 * Optional Live App / Website Demo Recorder (Playwright -> MP4 via bundled FFmpeg).
 * Requires `playwright` installed globally or in environment; adds zero bloat to template/.
 *
 * Usage:
 *   node scripts/record-app-demo.mjs --url=https://example.com --out=template/public/media/app-demo.mp4 [--duration=8]
 */

import { existsSync } from "node:fs";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");
const bundledFfmpeg = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu/ffmpeg");
const FFMPEG = existsSync(bundledFfmpeg) ? bundledFfmpeg : "ffmpeg";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

if (!args.url) {
  console.error("Usage: node scripts/record-app-demo.mjs --url=<https://...> [--out=template/public/media/demo.mp4] [--duration=8]");
  process.exit(1);
}

let playwright;
try {
  playwright = await import("playwright");
} catch {
  console.error("⚠ Playwright is not installed in this environment.");
  console.error("  Install on-demand if needed: npm install -g playwright && npx playwright install chromium");
  process.exit(1);
}

const outMp4 = args.out
  ? path.resolve(ROOT_DIR, args.out)
  : args.project
  ? path.join(ROOT_DIR, "generated", String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"), "media", "app-demo.mp4")
  : path.join(TEMPLATE_DIR, "public/media/app-demo.mp4");
const tmpDir = path.join(ROOT_DIR, "out", ".pw-rec");
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(path.dirname(outMp4), { recursive: true });

const durationMs = Math.max(2000, Math.round(Number(args.duration || 6) * 1000));
const browser = await playwright.chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: 1280, height: 720 },
  recordVideo: { dir: tmpDir, size: { width: 1280, height: 720 } },
});
const page = await context.newPage();
await page.goto(args.url, { waitUntil: "networkidle" });
await page.waitForTimeout(Math.round(durationMs * 0.35));
await page.mouse.wheel(0, 420);
await page.waitForTimeout(Math.round(durationMs * 0.35));
await page.mouse.wheel(0, 420);
await page.waitForTimeout(Math.round(durationMs * 0.3));

const videoPath = await page.video()?.path();
await context.close();
await browser.close();

if (videoPath && existsSync(videoPath)) {
  execSync(`"${FFMPEG}" -y -i "${videoPath}" -c:v libx264 -preset fast -pix_fmt yuv420p "${outMp4}"`, { stdio: "inherit" });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`✓ Recorded live app demo: ${path.relative(ROOT_DIR, outMp4)}`);
}
