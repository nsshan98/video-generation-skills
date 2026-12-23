#!/usr/bin/env node
/**
 * Beyond Traces — Zero-Human-Touch YouTube Studio Uploader (Playwright)
 *
 * Uses either:
 *   1) An isolated Chrome profile (`~/.chrome-beyond-traces`, recommended) so
 *      your personal browser profile stays completely separate, OR
 *   2) An existing Chrome remote-debugging session (`--cdp=http://127.0.0.1:9222`).
 *
 * Usage:
 *   node scripts/yt-upload.mjs --init-profile
 *   node scripts/yt-upload.mjs --config=projects/<slug>/upload/upload-config.json --dry-run
 *   node scripts/yt-upload.mjs --config=projects/<slug>/upload/upload-config.json
 *   node scripts/yt-upload.mjs --fix-us-dub=<videoId> --config=projects/<slug>/upload/upload-config.json
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const STUDIO_CHANNEL_URL =
  "https://studio.youtube.com/channel/UCz7fHhIxVox9cbtFOOA-ZZw";
const DEFAULT_PROFILE_DIR = path.join(os.homedir(), ".chrome-beyond-traces");

function parseArgs(argv) {
  const args = {
    initProfile: false,
    dryRun: false,
    allowPublic: false,
    profileDir: DEFAULT_PROFILE_DIR,
    cdp: null,
    config: null,
    fixUsDub: null,
  };
  for (const raw of argv.slice(2)) {
    if (raw === "--init-profile") args.initProfile = true;
    else if (raw === "--dry-run") args.dryRun = true;
    else if (raw === "--allow-public") args.allowPublic = true;
    else if (raw.startsWith("--profile-dir="))
      args.profileDir = path.resolve(raw.slice("--profile-dir=".length));
    else if (raw.startsWith("--cdp=")) args.cdp = raw.slice("--cdp=".length);
    else if (raw.startsWith("--config="))
      args.config = path.resolve(raw.slice("--config=".length));
    else if (raw.startsWith("--fix-us-dub="))
      args.fixUsDub = raw.slice("--fix-us-dub=".length);
    else if (raw === "--help" || raw === "-h") {
      printUsage();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${raw}`);
    }
  }
  return args;
}

function printUsage() {
  console.log(`Beyond Traces YouTube Studio Uploader
Usage:
  node scripts/yt-upload.mjs --init-profile [--profile-dir=~/.chrome-beyond-traces]
  node scripts/yt-upload.mjs --config=<upload-config.json> [--dry-run] [--cdp=http://127.0.0.1:9222]
  node scripts/yt-upload.mjs --fix-us-dub=<videoId> --config=<upload-config.json>

Config JSON fields:
  videoPath          (required) Path to .mp4
  thumbnailPath      (optional) Path to 1280x720 .jpg (omit for Shorts)
  captionsBnPath     (optional) Path to Bangla .srt
  captionsEnPath     (optional) Path to English .srt
  title              (required) Video title (<=100 chars)
  description        (required) Video description (<=5000 chars)
  tags               (optional) Array of strings (joined <=500 chars)
  playlist           (optional) Playlist name (created if missing)
  isShort            (optional) boolean (default false)
  relatedVideoTitle  (optional) Search text for Shorts Related video
  visibility         (optional) "Unlisted" (default) | "Scheduled" (requires scheduleDate, scheduleTime)
  scheduleDate       (optional) e.g. "Jan 1, 2027"
  scheduleTime       (optional) e.g. "8:00 PM"
  englishTranslation (optional) { title, description }
`);
}

async function loadPlaywright() {
  const repoRoot = path.resolve(import.meta.dirname, "..");
  const candidates = [
    path.join(repoRoot, "node_modules", "playwright", "index.mjs"),
    path.join(repoRoot, "html-engine", "node_modules", "playwright", "index.mjs"),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand)) {
      const mod = await import(pathToFileURL(cand).href);
      return mod.default ?? mod;
    }
  }
  const req = createRequire(import.meta.url);
  return req("playwright");
}

function validateConfig(configPath, allowPublic) {
  if (!configPath || !fs.existsSync(configPath)) {
    throw new Error(`Missing config file: ${configPath}`);
  }
  const raw = JSON.parse(fs.readFileSync(configPath, "utf8"));
  const baseDir = path.dirname(configPath);
  const resolveRel = (p) => (p ? path.resolve(baseDir, p) : null);

  const cfg = {
    videoPath: resolveRel(raw.videoPath),
    thumbnailPath: resolveRel(raw.thumbnailPath),
    captionsBnPath: resolveRel(raw.captionsBnPath),
    captionsEnPath: resolveRel(raw.captionsEnPath),
    title: String(raw.title ?? "").trim(),
    description: String(raw.description ?? ""),
    tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [],
    playlist: raw.playlist ? String(raw.playlist) : null,
    isShort: Boolean(raw.isShort),
    relatedVideoTitle: raw.relatedVideoTitle ? String(raw.relatedVideoTitle) : null,
    alteredContent: Boolean(raw.alteredContent),
    visibility: String(raw.visibility ?? "Unlisted"),
    scheduleDate: raw.scheduleDate ? String(raw.scheduleDate) : null,
    scheduleTime: raw.scheduleTime ? String(raw.scheduleTime) : null,
    englishTranslation: raw.englishTranslation
      ? {
          title: String(raw.englishTranslation.title ?? "").trim(),
          description: String(raw.englishTranslation.description ?? ""),
        }
      : null,
  };

  if (!cfg.videoPath || !fs.existsSync(cfg.videoPath)) {
    throw new Error(`Video MP4 not found: ${cfg.videoPath}`);
  }
  if (cfg.thumbnailPath && !fs.existsSync(cfg.thumbnailPath)) {
    throw new Error(`Thumbnail not found: ${cfg.thumbnailPath}`);
  }
  if (cfg.captionsBnPath && !fs.existsSync(cfg.captionsBnPath)) {
    throw new Error(`Bangla SRT not found: ${cfg.captionsBnPath}`);
  }
  if (cfg.captionsEnPath && !fs.existsSync(cfg.captionsEnPath)) {
    throw new Error(`English SRT not found: ${cfg.captionsEnPath}`);
  }
  if (!cfg.title || cfg.title.length > 100) {
    throw new Error(`Invalid title length (${cfg.title.length}/100)`);
  }
  const tagStr = cfg.tags.join(", ");
  if (tagStr.length > 500) {
    throw new Error(`Tags exceed 500 chars (${tagStr.length}/500)`);
  }
  if (cfg.visibility === "Public" && !allowPublic) {
    throw new Error(
      `Refusing visibility="Public" without --allow-public safety flag.`,
    );
  }
  if (
    cfg.visibility === "Scheduled" &&
    (!cfg.scheduleDate || !cfg.scheduleTime)
  ) {
    throw new Error(
      `visibility="Scheduled" requires both scheduleDate and scheduleTime.`,
    );
  }
  return cfg;
}

async function openBrowserSession(playwright, args) {
  if (args.cdp) {
    const browser = await playwright.chromium.connectOverCDP(args.cdp);
    const context = browser.contexts()[0] ?? (await browser.newContext());
    const page = context.pages()[0] ?? (await context.newPage());
    return {
      browser,
      context,
      page,
      close: async () => {
        await browser.close();
      },
    };
  }

  fs.mkdirSync(args.profileDir, { recursive: true });
  const launchOpts = {
    headless: false,
    chromiumSandbox: true,
    ignoreDefaultArgs: ["--no-sandbox", "--enable-automation"],
    viewport: { width: 1440, height: 900 },
    args: ["--disable-blink-features=AutomationControlled"],
  };
  let context;
  try {
    context = await playwright.chromium.launchPersistentContext(args.profileDir, {
      ...launchOpts,
      channel: "chrome",
    });
  } catch {
    context = await playwright.chromium.launchPersistentContext(
      args.profileDir,
      {
        ...launchOpts,
        chromiumSandbox: false,
      },
    );
  }
  const page = context.pages()[0] ?? (await context.newPage());
  return {
    browser: null,
    context,
    page,
    close: async () => {
      await context.close();
    },
  };
}

async function initProfile(playwright, args) {
  console.log(`Opening isolated Chrome profile at: ${args.profileDir}`);
  console.log(
    "Sign in to @beyond.traces YouTube Studio, then close the browser window when done.",
  );
  const { context, page } = await openBrowserSession(playwright, {
    ...args,
    cdp: null,
  });
  await page.goto(STUDIO_CHANNEL_URL, { waitUntil: "domcontentloaded" });
  await new Promise((resolve) => context.on("close", resolve));
  console.log("Isolated YouTube Studio profile saved.");
}

async function uploadSrtInDialog(page, srtPath) {
  await page.getByRole("button", { name: /Upload file/i }).click();
  const withTiming = page.getByRole("radio", { name: /With timing/i });
  if (await withTiming.isVisible({ timeout: 3000 }).catch(() => false)) {
    await withTiming.check();
  }
  const [fileChooser] = await Promise.all([
    page.waitForEvent("filechooser", { timeout: 10000 }),
    page.getByRole("button", { name: /^Continue$/i }).click(),
  ]);
  await fileChooser.setFiles(srtPath);
  await page.waitForTimeout(1500);
  const publishBtn = page.getByRole("button", { name: /^Publish$/i });
  await publishBtn.waitFor({ state: "visible", timeout: 15000 });
  await publishBtn.click();
  await page.waitForTimeout(1500);
}

async function applyTranslations(page, videoId, cfg) {
  const url = `https://studio.youtube.com/video/${videoId}/translations`;
  await page.goto(url, { waitUntil: "networkidle" });

  if (cfg.englishTranslation) {
    const addLangBtn = page.getByRole("button", { name: /Add language/i });
    await addLangBtn.waitFor({ state: "visible", timeout: 15000 });
    await addLangBtn.click();
    await page
      .getByRole("menuitem", { name: /^English$/i })
      .first()
      .click();
    await page.waitForTimeout(800);

    const enRow = page.locator("ytgn-video-translation-row", {
      hasText: /^English\b/,
    }).first();
    const addMetaBtn = enRow.getByRole("button", { name: /Add/i }).last();
    if (await addMetaBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await addMetaBtn.click();
      await page
        .getByLabel(/Translated title|Title/i)
        .first()
        .fill(cfg.englishTranslation.title);
      await page
        .getByLabel(/Translated description|Description/i)
        .first()
        .fill(cfg.englishTranslation.description);
      await page.getByRole("button", { name: /^Publish$/i }).click();
      await page.waitForTimeout(1200);
    }
  }

  if (cfg.captionsBnPath) {
    const uploadManual = page.getByRole("button", { name: /Upload manual/i });
    if (await uploadManual.isVisible({ timeout: 5000 }).catch(() => false)) {
      await uploadManual.click();
      const withTiming = page.getByRole("radio", { name: /With timing/i });
      if (await withTiming.isVisible({ timeout: 3000 }).catch(() => false)) {
        await withTiming.check();
      }
      const [fc] = await Promise.all([
        page.waitForEvent("filechooser", { timeout: 10000 }),
        page.getByRole("button", { name: /^Continue$/i }).click(),
      ]);
      await fc.setFiles(cfg.captionsBnPath);
      await page.waitForTimeout(1500);
      await page.getByRole("button", { name: /^Publish$/i }).click();
      await page.waitForTimeout(1500);
    }
  }

  if (cfg.captionsEnPath) {
    const enRow = page.locator("ytgn-video-translation-row", {
      hasText: /^English\b/,
    }).first();
    const addSubBtn = enRow.getByRole("button", { name: /Add/i }).first();
    if (await addSubBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
      await addSubBtn.click();
      await uploadSrtInDialog(page, cfg.captionsEnPath);
    }
  }
}

async function fixUsDubRow(page, videoId, cfg) {
  if (!cfg.englishTranslation) {
    throw new Error("englishTranslation is required for --fix-us-dub");
  }
  await page.goto(`https://studio.youtube.com/video/${videoId}/translations`, {
    waitUntil: "networkidle",
  });
  const usRow = page.locator("ytgn-video-translation-row", {
    hasText: /English \(United States\)/i,
  });
  if (!(await usRow.isVisible({ timeout: 5000 }).catch(() => false))) {
    console.log("English (United States) row not present yet.");
    return;
  }
  await usRow.getByRole("button", { name: /Edit|Add/i }).last().click();
  await page
    .getByLabel(/Translated title|Title/i)
    .first()
    .fill(cfg.englishTranslation.title);
  await page
    .getByLabel(/Translated description|Description/i)
    .first()
    .fill(cfg.englishTranslation.description);
  const submitBtn = page.getByRole("button", { name: /Update|Publish/i }).first();
  await submitBtn.click();
  await page.waitForTimeout(1500);
  console.log(`Updated English (United States) metadata for ${videoId}.`);
}

async function runUpload(playwright, args, cfg) {
  const session = await openBrowserSession(playwright, args);
  const { page } = session;
  try {
    await page.goto(STUDIO_CHANNEL_URL, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /^Create$/i }).click();
    await page.getByRole("menuitem", { name: /Upload videos/i }).click();

    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: "attached", timeout: 15000 });
    await fileInput.setInputFiles(cfg.videoPath);

    const titleBox = page.locator("#title-textarea #textbox").first();
    await titleBox.waitFor({ state: "visible", timeout: 30000 });
    await titleBox.fill(cfg.title);

    const descBox = page.locator("#description-textarea #textbox").first();
    await descBox.fill(cfg.description);

    if (cfg.thumbnailPath && !cfg.isShort) {
      const thumbInput = page
        .locator('input[type="file"][accept*="image"]')
        .first();
      await thumbInput.setInputFiles(cfg.thumbnailPath);
    }

    if (cfg.playlist) {
      await page.locator("ytcp-video-metadata-playlists").click();
      await page.waitForTimeout(600);
      const existing = page.getByRole("checkbox", { name: cfg.playlist });
      if (await existing.isVisible({ timeout: 2000 }).catch(() => false)) {
        await existing.check();
      } else {
        await page.getByRole("button", { name: /New playlist/i }).click();
        await page.getByLabel(/Add title|Title/i).fill(cfg.playlist);
        await page.getByRole("button", { name: /^Create$/i }).click();
        await page.waitForTimeout(800);
      }
      await page.getByRole("button", { name: /^Done$/i }).click();
    }

    await page
      .getByRole("radio", { name: /No, it's not made for kids/i })
      .check();

    const showMore = page.getByRole("button", { name: /Show more/i });
    if (await showMore.isVisible({ timeout: 2000 }).catch(() => false)) {
      await showMore.click();
    }

    const alteredRadio = page.getByRole("radio", {
      name: cfg.alteredContent ? /^Yes$/i : /^No$/i,
    });
    if (await alteredRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
      await alteredRadio.first().check();
    }

    if (cfg.tags.length > 0) {
      const clearTags = page.getByRole("button", { name: /Clear all/i });
      if (await clearTags.isVisible({ timeout: 1500 }).catch(() => false)) {
        await clearTags.click();
      }
      const tagInput = page.getByPlaceholder(/Add tag/i);
      await tagInput.fill(cfg.tags.join(", "));
      await tagInput.press("Enter");
    }

    // Advance Next -> Video elements -> Checks -> Visibility
    for (let step = 0; step < 3; step++) {
      await page.getByRole("button", { name: /^Next$/i }).click();
      await page.waitForTimeout(800);
    }

    if (cfg.visibility === "Scheduled") {
      await page.getByRole("radio", { name: /Schedule/i }).check();
      const dateInput = page.locator("#datepicker-trigger input").first();
      await dateInput.fill(cfg.scheduleDate);
      await dateInput.press("Enter");
      const timeInput = page.locator("#time-of-day-trigger input").first();
      await timeInput.fill(cfg.scheduleTime);
      await timeInput.press("Enter");
    } else {
      await page.getByRole("radio", { name: /^Unlisted$/i }).check();
    }

    const videoLinkEl = page.locator('a[href*="youtu.be/"]').first();
    const videoUrl = (await videoLinkEl.getAttribute("href")) ?? "";
    const videoId = videoUrl.split("/").pop()?.split("?")[0] ?? "";

    const saveBtn = page.getByRole("button", {
      name: cfg.visibility === "Scheduled" ? /^Schedule$/i : /^Save$/i,
    });
    await saveBtn.click();
    await page.waitForTimeout(3000);

    console.log(`Uploaded & saved: ${videoUrl} (id=${videoId})`);
    if (videoId) {
      await applyTranslations(page, videoId, cfg);
      console.log(`Translations & captions applied for ${videoId}`);
    }
  } catch (err) {
    const errShot = path.join(path.dirname(args.config), "yt-upload-error.png");
    await page.screenshot({ path: errShot }).catch(() => {});
    console.error(`Error screenshot saved to: ${errShot}`);
    throw err;
  } finally {
    await session.close();
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const playwright = await loadPlaywright();

  if (args.initProfile) {
    await initProfile(playwright, args);
    return;
  }

  const cfg = validateConfig(args.config, args.allowPublic);

  if (args.dryRun) {
    console.log("Dry-run validation passed:");
    console.log(
      JSON.stringify(
        {
          profileDir: args.cdp ? `CDP:${args.cdp}` : args.profileDir,
          videoPath: cfg.videoPath,
          thumbnailPath: cfg.thumbnailPath,
          captionsBnPath: cfg.captionsBnPath,
          captionsEnPath: cfg.captionsEnPath,
          title: cfg.title,
          tagsChars: cfg.tags.join(", ").length,
          playlist: cfg.playlist,
          visibility: cfg.visibility,
          schedule: cfg.visibility === "Scheduled"
            ? `${cfg.scheduleDate} @ ${cfg.scheduleTime}`
            : null,
          hasEnglishTranslation: Boolean(cfg.englishTranslation),
        },
        null,
        2,
      ),
    );
    return;
  }

  if (args.fixUsDub) {
    const session = await openBrowserSession(playwright, args);
    try {
      await fixUsDubRow(session.page, args.fixUsDub, cfg);
    } finally {
      await session.close();
    }
    return;
  }

  await runUpload(playwright, args, cfg);
}

main().catch((err) => {
  console.error(err?.stack || err?.message || err);
  process.exit(1);
});
