#!/usr/bin/env node
/**
 * Portable Headless Chrome CDP Web Capture & Auth Flow Tool (Zero extra npm deps!).
 * Uses system Chrome/Chromium + Node 22+ native WebSocket CDP to capture crisp high-DPI
 * screenshots of any public or dev/staging website (optionally logging in with phone/email/OTP).
 * Stores all assets cleanly inside `generated/<project>/media/`.
 *
 * Usage:
 *   node scripts/capture-web-flow.mjs --url=https://example.com --project=my-web-demo
 *   node scripts/capture-web-flow.mjs --url=https://staging.example.com --project=my-web-demo --login-url=/sign-in --phone=01901011099 --otp=000000 --routes=/dashboard,/schedule,/nutrition
 */

import { spawn, execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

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

function findChromeBinary() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return process.env.CHROME_BIN;
  const candidates = ["google-chrome", "chromium", "chromium-browser", "/usr/bin/google-chrome", "/usr/bin/chromium"];
  for (const cmd of candidates) {
    try {
      const p = execSync(`which ${cmd} 2>/dev/null || true`, { encoding: "utf8" }).trim();
      if (p && fs.existsSync(p)) return p;
    } catch {}
    if (fs.existsSync(cmd)) return cmd;
  }
  throw new Error("No Chrome/Chromium binary found. Install Chrome or set CHROME_BIN.");
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.id = 1;
    this.pending = new Map();
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJs(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || "CDP eval error");
    }
    return res.result?.value;
  }
  async waitFor(expr, timeoutMs = 18000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        if (await this.evalJs(expr)) return true;
      } catch {}
      await sleep(300);
    }
    return false;
  }
  async waitHydrated() {
    await sleep(1400);
    await this.waitFor(
      "document.readyState === 'complete' && !document.querySelector('.initial-loader') && !document.querySelector('[class*=\"animate-pulse\"]')",
      14000
    );
    await sleep(900);
    await this.dismissBanners();
  }
  async dismissBanners() {
    await this.evalJs(`(() => {
      const b = [...document.querySelectorAll('button')].find(x => /install app|accept cookies|dismiss/i.test(x.innerText));
      if (b && b.parentElement) {
        const c = [...b.parentElement.querySelectorAll('button')].find(x => x !== b);
        if (c) c.click();
      }
    })()`).catch(() => {});
  }
  async shot(outPath) {
    const res = await this.send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, Buffer.from(res.data, "base64"));
    console.log("Saved:", path.relative(ROOT_DIR, outPath));
  }
  async setViewport(width, height, mobile = false, scale = 1.5) {
    await this.send("Emulation.setDeviceMetricsOverride", {
      width,
      height,
      deviceScaleFactor: scale,
      mobile,
    });
  }
}

async function getWsUrl(port) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Timed out waiting for Chrome CDP.");
}

