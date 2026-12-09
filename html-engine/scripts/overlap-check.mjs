#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { chromium } from "../node_modules/playwright/index.mjs";

export async function checkOverlapOnPage(page, duration, { seed = 0, step = 0.5 } = {}) {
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

    const res = await page.evaluate(({ isLast }) => {
      const stage = document.getElementById("stage") || document.body;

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

      const textBoxes = [];
      const walker = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT);
      let node;
      let idx = 0;
      while ((node = walker.nextNode())) {
        const tag = node.tagName.toLowerCase();
        if (tag === "script" || tag === "style" || tag === "defs" || tag === "clippath") continue;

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
        if (effectiveOpacity(node) < 0.05) continue;

        const r = node.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) continue;

        const id = node.id || (node.className && typeof node.className === "string" ? node.className.trim().split(/\s+/).join(".") : "") || `${tag}#${idx}`;
        idx++;
        textBoxes.push({
          id,
          text: node.textContent.trim().replace(/\s+/g, " ").slice(0, 32),
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height,
        });
      }

      // Check for duplicate dataReveal chart drawings
      let chartDrawings = 0;
      const segsEl = document.getElementById("segs");
      if (segsEl && effectiveOpacity(segsEl) >= 0.05) {
        const visSegs = [...segsEl.querySelectorAll(".sg")].filter((el) => effectiveOpacity(el) >= 0.05 && el.getBoundingClientRect().width > 2);
        if (visSegs.length > 0) chartDrawings++;
      }
      const genCam = document.getElementById("genCam");
      if (genCam && effectiveOpacity(genCam) >= 0.05 && genCam.children.length > 0) {
        // Count direct chart groups when dataReveal is active
        const hasChart = [...genCam.children].some((ch) => {
          const r = ch.getBoundingClientRect();
          return r.width > 10 && r.height > 10 && effectiveOpacity(ch) >= 0.05;
        });
        if (hasChart) chartDrawings += genCam.children.length;
      }

      // Count visible non-background elements in last scene
      let visibleCount = 0;
      if (isLast) {
        const skipIds = new Set(["stage", "cam", "dbgSvg", "genFixed", "genCam", "genDlg", "genCta", "genStage", "bg", "fg", "lite", "fx", "rows", "cartRows", "chs", "rpLayer"]);
        const w2 = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT);
        let n2;
        while ((n2 = w2.nextNode())) {
          const tag = n2.tagName.toLowerCase();
          if (tag === "script" || tag === "style" || tag === "defs" || tag === "clippath" || tag === "svg" || tag === "g" || tag === "i") continue;
          if (skipIds.has(n2.id)) continue;
          if (n2.closest("#dbgSvg") || n2.closest("#bg") || n2.closest("#fg")) continue;
          if (effectiveOpacity(n2) < 0.05) continue;
          const r = n2.getBoundingClientRect();
          if (r.width >= 6 && r.height >= 6 && r.right > 0 && r.left < 1080 && r.bottom > 0 && r.top < 1920) {
            visibleCount++;
          }
        }
      }

      return { textBoxes, chartDrawings, visibleCount };
    }, { isLast: t === times[times.length - 1] || Math.abs(t - (duration - 0.5)) < 0.26 });

    // 1. Edge check (leaves 1080x1920 by > 4px)
    for (const b of res.textBoxes) {
      if (b.left < -4 || b.top < -4 || b.right > 1084 || b.bottom > 1924) {
        failures.push({
          seed,
          time: t,
          type: "edge",
          msg: `seed=${seed} t=${t}s EDGE id="${b.id}" text="${b.text}" box=[${b.left.toFixed(0)},${b.top.toFixed(0)},${b.right.toFixed(0)},${b.bottom.toFixed(0)}]`,
        });
      }
    }

    // 2. Pairwise text overlap (> 10% of smaller box)
    for (let i = 0; i < res.textBoxes.length; i++) {
      for (let j = i + 1; j < res.textBoxes.length; j++) {
        const A = res.textBoxes[i];
        const B = res.textBoxes[j];
        const ix = Math.max(0, Math.min(A.right, B.right) - Math.max(A.left, B.left));
        const iy = Math.max(0, Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top));
        const inter = ix * iy;
        if (inter <= 0) continue;
        const minArea = Math.min(A.width * A.height, B.width * B.height);
        if (minArea > 0 && inter > 0.10 * minArea) {
          const pct = ((inter / minArea) * 100).toFixed(1);
          failures.push({
            seed,
            time: t,
            type: "overlap",
            msg: `seed=${seed} t=${t}s OVERLAP (${pct}%) "${A.id}:${A.text}" vs "${B.id}:${B.text}"`,
          });
        }
      }
    }

    // 3. Duplicate chart drawings
    if (res.chartDrawings > 1) {
      failures.push({
        seed,
        time: t,
        type: "dup-chart",
        msg: `seed=${seed} t=${t}s DUP-CHART (${res.chartDrawings} chart drawings active)`,
      });
    }

    // 4. Last scene empty (< 3 visible elements)
    if (Math.abs(t - (duration - 0.5)) < 0.26 && res.visibleCount < 3) {
      failures.push({
        seed,
        time: t,
        type: "empty-end",
        msg: `seed=${seed} t=${t}s EMPTY-END (visible elements=${res.visibleCount} < 3)`,
      });
    }
  }

  return failures;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.resolve(import.meta.dirname, "../..");
  const args = process.argv.slice(2);
  const tmplArg = args.find((a) => !a.startsWith("--")) || "explainer";
  const seedsArg = args.find((a) => a.startsWith("--seeds=")) || "--seeds=1005..1006";
  const stepArg = args.find((a) => a.startsWith("--step="));
  const step = stepArg ? Number(stepArg.split("=")[1]) : 0.5;

  const [sStart, sEnd] = seedsArg.split("=")[1].split("..").map(Number);
  const examplePath = path.join(root, "html-engine/examples", `${tmplArg}.json`);
  const scriptData = JSON.parse(fs.readFileSync(examplePath, "utf8"));
  const tmpDir = `/tmp/overlap-check-${tmplArg}`;
  fs.mkdirSync(tmpDir, { recursive: true });

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));

  const allFailures = [];
  for (let seed = sStart; seed <= sEnd; seed++) {
    const outDir = path.join(tmpDir, `seed_${seed}`);
    execSync(`node html-engine/scripts/build.mjs "${examplePath}" --seed=${seed} --out="${outDir}" --no-history`, {
      cwd: root,
      stdio: "pipe",
    });
    await page.goto("file://" + path.join(outDir, "index.html") + "?export=1");
    if (pageErrors.length) {
      allFailures.push({ seed, time: 0, type: "pageerror", msg: `seed=${seed} PAGEERROR: ${pageErrors.splice(0).join("; ")}` });
    }
    const fails = await checkOverlapOnPage(page, scriptData.duration, { seed, step });
    allFailures.push(...fails);
  }
  await browser.close();

  console.log(`overlap-check: template=${tmplArg} seeds=${sStart}..${sEnd} failures=${allFailures.length}`);
  const bySeed = new Map();
  for (const f of allFailures) {
    if (!bySeed.has(f.seed)) bySeed.set(f.seed, []);
    bySeed.get(f.seed).push(f);
  }
  for (const [s, list] of bySeed.entries()) {
    console.log(`  seed=${s}: ${list.length} failures`);
    for (const f of list.slice(0, 8)) {
      console.log(`    FAIL ${f.msg}`);
    }
  }
  process.exit(allFailures.length > 0 ? 1 : 0);
}
