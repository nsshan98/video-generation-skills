#!/usr/bin/env node
/**
 * Universal Story Timeline Builder for Remotion Video Generation Skill
 *
 * Usage:
 *   node scripts/build-story-timeline.mjs --input=path/to/story-input.json [--out=template/src/timeline.json]
 *
 * Converts a high-level story scene plan (scenes, audio, characters, timed dialogue,
 * at-a-glance action beats) into a Remotion-ready timeline.json.
 */

import fs from "node:fs";
import path from "node:path";

function parseArgs() {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith("--")) {
      const [key, value] = arg.slice(2).split("=");
      args[key] = value ?? true;
    }
  }
  return args;
}

function generateWordTimestamps(text, totalDurationSec) {
  if (!text || !text.trim()) return [];
  const rawWords = text.trim().split(/\s+/).filter(Boolean);
  if (rawWords.length === 0) return [];

  const weights = rawWords.map((word) => {
    let w = word.length + 1;
    if (/[।?!]/.test(word)) w += 3;
    else if (/[,;:—-]/.test(word)) w += 1.5;
    return w;
  });

  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  const timePerWeight = totalDurationSec / totalWeight;

  let current = 0;
  return rawWords.map((word, i) => {
    const dur = weights[i] * timePerWeight;
    const start = parseFloat(current.toFixed(2));
    const end = parseFloat((current + dur).toFixed(2));
    current += dur;
    return { word, start, end };
  });
}

const args = parseArgs();
const inputPath = args.input || "scripts/story-input.json";
const outputPath = args.out || "template/src/timeline.json";

// Ensure template/public/generated -> ../../generated symlink when generated/ folder is used
const generatedDir = path.resolve("generated");
const publicGeneratedLink = path.resolve("template/public/generated");
if (fs.existsSync(generatedDir)) {
  try {
    fs.lstatSync(publicGeneratedLink);
  } catch {
    fs.symlinkSync("../../generated", publicGeneratedLink);
  }
}

if (!fs.existsSync(inputPath)) {
  console.error(`❌ Input file not found: ${inputPath}`);
  console.log(`\nUsage: node scripts/build-story-timeline.mjs --input=<path-to-story-input.json>`);
  process.exit(1);
}

const rawData = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const fps = rawData.fps || 30;
const width = rawData.width || 1080;
const height = rawData.height || 1920;
const title = rawData.title || "Animated Story Video";

const scenes = rawData.scenes || [];
if (scenes.length === 0) {
  console.error("❌ No scenes found in input JSON.");
  process.exit(1);
}

// Validate prop.type, mgType, enums, and propFields
const knownTypesPath = path.resolve(import.meta.dirname, "../template/src/knownTypes.json");
const enumsPath = path.resolve(import.meta.dirname, "../template/src/enums.json");
const propFieldsPath = path.resolve(import.meta.dirname, "../template/src/propFields.json");
if (!fs.existsSync(knownTypesPath) || !fs.existsSync(enumsPath) || !fs.existsSync(propFieldsPath)) {
  console.error("❌ Missing knownTypes.json, enums.json, or propFields.json. Run: node scripts/gen-known-types.mjs && node scripts/gen-enums.mjs");
  process.exit(1);
}
const { propTypes = [], mgTypes = [] } = JSON.parse(fs.readFileSync(knownTypesPath, "utf8"));
const enums = JSON.parse(fs.readFileSync(enumsPath, "utf8"));
const propFields = JSON.parse(fs.readFileSync(propFieldsPath, "utf8"));
const knownSet = new Set(propTypes);
const mgSet = new Set(mgTypes);
const lev = (a, b) => {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0));
  return dp[a.length][b.length];
};
const checkEnum = (val, list, label, idx) => {
  if (!val || !list || list.length === 0) return;
  if (!list.includes(val)) {
    const best = [...list].sort((x, y) => lev(val, x) - lev(val, y))[0];
    console.error(`❌ Unknown ${label} "${val}" in scene #${idx + 1}. Did you mean "${best}"?`);
    process.exit(1);
  }
};
const demoComponentsPath = path.resolve(import.meta.dirname, "../template/src/demoComponents.json");
const demoComponents = fs.existsSync(demoComponentsPath) ? JSON.parse(fs.readFileSync(demoComponentsPath, "utf8")) : {};

