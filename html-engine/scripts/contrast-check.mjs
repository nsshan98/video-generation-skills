#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { PNG } from "../node_modules/pngjs/lib/png.js";
import { chromium } from "../node_modules/playwright/index.mjs";

function relLuminance(r, g, b) {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

function parseRgba(str) {
  if (!str || str === "none" || str === "transparent") return null;
  const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  return {
    r: Number(m[1]),
    g: Number(m[2]),
    b: Number(m[3]),
    a: m[4] !== undefined ? Number(m[4]) : 1,
  };
}

function rgbStr(c) {
  return `rgb(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)})`;
}

export async function checkContrastOnPage(page, duration, { seed = 0, step = 0.5 } = {}) {
  const failures = [];
  const times = [];
  for (let t = 0; t <= duration + 1e-6; t += step) {
    times.push(Number(t.toFixed(2)));
  }

  for (const t of times) {
    await page.evaluate((time) => {
      if (window.__engine && typeof window.__engine.setTime === "function") {
        window.__engine.setTime(time);
      }
    }, t);

    // Collect visible text elements
    const elements = await page.evaluate(() => {
      const STAGE_W = 1080;
      const STAGE_H = 1920;
      const stage = document.getElementById("stage") || document.body;
      const results = [];

      function effectiveOpacity(el) {
        let op = 1;
        let cur = el;
        while (cur && cur.nodeType === 1) {
          const st = getComputedStyle(cur);
          if (st.display === "none" || st.visibility === "hidden") return 0;
          op *= parseFloat(st.opacity);
          if (op < 0.05) return 0;
          if (cur === stage) break;
          cur = cur.parentElement;
        }
        return op;
      }

      const walker = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT);
      let node;
      let idx = 0;
      while ((node = walker.nextNode())) {
        const tag = node.tagName.toLowerCase();
        if (tag === "script" || tag === "style" || tag === "defs" || tag === "clippath") continue;

        // Check if this element has direct non-whitespace text (or is an SVG <text> with no <tspan> children, or <tspan>)
        let hasDirectText = false;
        if (tag === "text") {
          const hasTspan = node.querySelector("tspan") !== null;
          if (!hasTspan && node.textContent.trim().length > 0) hasDirectText = true;
        } else if (tag === "tspan") {
          if (node.textContent.trim().length > 0) hasDirectText = true;
        } else {
          for (const ch of node.childNodes) {
            if (ch.nodeType === 3 && ch.nodeValue.trim().length > 0) {
              hasDirectText = true;
              break;
            }
          }
        }
        if (!hasDirectText) continue;

        const op = effectiveOpacity(node);
        if (op < 0.05) continue;

        const rect = node.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        // Must overlap stage
        if (rect.right <= 0 || rect.left >= STAGE_W || rect.bottom <= 0 || rect.top >= STAGE_H) continue;

        const st = getComputedStyle(node);
        const isSvgText = tag === "text" || tag === "tspan";
        const colorStr = isSvgText ? st.fill : st.color;
        const fillOp = isSvgText ? parseFloat(st.fillOpacity ?? "1") : 1;
        const totalOp = op * (Number.isFinite(fillOp) ? fillOp : 1);
        if (totalOp < 0.05) continue;

        const fontSize = parseFloat(st.fontSize) || 24;
        const id = node.id || (node.className && typeof node.className === "string" ? node.className.trim().split(/\s+/).join(".") : "") || `${tag}#${idx}`;
        idx++;
        node.setAttribute("data-cc-target", "1");

        results.push({
          id,
          text: node.textContent.trim().replace(/\s+/g, " ").slice(0, 40),
          colorStr,
          opacity: totalOp,
          fontSize,
          isSvgText,
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
        });
      }
      return results;
    });

    if (elements.length === 0) continue;

    // Hide text on all target elements for background-only render
    await page.evaluate(() => {
      const targets = document.querySelectorAll("[data-cc-target='1']");
      for (const el of targets) {
        const tag = el.tagName.toLowerCase();
        el.dataset.ccOrigColor = el.style.color || "";
        el.dataset.ccOrigFill = el.style.fill || "";
        el.dataset.ccOrigStroke = el.style.stroke || "";
        el.dataset.ccOrigShadow = el.style.textShadow || "";
        el.dataset.ccOrigFillOp = el.style.fillOpacity || "";
        if (tag === "text" || tag === "tspan") {
          el.style.setProperty("fill", "transparent", "important");
          el.style.setProperty("stroke", "none", "important");
        } else {
          el.style.setProperty("color", "transparent", "important");
          el.style.setProperty("text-shadow", "none", "important");
        }
      }
    });

    const bgBuf = await page.screenshot({ type: "png" });
    const bgPng = PNG.sync.read(bgBuf);

    // Restore original styles
    await page.evaluate(() => {
      const targets = document.querySelectorAll("[data-cc-target='1']");
      for (const el of targets) {
        el.style.color = el.dataset.ccOrigColor;
        el.style.fill = el.dataset.ccOrigFill;
        el.style.stroke = el.dataset.ccOrigStroke;
        el.style.textShadow = el.dataset.ccOrigShadow;
        el.style.fillOpacity = el.dataset.ccOrigFillOp;
        el.removeAttribute("data-cc-target");
      }
    });

    for (const el of elements) {
      const fg = parseRgba(el.colorStr);
      if (!fg) continue;
      const alpha = fg.a * el.opacity;
      if (alpha < 0.05) continue;

      const x0 = Math.max(0, Math.floor(el.x));
      const y0 = Math.max(0, Math.floor(el.y));
      const x1 = Math.min(bgPng.width, Math.ceil(el.x + el.w));
      const y1 = Math.min(bgPng.height, Math.ceil(el.y + el.h));
      if (x1 <= x0 || y1 <= y0) continue;

      const pixels = [];
      const stride = (x1 - x0) * (y1 - y0) > 12000 ? 2 : 1;
      for (let py = y0; py < y1; py += stride) {
        for (let px = x0; px < x1; px += stride) {
          const idx = (py * bgPng.width + px) * 4;
          const r = bgPng.data[idx];
          const g = bgPng.data[idx + 1];
          const b = bgPng.data[idx + 2];
          pixels.push({ r, g, b, lum: relLuminance(r, g, b) });
        }
      }
      if (pixels.length === 0) continue;

      pixels.sort((a, b) => a.lum - b.lum);
      const fgLumRaw = relLuminance(fg.r, fg.g, fg.b);
      const isDarkText = fgLumRaw < 0.5;
      const pctIdx = isDarkText
        ? Math.floor(0.10 * (pixels.length - 1))
        : Math.floor(0.90 * (pixels.length - 1));
      const bgPx = pixels[pctIdx];

      // Composite foreground over worst-case background pixel using effective alpha
      const compR = alpha * fg.r + (1 - alpha) * bgPx.r;
      const compG = alpha * fg.g + (1 - alpha) * bgPx.g;
      const compB = alpha * fg.b + (1 - alpha) * bgPx.b;
      const fgLum = relLuminance(compR, compG, compB);
      const bgLum = bgPx.lum;

      const ratio = (Math.max(fgLum, bgLum) + 0.05) / (Math.min(fgLum, bgLum) + 0.05);
      const minRatio = el.fontSize >= 56 ? 3.0 : 4.5;

      if (ratio < minRatio) {
        failures.push({
          seed,
          time: t,
          id: el.id,
          text: el.text,
          fg: rgbStr({ r: compR, g: compG, b: compB }),
          bg: rgbStr(bgPx),
          fontSize: Number(el.fontSize.toFixed(1)),
          ratio: Number(ratio.toFixed(2)),
          minRatio,
        });
      }
    }
  }
  return failures;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve(import.meta.dirname, "../..");
  const args = process.argv.slice(2);
  const tmplArg = args.find((a) => !a.startsWith("--")) || "app-demo";
  const seedsArg = args.find((a) => a.startsWith("--seeds=")) || "--seeds=1001..1006";
  const stepArg = args.find((a) => a.startsWith("--step="));
  const step = stepArg ? Number(stepArg.split("=")[1]) : 0.5;

  const [sStart, sEnd] = seedsArg.split("=")[1].split("..").map(Number);
  const examplePath = path.join(root, "html-engine/examples", `${tmplArg}.json`);
  const scriptData = JSON.parse(fs.readFileSync(examplePath, "utf8"));
  const tmpDir = `/tmp/contrast-check-${tmplArg}`;
  fs.mkdirSync(tmpDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });

  const allFailures = [];
  for (let seed = sStart; seed <= sEnd; seed++) {
    const outDir = path.join(tmpDir, `seed_${seed}`);
    execSync(`node html-engine/scripts/build.mjs "${examplePath}" --seed=${seed} --out="${outDir}" --no-history`, {
      cwd: root,
      stdio: "pipe",
    });
    await page.goto("file://" + path.join(outDir, "index.html") + "?export=1");
    const fails = await checkContrastOnPage(page, scriptData.duration, { seed, step });
    allFailures.push(...fails);
  }
  await browser.close();

  console.log(`contrast-check: template=${tmplArg} seeds=${sStart}..${sEnd} failures=${allFailures.length}`);
  const bySeed = new Map();
  for (const f of allFailures) {
    if (!bySeed.has(f.seed)) bySeed.set(f.seed, []);
    bySeed.get(f.seed).push(f);
  }
  for (const [s, list] of bySeed.entries()) {
    console.log(`  seed=${s}: ${list.length} failures`);
    for (const f of list.slice(0, 5)) {
      console.log(
        `    FAIL seed=${f.seed} t=${f.time}s id="${f.id}" text="${f.text}" fg=${f.fg} bg=${f.bg} fs=${f.fontSize}px ratio=${f.ratio}:1 (< ${f.minRatio}:1)`
      );
    }
  }
  process.exit(allFailures.length > 0 ? 1 : 0);
}
