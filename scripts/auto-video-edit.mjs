#!/usr/bin/env node
/**
 * Zero-API Cinematic NLE Auto-Cutter & Storyboard Generator.
 * Takes 1+ raw video clips (.mp4/.mov/.mkv/.webm), probes metadata & silence intervals
 * via Remotion's bundled FFmpeg/FFprobe, beats-snaps highlights into a fast-paced NLE cut list
 * with color grading, speed ramping, camera motion, 2.39:1 letterbox, split/PiP B-roll,
 * and mood-matched normalized BGM (`scripts/bgm-picker.mjs`), then outputs `input.json`.
 *
 * Usage:
 *   node scripts/auto-video-edit.mjs --clips=clip1.mp4,clip2.mp4 --project=gym-reel --mood=fitness --bpm=124 --letterbox
 *   node scripts/auto-video-edit.mjs --dir=./raw-footage --project=launch-cut --aspect=auto --speed-ramp --split
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync, execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const TEMPLATE_DIR = path.join(ROOT_DIR, "template");
const bundledBinDir = path.join(TEMPLATE_DIR, "node_modules/@remotion/compositor-linux-x64-gnu");
const FFMPEG = fs.existsSync(path.join(bundledBinDir, "ffmpeg"))
  ? path.join(bundledBinDir, "ffmpeg")
  : "ffmpeg";
const FFPROBE = fs.existsSync(path.join(bundledBinDir, "ffprobe"))
  ? path.join(bundledBinDir, "ffprobe")
  : "ffprobe";

function parseArgs() {
  const args = {};
  for (const arg of process.argv.slice(2)) {
    if (!arg.startsWith("--")) continue;
    const eqIdx = arg.indexOf("=");
    if (eqIdx === -1) {
      args[arg.slice(2)] = true;
    } else {
      args[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
    }
  }
  return args;
}

function probeClip(filePath) {
  const out = execFileSync(
    FFPROBE,
    [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "stream=width,height,r_frame_rate:format=duration",
      "-of", "json",
      filePath,
    ],
    { encoding: "utf8" }
  );
  const parsed = JSON.parse(out);
  const stream = parsed.streams?.[0] || {};
  const duration = Number(parsed.format?.duration || 0);
  const hasAudio = checkAudioStream(filePath);
  return {
    width: Number(stream.width || 1080),
    height: Number(stream.height || 1920),
    duration: Number.isFinite(duration) && duration > 0 ? duration : 4,
    hasAudio,
  };
}

function checkAudioStream(filePath) {
  try {
    const out = execFileSync(
      FFPROBE,
      ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_type", "-of", "csv=p=0", filePath],
      { encoding: "utf8" }
    );
    return out.trim().length > 0;
  } catch {
    return false;
  }
}

function parseSilenceStderr(stderrText, totalDuration) {
  const silences = [];
  let pendingStart = null;
  for (const line of String(stderrText).split("\n")) {
    const mStart = line.match(/silence_start:\s*([0-9.]+)/);
    if (mStart) {
      pendingStart = Number(mStart[1]);
    }
    const mEnd = line.match(/silence_end:\s*([0-9.]+)/);
    if (mEnd && pendingStart !== null) {
      silences.push({ start: pendingStart, end: Number(mEnd[1]) });
      pendingStart = null;
    }
  }
  if (pendingStart !== null) {
    silences.push({ start: pendingStart, end: totalDuration });
  }
  if (silences.length === 0) {
    return [{ start: 0, end: totalDuration }];
  }

  const active = [];
  let cursor = 0;
  for (const s of silences) {
    if (s.start - cursor >= 0.8) {
      active.push({ start: Number(cursor.toFixed(2)), end: Number(s.start.toFixed(2)) });
    }
    cursor = Math.max(cursor, s.end);
  }
  if (totalDuration - cursor >= 0.8) {
    active.push({ start: Number(cursor.toFixed(2)), end: Number(totalDuration.toFixed(2)) });
  }
  return active.length > 0 ? active : [{ start: 0, end: totalDuration }];
}

function getActiveRangesWithFFmpeg(filePath, totalDuration, hasAudio) {
  if (!hasAudio || totalDuration < 2.5) {
    return [{ start: 0, end: totalDuration }];
  }
  try {
    const cmd = `"${FFMPEG}" -i "${filePath}" -af "silencedetect=noise=-32dB:d=0.45" -f null - 2>&1`;
    const output = execSync(cmd, { encoding: "utf8" });
    return parseSilenceStderr(output, totalDuration);
  } catch {
    return [{ start: 0, end: totalDuration }];
  }
}

const MOOD_PRESETS = {
  cinematic: {
    grade: "teal_orange",
    accent: "#f59e0b",
    bpm: 100,
    letterbox: true,
    motions: ["zoom-in", "drift", "pan-right", "punch_115", "zoom-out"],
    transitions: ["pushCut", "fade", "wipe", "slide"],
  },
  fitness: {
    grade: "moody_gym",
    accent: "#ef4444",
    bpm: 128,
    letterbox: true,
    motions: ["punch_115", "handheld", "zoom-in", "pan-left", "drift"],
    transitions: ["pushCut", "slide", "wipe", "fade"],
  },
  apple_launch: {
    grade: "apple_clean",
    accent: "#38bdf8",
    bpm: 118,
    letterbox: false,
    motions: ["zoom-in", "pan-right", "drift", "zoom-out"],
    transitions: ["fade", "slide", "wipe"],
  },
  tech: {
    grade: "cyber_neon",
    accent: "#22c55e",
    bpm: 122,
    letterbox: false,
    motions: ["punch_115", "zoom-in", "pan-left", "drift"],
    transitions: ["pushCut", "slide", "wipe"],
  },
  web_demo: {
    grade: "apple_clean",
    accent: "#38bdf8",
    bpm: 116,
    letterbox: false,
    motions: ["zoom-in", "pan-right", "static", "drift"],
    transitions: ["fade", "slide", "wipe"],
  },
  funk: {
    grade: "warm_film",
    accent: "#eab308",
    bpm: 114,
    letterbox: false,
    motions: ["punch_115", "handheld", "pan-left", "pan-right"],
    transitions: ["pushCut", "flip", "slide"],
  },
  story: {
    grade: "warm_film",
    accent: "#fb923c",
    bpm: 92,
    letterbox: true,
    motions: ["drift", "zoom-in", "pan-left", "zoom-out"],
    transitions: ["fade", "wipe", "slide"],
  },
};

function snapToBeatDuration(rawSec, bpm, minDur = 1.4, maxDur = 4.2) {
  const beatSec = 60 / Math.max(60, bpm);
  // Pick closest 4, 6, or 8 beats that fits comfortably inside [minDur, maxDur]
  const candidates = [4, 6, 8, 2].map((beats) => Number((beats * beatSec).toFixed(2)));
  const fitting = candidates.filter((d) => d >= minDur && d <= Math.min(maxDur, rawSec));
  if (fitting.length > 0) {
    return fitting[Math.floor(Math.random() * fitting.length)];
  }
  return Number(Math.max(minDur, Math.min(maxDur, rawSec)).toFixed(2));
}

function collectRawClips(args) {
  const list = [];
  if (args.clips) {
    for (const item of String(args.clips).split(",")) {
      const p = path.resolve(item.trim());
      if (fs.existsSync(p)) list.push(p);
    }
  }
  if (args.dir) {
    const dir = path.resolve(args.dir);
    if (fs.existsSync(dir)) {
      const files = fs
        .readdirSync(dir)
        .filter((f) => /\.(mp4|mov|mkv|webm)$/i.test(f))
        .sort();
      for (const f of files) {
        list.push(path.join(dir, f));
      }
    }
  }
  return list;
}

async function main() {
  const args = parseArgs();
  const rawClips = collectRawClips(args);
  if (rawClips.length === 0) {
    console.error("❌ No raw clips found. Provide --clips=a.mp4,b.mp4 or --dir=./raw-clips");
    process.exit(1);
  }

  const moodKey = MOOD_PRESETS[args.mood] ? args.mood : "cinematic";
  const moodSpec = MOOD_PRESETS[moodKey];
  const project = args.project || `cinematic-${moodKey}-${Date.now().toString().slice(-5)}`;
  const projectDir = path.join(ROOT_DIR, "generated", project);
  const clipsOutDir = path.join(projectDir, "clips");
  const audioOutDir = path.join(projectDir, "audio");
  fs.mkdirSync(clipsOutDir, { recursive: true });
  fs.mkdirSync(audioOutDir, { recursive: true });

  const keepAudio = Boolean(args["keep-audio"]);
  // Probe & stage clips with fast keyframe intervals so OffthreadVideo seeks in milliseconds
  const stagedClips = rawClips.map((srcPath, idx) => {
    const destName = `clip-${String(idx + 1).padStart(2, "0")}.mp4`;
    const destAbs = path.join(clipsOutDir, destName);
    if (args["fast-copy"] && path.extname(srcPath).toLowerCase() === ".mp4") {
      fs.copyFileSync(srcPath, destAbs);
    } else {
      const ffArgs = [
        "-y",
        "-i", srcPath,
        "-vf", "scale='if(gt(iw,1280),1080,iw)':-2",
        "-c:v", "libx264",
        "-preset", "veryfast",
        "-crf", "22",
        "-g", "15",
        "-keyint_min", "15",
        "-pix_fmt", "yuv420p",
      ];
      if (keepAudio) {
        ffArgs.push("-c:a", "aac", "-b:a", "128k");
      } else {
        ffArgs.push("-an");
      }
      ffArgs.push(destAbs);
      execFileSync(FFMPEG, ffArgs, { stdio: "ignore" });
    }
    const meta = probeClip(destAbs);
    const activeRanges = args["keep-audio"]
      ? getActiveRangesWithFFmpeg(destAbs, meta.duration, meta.hasAudio)
      : [{ start: 0, end: meta.duration }];
    return {
      relSrc: `generated/${project}/clips/${destName}`,
      meta,
      activeRanges,
    };
  });

  // Determine aspect ratio (1920x1080 or 1080x1920)
  let width = 1080;
  let height = 1920;
  if (args.desktop || args.aspect === "landscape") {
    width = 1920;
    height = 1080;
  } else if (args.aspect === "auto" || !args.aspect) {
    const first = stagedClips[0].meta;
    if (first.width > first.height) {
      width = 1920;
      height = 1080;
    }
  }
  const isLandscape = width > height;

  const bpm = Number(args.bpm || moodSpec.bpm);
  const maxCut = Number(args["max-cut"] || 3.6);
  const fps = Math.max(24, Math.min(60, Number(args.fps || 30)));
  const targetDuration = Number(args["target-duration"] || 0);
  const maxScenes = Number(args["max-scenes"] || (targetDuration > 0 ? 120 : 12));
  const editStyle = args.style === "clean" ? "clean" : "trailer";
  const useLetterbox =
    args["no-letterbox"] ? false : Boolean(args.letterbox ?? moodSpec.letterbox);
  const useSpeedRamp = Boolean(args["speed-ramp"]) || editStyle === "trailer";
  const useSplit = Boolean(args.split) && stagedClips.length >= 2;
  const chosenGrade =
    args.grade && args.grade !== "auto" ? args.grade : moodSpec.grade;

  // Build role-based cut pool per clip in trailer mode so opener/split/finale get dramatic duration while beat-drops get rapid strobe slices
  const beatSec = 60 / Math.max(60, bpm);
  const perClipPool = stagedClips.map((clip, cIdx) => {
    const start0 = clip.activeRanges[0]?.start ?? 0;
    const endLimit = clip.activeRanges[clip.activeRanges.length - 1]?.end ?? clip.meta.duration;
    const avail = Math.max(0.5, endLimit - start0);
    return { cIdx, clip, start0, endLimit, avail, cursor: start0 };
  });

  function takeSlice(poolIdx, wantBeats, rate, speedRampSpec) {
    const p = perClipPool[poolIdx % perClipPool.length];
    let remaining = p.endLimit - p.cursor;
    if (remaining < 1.2) {
      p.cursor = p.start0;
      remaining = p.endLimit - p.cursor;
    }
    const avgRate = speedRampSpec ? (speedRampSpec.from + speedRampSpec.to) / 2 : rate;
    const rawDur = Math.min(maxCut, wantBeats * beatSec);
    const dur = Number(Math.max(0.58, Math.min(rawDur, (remaining - 0.1) / Math.max(0.5, avgRate))).toFixed(2));
    const startFrom = Number(p.cursor.toFixed(2));
    p.cursor = Number((p.cursor + dur * avgRate).toFixed(2));
    return {
      cIdx: p.cIdx,
      clip: p.clip,
      startFrom,
      duration: dur,
      playbackRate: rate,
      speedRamp: speedRampSpec,
    };
  }

  const orderedCuts = [];
  if (editStyle === "trailer") {
    const cycleLen = 8; // Multi-act chapter cadence every ~8 cuts
    const limitDuration = targetDuration > 0 ? targetDuration : Infinity;
    let accum = 0;

    for (let cutIndex = 0; cutIndex < maxScenes; cutIndex++) {
      if (targetDuration > 0 && accum >= limitDuration - 2.2) break;
      const clipSlot = cutIndex % perClipPool.length;
      const posInAct = cutIndex % cycleLen;

      if (cutIndex === 0) {
        orderedCuts.push(takeSlice(clipSlot, 5, 0.72, undefined));
      } else if (posInAct === 1) {
        orderedCuts.push(
          takeSlice(
            clipSlot,
            4,
            1.0,
            useSpeedRamp ? { from: 0.72, to: 1.65, segments: 4 } : undefined
          )
        );
      } else if (posInAct === 6 && useSplit) {
        orderedCuts.push(takeSlice(clipSlot, 4.5, 0.85, undefined));
      } else if (posInAct === 7) {
        orderedCuts.push(takeSlice(clipSlot, 5.5, 0.68, undefined));
      } else if (cutIndex >= 2 && posInAct >= 2 && posInAct <= 5) {
        // Strobe rapid cuts in Act 1, slightly breathing 2-beat cuts in later acts
        const beats = targetDuration >= 45 ? (cutIndex % 2 === 0 ? 1.8 : 2.4) : 1.5;
        orderedCuts.push(takeSlice(clipSlot, beats, 1.25, undefined));
      } else {
        orderedCuts.push(takeSlice(clipSlot, 4, 0.75, undefined));
      }
      accum += orderedCuts[orderedCuts.length - 1].duration;
    }

    // Add final slow-mo climax clip if loop stopped early for targetDuration
    if (targetDuration > 0) {
      const lastIdx = orderedCuts.length % perClipPool.length;
      orderedCuts.push(takeSlice(lastIdx, 5.5, 0.65, undefined));
    }
  } else {
    let accum = 0;
    for (let cutIndex = 0; cutIndex < maxScenes; cutIndex++) {
      if (targetDuration > 0 && accum >= targetDuration) break;
      const clipSlot = cutIndex % perClipPool.length;
      const ramp = useSpeedRamp && cutIndex % 3 === 1 ? { from: 0.75, to: 1.55, segments: 4 } : undefined;
      const rate = ramp ? 1.0 : cutIndex % 3 === 0 ? 0.72 : 1.25;
      const sl = takeSlice(clipSlot, 4.5, rate, ramp);
      orderedCuts.push(sl);
      accum += sl.duration;
    }
  }

  const hypePowerWords = [
    "NO EXCUSES",
    "EVERY REP",
    "UNBROKEN",
    "ALL IN",
    "LOCKED IN",
    "EARN IT",
    "ZERO FEAR",
    "STAY RELENTLESS",
  ];
  const statCycle = [
    { to: bpm, suffix: " BPM", label: "PEAK DRIVE" },
    { to: 380, suffix: " CAL", label: "BURN OUTPUT" },
    { to: 100, suffix: "%", label: "PURE DISCIPLINE" },
  ];
  const chapterGrades = [
    chosenGrade,
    chosenGrade,
    chosenGrade === "bw_noir" ? "teal_orange" : "moody_gym",
    chosenGrade === "warm_film" ? "teal_orange" : "bw_noir",
  ];
  const rawTitle = String(args.title || "PUSH PAST LIMITS");
  const titleWords = rawTitle.split(/\s+/);

  const scenes = orderedCuts.map((entry, cutIndex) => {
    const total = orderedCuts.length;
    const actIdx = Math.floor(cutIndex / 8);
    const posInAct = cutIndex % 8;
    const isOpener = cutIndex === 0;
    const isFinale = cutIndex === total - 1 && total >= 3;
    const isBuildup = editStyle === "trailer" && !isOpener && !isFinale && posInAct === 1;
    const isSplitCut = editStyle === "trailer" && useSplit && !isOpener && !isFinale && posInAct === 6;
    const isBreatherChapter = editStyle === "trailer" && !isOpener && !isFinale && cutIndex > 0 && posInAct === 0;
    const isBeatDropStrobe =
      editStyle === "trailer" && !isOpener && !isBuildup && !isSplitCut && !isFinale && !isBreatherChapter;

    const actGrade = targetDuration >= 45 ? chapterGrades[actIdx % chapterGrades.length] : chosenGrade;

    const motion = isBeatDropStrobe
      ? cutIndex % 2 === 0
        ? "punch_115"
        : "handheld"
      : moodSpec.motions[cutIndex % moodSpec.motions.length];

    const transType =
      cutIndex === 0 || isBeatDropStrobe
        ? "none"
        : moodSpec.transitions[cutIndex % moodSpec.transitions.length];

    const secondaryClip = isSplitCut
      ? stagedClips[(entry.cIdx + 1) % stagedClips.length]
      : null;

    const sceneObj = {
      type: "video",
      src: entry.clip.relSrc,
      startFrom: entry.startFrom,
      duration: entry.duration,
      colorGrade: actGrade,
      motion,
      playbackRate: entry.playbackRate,
      ...(entry.speedRamp ? { speedRamp: entry.speedRamp } : {}),
      letterbox: useLetterbox,
      vignette: true,
      filmGrain: editStyle === "trailer",
      accentColor: moodSpec.accent,
      muted: !keepAudio,
      volume: keepAudio ? 1.0 : 0,
      ...(transType !== "none" ? { transition: { type: transType, durationFrames: 8 } } : {}),
    };

    if (isOpener) {
      sceneObj.viewfinderHud = { tag: "RAW", fpsLabel: "120FPS", resolution: "4K", bpm };
      sceneObj.lightLeak = { color: moodSpec.accent, intensity: 0.45 };
      sceneObj.sfxCue = "sub_boom";
      sceneObj.posterHeadline = {
        topLabel: moodKey.toUpperCase() + " CUT",
        mainText: rawTitle,
        ghostText: titleWords[0] || "LIMITLESS",
        accentColor: moodSpec.accent,
      };
    } else if (isBreatherChapter) {
      sceneObj.lightLeak = { color: "#fb923c", intensity: 0.4 };
      sceneObj.viewfinderHud = { tag: `ACT 0${actIdx + 1}`, fpsLabel: "60FPS", resolution: "4K", bpm };
      sceneObj.sfxCue = "sub_boom";
      sceneObj.posterHeadline = {
        topLabel: `CHAPTER 0${actIdx + 1}`,
        mainText: actIdx % 2 === 1 ? "THE DARK HOURS" : "SECOND WIND",
        ghostText: actIdx % 2 === 1 ? "GRIND" : "RISE",
        accentColor: moodSpec.accent,
      };
    } else if (isBuildup) {
      sceneObj.whipZoom = "out";
      sceneObj.anamorphicFlare = { color: moodSpec.accent };
      sceneObj.sfxCue = "riser_whoosh";
    } else if (isBeatDropStrobe) {
      sceneObj.flashIn = { color: "#ffffff", frames: 4, peakOpacity: 0.72 };
      sceneObj.whipZoom = cutIndex % 2 === 0 ? "in" : "bounce";
      sceneObj.impactShake = { intensity: 15, decayFrames: 9 };
      sceneObj.glitchBurst = cutIndex % 2 === 0;
      sceneObj.sfxCue = cutIndex % 2 === 0 ? "glitch_hit" : "shutter_snap";
      if (cutIndex % 2 === 0) {
        sceneObj.kineticText = {
          text: hypePowerWords[Math.floor(cutIndex / 2) % hypePowerWords.length],
          style: "3d_flip",
          fontSize: isLandscape ? 72 : 66,
          color: "#ffffff",
          accentColor: moodSpec.accent,
          top: isLandscape ? Math.round(height * 0.42) : Math.round(height * 0.43),
        };
      }
    } else if (isSplitCut && secondaryClip) {
      const stat = statCycle[actIdx % statCycle.length];
      sceneObj.splitMode = isLandscape ? "pip_bottom_right" : "split_horizontal";
      sceneObj.secondaryVideoSrc = secondaryClip.relSrc;
      sceneObj.secondaryLabel = "FOCUS CAM";
      sceneObj.lightLeak = { color: "#38bdf8", intensity: 0.35 };
      sceneObj.flashIn = { color: "#ffffff", frames: 4, peakOpacity: 0.65 };
      sceneObj.sfxCue = "sub_boom";
      sceneObj.countUp = {
        from: 0,
        to: stat.to,
        suffix: stat.suffix,
        label: stat.label,
        position: { x: Math.round(width / 2), y: Math.round(height / 2) },
      };
    } else if (isFinale) {
      sceneObj.playbackRate = 0.65;
      sceneObj.anamorphicFlare = { color: moodSpec.accent };
      sceneObj.viewfinderHud = { tag: "MASTER", fpsLabel: "60FPS", resolution: "4K", bpm };
      sceneObj.sfxCue = "sub_boom";
      sceneObj.posterHeadline = {
        topLabel: "DAY 01 TO PRO",
        mainText: "OWN EVERY REP",
        ghostText: "UNBROKEN",
        accentColor: moodSpec.accent,
      };
    }

    return sceneObj;
  });

  // Optional Auto-Caption Bridge (whisper.cpp word-level captions via transcribe-captions.mjs)
  if ((args.captions || args["auto-caption"]) && keepAudio) {
    const captionCache = new Map();
    for (const s of scenes) {
      if (!s.src) continue;
      if (!captionCache.has(s.src)) {
        const capOut = path.join(projectDir, `captions-${captionCache.size + 1}.json`);
        try {
          execFileSync(
            "node",
            [
              path.join(__dirname, "transcribe-captions.mjs"),
              `--input=${s.src}`,
              `--out=${capOut}`,
              `--model=${args["whisper-model"] || "small"}`,
              `--lang=${args.lang || "auto"}`,
            ],
            { stdio: "inherit" }
          );
          if (fs.existsSync(capOut)) {
            const parsed = JSON.parse(fs.readFileSync(capOut, "utf8"));
            captionCache.set(s.src, parsed.wordTimings || []);
          } else {
            captionCache.set(s.src, []);
          }
        } catch (err) {
          console.warn(`⚠️ Auto-caption skipped for ${s.src}:`, err.message);
          captionCache.set(s.src, []);
        }
      }
      const allWords = captionCache.get(s.src) || [];
      const sliceStartMs = (s.startFrom || 0) * 1000;
      const sliceEndMs = sliceStartMs + s.duration * 1000;
      const sceneWords = allWords
        .filter((w) => w.endMs > sliceStartMs && w.startMs < sliceEndMs)
        .map((w) => ({
          word: w.word,
          start: parseFloat(Math.max(0, (w.startMs - sliceStartMs) / 1000).toFixed(2)),
          end: parseFloat(Math.min(s.duration, (w.endMs - sliceStartMs) / 1000).toFixed(2)),
        }));
      if (sceneWords.length > 0) {
        s.words = sceneWords;
        s.subtitle = sceneWords.map((w) => w.word).join(" ");
      }
    }
  }

  const totalDuration = scenes.reduce((sum, s) => sum + s.duration, 0);
  let bgmRelPath = null;

  if (!args["no-bgm"]) {
    const bgmOutAbs = path.join(audioOutDir, "bgm.mp3");
    const pickerPrompt = args.title ? `${moodKey} ${args.title}` : `${moodKey} highlight montage`;
    try {
      execFileSync(
        "node",
        [
          path.join(__dirname, "bgm-picker.mjs"),
          `--mood=${moodKey}`,
          `--prompt=${pickerPrompt}`,
          `--duration=${Math.ceil(totalDuration + 2)}`,
          `--out=${bgmOutAbs}`,
        ],
        { stdio: "inherit" }
      );
      if (fs.existsSync(bgmOutAbs)) {
        bgmRelPath = `generated/${project}/audio/bgm.mp3`;
      }
    } catch (err) {
      console.warn("⚠️ BGM picker skipped due to warning:", err.message);
    }
  }

  const inputPayload = {
    title: args.title || `Cinematic Edit — ${project}`,
    width,
    height,
    fps,
    bpm,
    autoSfx: true,
    progressBar: true,
    cinematicOverlay: !useLetterbox,
    ...(bgmRelPath
      ? {
        bgm: {
          src: bgmRelPath,
          volume: keepAudio ? 0.28 : 0.45,
          duckedVolume: 0.1,
          autoDucking: keepAudio,
        },
        ...(args.visualizer
          ? {
            audioVisualizer: {
              audioSrc: bgmRelPath,
              style: "bars",
              color: moodSpec.accent,
              barCount: 32,
              position: "bottom",
              bottom: isLandscape ? 28 : 48,
            },
          }
          : {}),
      }
      : {}),
    scenes,
  };

  const inputOutPath = path.join(projectDir, "input.json");
  fs.writeFileSync(inputOutPath, JSON.stringify(inputPayload, null, 2), "utf8");

  console.log(`\n========================================`);
  console.log(`🎬 Auto Video Edit NLE Plan Ready!`);
  console.log(`📁 Input JSON : ${inputOutPath}`);
  console.log(`📐 Resolution : ${width}x${height} @ ${bpm} BPM`);
  console.log(`🎞️ Cuts Built : ${scenes.length} clips (${totalDuration.toFixed(2)}s total)`);
  console.log(`🎨 Grade/FX   : ${chosenGrade} | letterbox=${useLetterbox} | speedRamp=${useSpeedRamp} | split=${useSplit}`);
  console.log(`▶ Next Step   : node scripts/build-story-timeline.mjs --input=${path.relative(ROOT_DIR, inputOutPath)}`);
  console.log(`========================================\n`);
}

main();