for (let i = 0; i < scenes.length; i++) {
  const sc = scenes[i];
  const mType = sc?.mgType;
  if (mType && demoComponents[mType] && !sc.allowDemoContent) {
    const info = demoComponents[mType];
    if (info.requiresImageSrc) {
      const img = sc?.interactivePhone?.imageSrc;
      const imgPath = img ? path.resolve(import.meta.dirname, "../template/public", img) : null;
      if (!img || !fs.existsSync(imgPath)) {
        console.error(`❌ "${mType}" in scene #${i + 1} has no existing imageSrc under template/public. ${info.reason}. Use ${info.alternative} or set "allowDemoContent": true.`);
        process.exit(1);
      }
    } else {
      console.error(`❌ "${mType}" in scene #${i + 1} is a hard-coded demo component (${info.reason}). Use ${info.alternative} or set "allowDemoContent": true.`);
      process.exit(1);
    }
  }
  // Duplicate-text check within one scene (>= 6 chars)
  const seenTexts = new Map();
  const addText = (src, val) => {
    if (typeof val !== "string") return;
    const t = val.trim();
    if (t.length < 6) return;
    if (seenTexts.has(t) && seenTexts.get(t) !== src) {
      console.error(`❌ Duplicate text "${t}" in scene #${i + 1} (${seenTexts.get(t)} and ${src}).`);
      process.exit(1);
    }
    seenTexts.set(t, src);
  };
  addText("title", sc?.title);
  addText("kineticText.text", sc?.kineticText?.text);
  addText("bentoShowcase.title", sc?.bentoShowcase?.title);
  if (Array.isArray(sc?.bentoShowcase?.cards)) {
    sc.bentoShowcase.cards.forEach((c, ci) => addText(`bentoShowcase.cards[${ci}].title`, c?.title));
  }
}

for (let i = 0; i < scenes.length; i++) {
  const sc = scenes[i];
  const pType = sc?.prop?.type;
  if (pType && !knownSet.has(pType)) {
    const best = [...propTypes].sort((x, y) => lev(pType, x) - lev(pType, y))[0];
    console.error(`❌ Unknown prop.type "${pType}" in scene #${i + 1}. Did you mean "${best}"?`);
    process.exit(1);
  }
  if (pType && propFields[pType]) {
    const allowed = new Set(propFields[pType]);
    const passed = Object.keys(sc.prop).filter((k) => k !== "type");
    const bad = passed.filter((k) => !allowed.has(k));
    if (bad.length > 0) {
      console.error(`❌ ${pType} reads [${propFields[pType].join(", ")}]; scene #${i + 1} passed unread field(s): [${bad.join(", ")}]`);
      process.exit(1);
    }
  }
  const mType = sc?.mgType;
  if (mType && mgTypes.length > 0 && !mgSet.has(mType)) {
    const best = [...mgTypes].sort((x, y) => lev(mType, x) - lev(mType, y))[0];
    console.error(`❌ Unknown mgType "${mType}" in scene #${i + 1}. Did you mean "${best}"?`);
    process.exit(1);
  }
  if (mType && mgTypes.length === 0) {
    console.error(`❌ Unknown mgType "${mType}" in scene #${i + 1}.`);
    process.exit(1);
  }
  if (sc?.character && sc.character !== "none" && !sc?.characterSeed) checkEnum(sc.character, enums.characterIds, "character", i);
  checkEnum(sc?.characterPose, enums.characterPoses, "characterPose", i);
  checkEnum(sc?.characterPosition, enums.characterPositions, "characterPosition", i);
  checkEnum(sc?.backgroundTheme, enums.backgroundThemes, "backgroundTheme", i);
  checkEnum(sc?.colorGrade, enums.colorGrades, "colorGrade", i);
  checkEnum(sc?.motion, enums.motions, "motion", i);
  checkEnum(sc?.splitMode, enums.splitModes, "splitMode", i);
}

const items = [];
const soundEffects = [];
const voiceIntervals = [];
const enableAutoSfx = rawData.autoSfx !== false;
const defaultTransition = rawData.defaultTransition;
let currentCursorTime = 0;