async function main() {
  const args = parseArgs();
  if (!args.url) {
    console.error("Usage: node scripts/capture-web-flow.mjs --url=<https://...> --project=<name> [--viewport=desktop|mobile|both] [--login-url=/sign-in] [--phone=...] [--otp=...] [--routes=/dashboard,/settings]");
    process.exit(1);
  }

  const baseUrl = String(args.url).replace(/\/+$/, "");
  const slug = args.project ? String(args.project).replace(/[^a-zA-Z0-9_-]/g, "-") : "web-demo";
  const outDir = args.outDir
    ? path.resolve(ROOT_DIR, String(args.outDir))
    : path.join(ROOT_DIR, "generated", slug, "media");
  fs.mkdirSync(outDir, { recursive: true });

  const viewportMode = String(args.viewport || "desktop").toLowerCase();
  const port = 9240 + Math.floor(Math.random() * 40);
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "agy-cdp-"));
  const chromeBin = findChromeBinary();

  const chrome = spawn(
    chromeBin,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profileDir}`,
      "--no-sandbox",
      "--disable-gpu",
      "--disable-dev-shm-usage",
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  try {
    const wsUrl = await getWsUrl(port);
    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener("open", res);
      ws.addEventListener("error", rej);
    });

    const cdp = new CDPClient(ws);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    const doDesktop = viewportMode === "desktop" || viewportMode === "both";
    const doMobile = viewportMode === "mobile" || viewportMode === "both";

    if (doDesktop) {
      await cdp.setViewport(1440, 900, false, 1.5);
    } else {
      await cdp.setViewport(430, 932, true, 2);
    }

    const prefix = doDesktop ? "desk" : "mob";

    // 1. Public Landing Top + Scrolled
    await cdp.send("Page.navigate", { url: baseUrl + "/" });
    await cdp.waitHydrated();
    await cdp.shot(path.join(outDir, `${prefix}_home_top.png`));

    const totalH = (await cdp.evalJs("document.documentElement.scrollHeight")) || 1800;
    if (totalH > 950) {
      await cdp.evalJs(`window.scrollTo(0, ${Math.round(totalH * 0.55)})`);
      await sleep(700);
      await cdp.dismissBanners();
      await cdp.shot(path.join(outDir, `${prefix}_home_plans.png`));
    }

    // 2. Optional Login + OTP Flow
    let loggedInUrl = baseUrl + "/";
    if (args["login-url"] && args.phone) {
      const loginFull = new URL(String(args["login-url"]), baseUrl).href;
      await cdp.send("Page.navigate", { url: loginFull });
      await cdp.waitFor("document.querySelector('input[type=\"tel\"], input') !== null", 18000);
      await cdp.waitHydrated();
      await cdp.shot(path.join(outDir, `${prefix}_signin_empty.png`));

      await cdp.evalJs("document.querySelector('input[type=\"tel\"], input')?.focus()");
      await cdp.send("Input.insertText", { text: String(args.phone) });
      await sleep(400);
      await cdp.shot(path.join(outDir, `${prefix}_signin_filled.png`));

      await cdp.evalJs("([...document.querySelectorAll('button')].find(b => /continue|next|send|sign/i.test(b.innerText)))?.click()");

      if (args.otp) {
        await cdp.waitFor(
          "document.querySelectorAll('input').length >= 4 || /code|otp|verify/i.test(document.body.innerText)",
          12000
        );
        await sleep(800);
        await cdp.shot(path.join(outDir, `${prefix}_otp_empty.png`));

        const digits = String(args.otp).split("");
        const boxCount = (await cdp.evalJs("document.querySelectorAll('input').length")) || 1;
        if (boxCount >= digits.length) {
          for (let i = 0; i < digits.length; i++) {
            await cdp.evalJs(`document.querySelectorAll('input')[${i}]?.focus()`);
            await sleep(50);
            await cdp.send("Input.insertText", { text: digits[i] });
            await sleep(80);
          }
        } else {
          await cdp.evalJs("document.querySelector('input')?.focus()");
          await cdp.send("Input.insertText", { text: String(args.otp) });
        }
        await sleep(500);
        await cdp.shot(path.join(outDir, `${prefix}_otp_filled.png`));

        await cdp.evalJs("([...document.querySelectorAll('button')].find(b => /verify|confirm|continue|submit/i.test(b.innerText)))?.click()");
        await cdp.waitFor("!location.href.includes('sign-in') && !location.href.includes('login')", 15000);
        await cdp.waitHydrated();
        loggedInUrl = await cdp.evalJs("location.href");
        await cdp.shot(path.join(outDir, `${prefix}_dash_home.png`));
      }
    }

    // 3. Explicit or discovered feature routes
    const routeList = args.routes
      ? String(args.routes)
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean)
      : [];

    for (let i = 0; i < routeList.length; i++) {
      const r = routeList[i];
      const u = new URL(r, baseUrl).href;
      await cdp.send("Page.navigate", { url: u });
      await cdp.waitHydrated();
      const cleanName = r.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "home";
      await cdp.shot(path.join(outDir, `${prefix}_tab_${i + 1}_${cleanName}.png`));
    }

    // 4. Optional mobile pass if --viewport=both
    if (doDesktop && doMobile) {
      await cdp.setViewport(430, 932, true, 2);
      await cdp.send("Page.navigate", { url: loggedInUrl });
      await cdp.waitHydrated();
      await cdp.shot(path.join(outDir, "mob_dash_home.png"));
      for (let i = 0; i < routeList.length; i++) {
        const r = routeList[i];
        await cdp.send("Page.navigate", { url: new URL(r, baseUrl).href });
        await cdp.waitHydrated();
        const cleanName = r.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "") || "home";
        await cdp.shot(path.join(outDir, `mob_tab_${i + 1}_${cleanName}.png`));
      }
    }

    ws.close();
    console.log(`✓ Captured web flow assets to ${path.relative(ROOT_DIR, outDir)}`);
  } finally {
    chrome.kill("SIGKILL");
    fs.rmSync(profileDir, { recursive: true, force: true });
  }
}

main();
