#!/usr/bin/env node
/**
 * Local Zero-Cost Background Removal (pure Node.js via @imgly/background-removal-node).
 * No Python, no paid APIs. Downloads the ONNX model once on first run and caches it locally.
 *
 * Usage:
 *   node scripts/remove-bg.mjs --input=raw/product.jpg --project=my-promo
 *   node scripts/remove-bg.mjs --input=raw/person.png --out=generated/my-promo/media/person-cutout.png
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  })
);

if (args.help || !args.input) {
  console.log(
    "Usage: node scripts/remove-bg.mjs --input=<image> [--out=<out.png>] [--project=<name>]"
  );
  process.exit(args.help ? 0 : 1);
}

const inputPath = path.resolve(ROOT_DIR, String(args.input));
if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input image not found: ${inputPath}`);
  process.exit(1);
}

const baseName = path.basename(inputPath, path.extname(inputPath));
const outPath = args.out
  ? path.resolve(ROOT_DIR, String(args.out))
  : args.project
  ? path.join(
      ROOT_DIR,
      "generated",
      String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-"),
      "media",
      `${baseName}-nobg.png`
    )
  : path.join(TEMPLATE_DIR, "public/media", `${baseName}-nobg.png`);

fs.mkdirSync(path.dirname(outPath), { recursive: true });

const pkgPath = path.join(
  TEMPLATE_DIR,
  "node_modules/@imgly/background-removal-node/dist/index.mjs"
);
if (!fs.existsSync(pkgPath)) {
  console.error("❌ @imgly/background-removal-node not found. Run `npm install` in template/.");
  process.exit(1);
}

const { removeBackground } = await import(pathToFileURL(pkgPath).href);

console.log(`🪄 Removing background locally from ${path.relative(ROOT_DIR, inputPath)}...`);
const publicPath = pathToFileURL(
  path.join(TEMPLATE_DIR, "node_modules/@imgly/background-removal-node/dist") + path.sep
).href;
const blob = await removeBackground(pathToFileURL(inputPath).href, {
  publicPath,
  output: { format: "image/png" },
});
const buffer = Buffer.from(await blob.arrayBuffer());
fs.writeFileSync(outPath, buffer);
console.log(`✓ Transparent cutout saved: ${path.relative(ROOT_DIR, outPath)}`);