for (let i = 0; i < scenes.length; i++) {
  const s = scenes[i];
  const sceneDuration = s.duration || s.sceneDuration || 5.0;
  const incomingTransition = i > 0 ? (s.transition || defaultTransition) : undefined;
  const transitionFrames =
    incomingTransition && incomingTransition.type && incomingTransition.type !== "none"
      ? (incomingTransition.durationFrames || 12)
      : 0;
  const overlapSec = transitionFrames > 0 ? transitionFrames / fps : 0;
  const sceneStart =
    s.start !== undefined
      ? s.start
      : Math.max(0, Number((currentCursorTime - overlapSec).toFixed(4)));
  const isMG = s.type === "motion-graphics-scene";

  const rawNarration = s.narration || s.subtitle || "";
  const narrationText = rawNarration.replace(/\[[a-zA-Z_\s]+\]/g, "").replace(/\s+/g, " ").trim();
  const words = s.words || (narrationText ? generateWordTimestamps(narrationText, sceneDuration) : undefined);

  if (isMG) {
    items.push({
      type: "motion-graphics-scene",
      start: sceneStart,
      duration: sceneDuration,
      mgType: s.mgType || "comparison",
      title: s.title || "",
      subtitle: s.subtitle || "",
      badge: s.badge,
      imageSrc: s.imageSrc,
      logoSrc: s.logoSrc,
      ctaLabel: s.ctaLabel,
      accentColor: s.accentColor,
      narration: narrationText,
      words: words,
      highlightWords: s.highlightWords || [],
      comparisonLeft: s.comparisonLeft,
      comparisonRight: s.comparisonRight,
      checklistItems: s.checklistItems,
      flowSteps: s.flowSteps,
      timeLabel: s.timeLabel,
      timeDetail: s.timeDetail,
      timeIcon: s.timeIcon,
      quoteText: s.quoteText,
      quoteAuthor: s.quoteAuthor,
      optionsCTA: s.optionsCTA,
      backgroundGradient: s.backgroundGradient,
      browserUrl: s.browserUrl,
      interactiveCursor: s.interactiveCursor || (s.interactiveAction?.type === "cursor_click" ? s.interactiveAction : undefined),
      countUp: s.countUp || (s.interactiveAction?.type === "count_up" ? s.interactiveAction : undefined),
      particleBurst: s.particleBurst || (s.interactiveAction?.burst ? { type: s.interactiveAction.burst } : undefined),
      markerHighlight: typeof s.markerHighlight === "string" ? { text: s.markerHighlight } : s.markerHighlight,
      tornPaperCard: s.tornPaperCard,
      cyberHud: s.cyberHud,
      kineticText: s.kineticText,
      traveler: s.traveler,
      continuousMorph: s.continuousMorph,
      deviceMockup: s.deviceMockup,
      bpm: s.bpm,
      transition: s.transition,
      shotcraftCamera: s.shotcraftCamera,
      audioVisualizer: s.audioVisualizer,
      lottie: s.lottie,
      pollCard: s.pollCard,
      bentoShowcase: s.bentoShowcase,
      appScreen: s.appScreen,
      codeShowcase: s.codeShowcase,
      mapPin: s.mapPin,
      whiteboard: s.whiteboard,
      diagram: s.diagram,
      audiogram: s.audiogram,
      interactivePhone: s.interactivePhone,
      playStoreMorph: s.playStoreMorph,
      interactiveBento: s.interactiveBento,
      webBrowserDemo: s.webBrowserDemo,
    });
  } else if (s.type === "three-d-scene") {
    items.push({
      type: "three-d-scene",
      start: sceneStart,
      duration: sceneDuration,
      style3d: s.style3d || "stickman",
      cameraPreset: s.cameraPreset || "orbit",
      coStar: Boolean(s.coStar),
      accentColor: s.accentColor,
      backgroundColor: s.backgroundColor,
      badge: s.badge,
      title: s.title,
      narration: narrationText || undefined,
      subtitle: s.subtitle || undefined,
      words: words,
      highlightWords: s.highlightWords || [],
      transition: s.transition,
    });
  } else if (s.type === "video") {
    items.push({
      type: "video",
      src: s.src || s.videoSrc,
      start: sceneStart,
      duration: sceneDuration,
      startFrom: s.startFrom,
      volume: s.volume,
      muted: s.muted,
      fit: s.fit,
      fadeIn: s.fadeIn,
      fadeOut: s.fadeOut,
      playbackRate: s.playbackRate,
      speedRamp: s.speedRamp,
      colorGrade: s.colorGrade,
      motion: s.motion,
      zoomFrom: s.zoomFrom,
      zoomTo: s.zoomTo,
      panXFrom: s.panXFrom,
      panXTo: s.panXTo,
      panYFrom: s.panYFrom,
      panYTo: s.panYTo,
      letterbox: s.letterbox,
      vignette: s.vignette,
      splitMode: s.splitMode,
      secondaryVideoSrc: s.secondaryVideoSrc,
      secondaryImageSrc: s.secondaryImageSrc,
      secondaryStartFrom: s.secondaryStartFrom,
      secondaryPlaybackRate: s.secondaryPlaybackRate,
      secondaryLabel: s.secondaryLabel,
      badge: s.badge,
      topPillBadge: s.topPillBadge,
      accentColor: s.accentColor,
      narration: narrationText || undefined,
      subtitle: s.subtitle || undefined,
      words: words,
      highlightWords: s.highlightWords || [],
      kineticText: s.kineticText,
      posterHeadline: s.posterHeadline,
      whipZoom: s.whipZoom,
      flashIn: s.flashIn,
      impactShake: s.impactShake,
      glitchBurst: s.glitchBurst,
      lightLeak: s.lightLeak,
      anamorphicFlare: s.anamorphicFlare,
      viewfinderHud: s.viewfinderHud,
      filmGrain: s.filmGrain,
      motionBlur: s.motionBlur,
      bassPulse: s.bassPulse,
      rotoOverlaySrc: s.rotoOverlaySrc,
      halation: s.halation,
      crtScanlines: s.crtScanlines,
      beforeAfterWipe: s.beforeAfterWipe,
      workoutHud: s.workoutHud,
      textMaskIntro: s.textMaskIntro,
      poeticCaption: s.poeticCaption,
      blurTransition: s.blurTransition,
      whipPan: s.whipPan,
      spinBlur: s.spinBlur,
      chromaticSplit: s.chromaticSplit,
      keyframes: s.keyframes,
      shapeMask: s.shapeMask,
      sfxCue: s.sfxCue,
      shotcraftCamera: s.shotcraftCamera,
      interactiveCursor: s.interactiveCursor,
      countUp: s.countUp,
      particleBurst: s.particleBurst,
      markerHighlight: typeof s.markerHighlight === "string" ? { text: s.markerHighlight } : s.markerHighlight,
      audioVisualizer: s.audioVisualizer,
      transition: s.transition,
    });
  } else {
    items.push({
      type: "animated-scene",
      sceneIndex: s.sceneIndex || i + 1,
      start: sceneStart,
      duration: sceneDuration,
      subtitle: s.subtitle || "",
      narration: narrationText,
      words: words || [],
      highlightWords: s.highlightWords || [],
      highlightWords: s.highlightWords || [],
      character:
        s.character ||
        rawData.defaultCharacter ||
        (rawData.title
          ? `auto_${rawData.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14) || "lead"}`
          : "rashed"),
      characterOverrides: s.characterOverrides || rawData.characterOverrides || undefined,
      characterPose: s.characterPose || "standing",
      characterPoses: s.characterPoses || undefined,
      characterPosition: s.characterPosition || (s.secondaryCharacter ? "right" : "center"),
      secondaryCharacter: s.secondaryCharacter || undefined,
      secondaryOverrides: s.secondaryOverrides || rawData.secondaryOverrides || undefined,
      secondaryPose: s.secondaryPose || (s.secondaryCharacter ? "standing" : undefined),
      secondaryPoses: s.secondaryPoses || undefined,
      secondaryPosition: s.secondaryPosition || (s.secondaryCharacter ? "left" : undefined),
      tertiaryCharacter: s.tertiaryCharacter || undefined,
      tertiaryOverrides: s.tertiaryOverrides || rawData.tertiaryOverrides || undefined,
      tertiaryPose: s.tertiaryPose || (s.tertiaryCharacter ? "standing" : undefined),
      tertiaryPoses: s.tertiaryPoses || undefined,
      tertiaryPosition: s.tertiaryPosition || (s.tertiaryCharacter ? "center" : undefined),
      crowd: s.crowd || undefined,
      backgroundTheme: s.backgroundTheme || rawData.defaultBackground || "clothing_store",
      speechBubble: s.speechBubble,
      speechBubbles: s.speechBubbles,
      hookCard: s.hookCard,
      pinNote: s.pinNote,
      sticker: s.sticker,
      prop: s.prop,
      contextIcon: s.contextIcon,
      metaphor: s.metaphor,
      rackFocus: s.rackFocus,
      screenShake: Boolean(s.screenShake),
      interactiveCursor: s.interactiveCursor || (s.interactiveAction?.type === "cursor_click" ? s.interactiveAction : undefined),
      countUp: s.countUp || (s.interactiveAction?.type === "count_up" ? s.interactiveAction : undefined),
      particleBurst: s.particleBurst || (s.interactiveAction?.burst ? { type: s.interactiveAction.burst } : undefined),
      markerHighlight: typeof s.markerHighlight === "string" ? { text: s.markerHighlight } : s.markerHighlight,
      tornPaperCard: s.tornPaperCard,
      oneTakeTransition: s.oneTakeTransition,
      cameraAngle: s.cameraAngle || (s.screenShake ? "dutch_left" : undefined),
      parallax: s.parallax !== false,
      cameraMotion: s.cameraMotion || undefined,
      cameraShot: s.cameraShot || undefined,
      poseSequence: s.poseSequence || undefined,
      secondaryPoseSequence: s.secondaryPoseSequence || undefined,
      emotionEffect: s.emotionEffect || undefined,
      secondaryEmotionEffect: s.secondaryEmotionEffect || undefined,
      walkIn: s.walkIn || undefined,
      lightingMood: s.lightingMood || undefined,
      tornPaperQuote: s.tornPaperQuote || undefined,
      stickyHook: s.stickyHook || undefined,
      dialogueStyle: s.dialogueStyle || undefined,
      brandingBadge: s.brandingBadge || undefined,
      mascot: s.mascot !== undefined ? s.mascot : undefined,
      characterBadge: s.characterBadge || undefined,
      secondaryBadge: s.secondaryBadge || undefined,
      topPillBadge: s.topPillBadge || undefined,
      jumpCutZoom: s.jumpCutZoom || undefined,
      cyberHud: s.cyberHud,
      kineticText: s.kineticText,
      traveler: s.traveler,
      continuousMorph: s.continuousMorph,
      deviceMockup: s.deviceMockup,
      bpm: s.bpm,
      transition: s.transition,
      shotcraftCamera: s.shotcraftCamera,
      audioVisualizer: s.audioVisualizer,
      lottie: s.lottie,
      pollCard: s.pollCard,
      bentoShowcase: s.bentoShowcase,
      appScreen: s.appScreen,
      codeShowcase: s.codeShowcase,
      mapPin: s.mapPin,
      whiteboard: s.whiteboard,
      diagram: s.diagram,
      audiogram: s.audiogram,
      interactivePhone: s.interactivePhone,
      playStoreMorph: s.playStoreMorph,
      interactiveBento: s.interactiveBento,
      webBrowserDemo: s.webBrowserDemo,
    });
  }

  // Voice interval tracking for BGM Auto-Ducking
  if (s.audioSrc || s.narration || (s.words && s.words.length > 0)) {
    voiceIntervals.push({
      startFrame: Math.round(sceneStart * fps),
      endFrame: Math.round((sceneStart + sceneDuration) * fps),
    });
  }

  // Explicit Pro NLE Trailer SFX Cue (sub_boom, riser_whoosh, glitch_hit, shutter_snap, etc.)
  if (s.sfxCue) {
    const cueName = String(s.sfxCue).replace(/\.wav$/i, "");
    const cueDur = cueName === "sub_boom" || cueName === "riser_whoosh" ? 1.1 : 0.35;
    soundEffects.push({
      src: `media/sfx/${cueName}.wav`,
      frame: Math.max(0, Math.round(sceneStart * fps) + (s.sfxDelayFrames || 0)),
      durationInFrames: Math.round(fps * cueDur),
      volume: s.sfxVolume ?? (cueName === "sub_boom" ? 0.55 : 0.38),
    });
  }

  // Automated Frame-Accurate SFX Scheduling (AbubakrChan/product-launch-motion)
  if (enableAutoSfx) {
    // Skip auto whoosh when an explicit sfxCue already handles this cut's audio hit
    if (i > 0 && !s.sfxCue) {
      soundEffects.push({
        src: "media/sfx/whoosh.wav",
        frame: Math.round(sceneStart * fps),
        durationInFrames: Math.round(fps * 0.35),
        volume: 0.18,
      });
    }

    // Pop on speech bubbles
    const bubbles = s.speechBubbles && s.speechBubbles.length > 0
      ? s.speechBubbles
      : s.speechBubble ? [s.speechBubble] : [];

    for (const b of bubbles) {
      const bOffset = b.startFrame !== undefined ? b.startFrame : Math.round((b.start || 0) * fps);
      soundEffects.push({
        src: "media/sfx/pop.wav",
        frame: Math.round(sceneStart * fps) + bOffset,
        durationInFrames: Math.round(fps * 0.2),
        volume: 0.25,
      });
    }

    // Ding on info card, paper cutout, pin note, torn paper quote, sticky hook, or marker highlight
    if (s.tornPaperCard || s.pinNote || s.hookCard || s.markerHighlight || s.tornPaperQuote || s.stickyHook) {
      soundEffects.push({
        src: "media/sfx/ding.wav",
        frame: Math.round(sceneStart * fps) + Math.round(fps * 0.25),
        durationInFrames: Math.round(fps * 0.7),
        volume: 0.22,
      });
    }

    // Click on interactive cursor click
    if (s.interactiveCursor || s.interactiveAction?.type === "cursor_click") {
      const cFrame = (s.interactiveCursor?.clickFrame || s.interactiveAction?.clickFrame) ?? Math.round(fps * 0.7);
      soundEffects.push({
        src: "media/sfx/click.wav",
        frame: Math.round(sceneStart * fps) + cFrame,
        durationInFrames: Math.round(fps * 0.15),
        volume: 0.32,
      });
    }

    // Cash on count_up, cash_rain, or profit metrics
    if (s.countUp || s.interactiveAction?.type === "count_up" || s.particleBurst?.type === "cash_rain" || s.interactiveAction?.burst === "cash_rain") {
      soundEffects.push({
        src: "media/sfx/cash.wav",
        frame: Math.round(sceneStart * fps) + Math.round(fps * 0.2),
        durationInFrames: Math.round(fps * 0.4),
        volume: 0.28,
      });
    }
  }

  // Add matching audio track if audioSrc is provided
  if (s.audioSrc) {
    items.push({
      type: "audio",
      src: s.audioSrc,
      start: sceneStart,
      duration: sceneDuration,
      volume: s.volume !== undefined ? s.volume : 1,
    });
  }

  currentCursorTime = sceneStart + sceneDuration;
}

// Add global continuous voiceover track if rawData.audioSrc is provided
if (rawData.audioSrc) {
  items.push({
    type: "audio",
    src: rawData.audioSrc,
    start: 0,
    duration: currentCursorTime,
    volume: rawData.audioVolume !== undefined ? rawData.audioVolume : 1,
  });
}

const totalDuration = currentCursorTime;
const totalDurationInFrames = Math.round(totalDuration * fps);

const finalTimeline = {
  width,
  height,
  fps,
  durationInFrames: totalDurationInFrames,
  title,
  progressBar: rawData.progressBar !== undefined ? rawData.progressBar : true,
  autoSfx: enableAutoSfx,
  items,
  soundEffects: soundEffects.concat(rawData.soundEffects || []),
  bgm: rawData.bgm,
  voiceIntervals,
  cinematicOverlay: rawData.cinematicOverlay !== false,
  cyberHud: rawData.cyberHud,
  bpm: rawData.bpm,
  isTransparent: rawData.isTransparent,
  defaultTransition: rawData.defaultTransition,
  audioVisualizer: rawData.audioVisualizer,
};

fs.writeFileSync(outputPath, JSON.stringify(finalTimeline, null, 2), "utf8");

console.log(`\n========================================`);
console.log(`✓ Universal Timeline successfully generated!`);
console.log(`📁 Source Input : ${inputPath}`);
console.log(`🎬 Output File  : ${outputPath}`);
console.log(`⏱️ Duration     : ${totalDuration.toFixed(2)}s (${totalDurationInFrames} frames @ ${fps}fps)`);
console.log(`🎭 Total Scenes : ${scenes.length}`);
console.log(`========================================\n`);
