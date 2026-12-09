import crypto from "node:crypto";
import {
  clamp,
  hslToHex,
  luminance,
  contrastRatio,
  mixHex,
  inkOn,
  deuteranopiaDistance,
} from "./color.js";

export const BENGALI_FONTS = [
  "Anek Bangla",
  "Atma",
  "Baloo Da 2",
  "Galada",
  "Hind Siliguri",
  "Mukta",
  "Noto Serif Bengali",
  "Tiro Bangla",
];

const HARMONIES = ["analogous", "complementary", "triad", "split", "mono"];
const HARMONY_OFFSETS = {
  analogous: [0, 30, -30],
  complementary: [0, 180, 30],
  triad: [0, 120, 240],
  split: [0, 150, 210],
  mono: [0, 12, 24],
};
const MODES = ["dark", "light", "mid"];
const BG_KINDS = ["grad", "dots", "lines", "grid", "tri", "blobs"];
const EASING_TYPES = ["cubic-bezier", "spring", "stepped"];
const STEPPED_FPS = [6, 8, 12, 24];
const CAM_TYPES = ["none", "push", "sway", "drift"];
const TITLE_FORMS = ["center", "left", "box", "under", "split", "badge"];
const CAPTION_FORMS = ["pill", "tape", "outline", "band", "card", "minimal"];
const TRANSITION_TYPES = ["fade", "slide", "wipe", "zoom", "card", "cut"];
const WAVEFORMS = ["sine", "triangle", "square", "sawtooth"];
const HEADWEAR = ["none", "none", "cap", "tupi"];
const ACCESSORIES = ["none", "none", "glasses", "moustache", "both"];
const SKIN_TONES = ["#f1c29b", "#e3b08a", "#d9a07a", "#c68b63", "#a9714b"];
const HAIR_COLORS = ["#1a120b", "#2a1a10", "#3b2316", "#4b5563"];
const APP_DEVICE_FORMS = ["phone", "tablet", "pos-terminal", "browser-window", "floating-card"];
const APP_CONTENT_LAYOUTS = ["list", "grid", "cards", "split"];
const APP_SCREEN_ORDERS = ["products-first", "cart-top"];
const STORY_SETS = ["shop", "home", "street", "market-stall", "office", "bus-stop"];
const STORY_COMPOSITIONS = ["two-shot", "over-the-shoulder", "side-by-side-gap", "comic-panels"];
const STORY_DIALOGUES = ["speech-bubbles", "chat-bubbles", "caption-only", "comic-panels"];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomSeed() {
  return crypto.randomInt(1, 2147483647);
}

const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
const range = (R, a, b) => a + R() * (b - a);
const rangeInt = (R, a, b) => Math.floor(range(R, a, b + 0.9999));

function samplePalette(R, brandLock) {
  const hue = range(R, 0, 360);
  const harmony = pick(R, HARMONIES);
  const mode = pick(R, MODES);
  const offsets = HARMONY_OFFSETS[harmony];
  const bgL =
    mode === "dark"
      ? range(R, 6, 16)
      : mode === "light"
      ? range(R, 88, 96)
      : range(R, 40, 56);
  const bgSat = range(R, 10, 55);
  const bg = hslToHex(hue + range(R, -20, 20), bgSat, bgL);
  const ink = inkOn(bg);

  const accMeta = offsets.map((off, i) => {
    const sat = range(R, 60, 95);
    const l =
      mode === "dark"
        ? range(R, 56, 72)
        : mode === "light"
        ? range(R, 34, 46)
        : R() < 0.5
        ? range(R, 20, 30)
        : range(R, 70, 82);
    const h = (hue + off + i * range(R, 6, 16)) % 360;
    return { h, s: sat, l, hex: hslToHex(h, sat, l) };
  });

  if (brandLock && brandLock.accentColor) {
    accMeta[0].hex = brandLock.accentColor;
  }

  return {
    hue: Number(hue.toFixed(2)),
    harmony,
    mode,
    bgSat: Number(bgSat.toFixed(2)),
    bgL: Number(bgL.toFixed(2)),
    bg,
    ink,
    surface: mixHex(bg, ink, 0.12),
    acc: accMeta.map((m) => m.hex),
    _accMeta: accMeta,
  };
}

// Minimum deuteranopia perceptual distance between data colours
export const MIN_DEUTERANOPIA_DIST = 34;

export function repairDesign(design) {
  const repairs = [];
  const P = design.palette;

  // 1. Bengali font coverage
  if (!BENGALI_FONTS.includes(design.typography.displayFont)) {
    design.typography.displayFont = "Hind Siliguri";
    repairs.push("display-font-bengali-repaired");
  }
  if (!BENGALI_FONTS.includes(design.typography.bodyFont)) {
    design.typography.bodyFont = "Hind Siliguri";
    repairs.push("body-font-bengali-repaired");
  }

  // 2. Text / background contrast >= 4.5:1
  if (contrastRatio(P.ink, P.bg) < 4.5) {
    P.ink = inkOn(P.bg);
    if (contrastRatio(P.ink, P.bg) < 4.5) {
      let l = P.bgL ?? 48;
      const dir = P.ink === "#ffffff" ? -3 : 3;
      let tries = 0;
      while (contrastRatio(P.ink, P.bg) < 4.5 && tries++ < 25) {
        l = clamp(l + dir, 4, 96);
        P.bg = hslToHex(P.hue ?? 200, P.bgSat ?? 25, l);
      }
      P.bgL = Number(l.toFixed(2));
      P.surface = mixHex(P.bg, P.ink, 0.12);
    }
    repairs.push("ink-contrast-repaired");
  }

  // 3. Accent / background contrast >= 3.0:1
  const meta = P._accMeta || P.acc.map((hex) => ({ h: 0, s: 70, l: 50, hex }));
  for (let i = 0; i < 3; i++) {
    let hex = P.acc[i];
    if (contrastRatio(hex, P.bg) < 3.0) {
      let l = meta[i] ? meta[i].l : 50;
      const h = meta[i] ? meta[i].h : 180;
      const s = meta[i] ? meta[i].s : 75;
      const dir = luminance(P.bg) < 0.4 ? 4 : -4;
      let tries = 0;
      while (contrastRatio(hex, P.bg) < 3.0 && tries++ < 25) {
        l = clamp(l + dir, 4, 96);
        hex = hslToHex(h, s, l);
      }
      if (contrastRatio(hex, P.bg) < 3.0) {
        hex = luminance(P.bg) < 0.4 ? "#fbbf24" : "#0f766e";
      }
      P.acc[i] = hex;
      if (meta[i]) meta[i].l = l;
      repairs.push(`accent-${i}-contrast-repaired`);
    }
  }

  // 4. Colour-blind safety across the 3 data colours (deuteranopia simulation)
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) {
      if (deuteranopiaDistance(P.acc[i], P.acc[j]) < MIN_DEUTERANOPIA_DIST) {
        let l = meta[j] ? meta[j].l : 50;
        const h = meta[j] ? meta[j].h : (j * 120) % 360;
        const s = meta[j] ? meta[j].s : 75;
        let fixed = P.acc[j];
        let bestDist = deuteranopiaDistance(P.acc[i], fixed);
        for (const candL of [18, 28, 40, 55, 70, 84]) {
          for (const candH of [h, (h + 60) % 360, (h + 180) % 360]) {
            const c = hslToHex(candH, s, candL);
            if (contrastRatio(c, P.bg) >= 3.0) {
              const d = deuteranopiaDistance(P.acc[i], c);
              if (d > bestDist) {
                bestDist = d;
                fixed = c;
                l = candL;
              }
            }
          }
        }
        P.acc[j] = fixed;
        if (meta[j]) meta[j].l = l;
        repairs.push(`colorblind-pair-${i}-${j}-separated`);
      }
    }
  }

  // 5. Minimum font sizes
  if (design.composition.title.size < 40) {
    design.composition.title.size = 40;
    repairs.push("min-title-font-enforced");
  }
  if (design.composition.caption.size < 36) {
    design.composition.caption.size = 36;
    repairs.push("min-caption-font-enforced");
  }
  if (design.composition.number.size < 64) {
    design.composition.number.size = 64;
    repairs.push("min-number-font-enforced");
  }

  // 6. Safe zones (4px stage margin & non-overlapping caption/title/number/chart)
  const cap = design.composition.caption;
  const ttl = design.composition.title;
  if (cap.position === "top" && cap.y < ttl.y + 110) {
    cap.y = ttl.y + 120;
    repairs.push("safe-zone-top-caption-shifted");
  }
  if (cap.position === "bottom" && (cap.y < 1560 || cap.y > 1780)) {
    cap.y = clamp(cap.y, 1560, 1780);
    repairs.push("safe-zone-bottom-caption-clamped");
  }
  if (design.composition.number.position === "top" && design.composition.number.y < 360) {
    design.composition.number.y = 360;
    repairs.push("safe-zone-number-clamped");
  }

  delete P._accMeta;
  return repairs;
}

export function sampleDesign(rawSeed, options = {}) {
  const seed = rawSeed != null ? Number(rawSeed) >>> 0 : randomSeed();
  const R = mulberry32(seed);
  const brandLock = options.brand || null;

  const palette = samplePalette(R, brandLock);
  const displayFont = pick(R, BENGALI_FONTS);
  const bodyFont = R() < 0.45 ? displayFont : pick(R, BENGALI_FONTS);
  const easingType = pick(R, EASING_TYPES);
  const captionPos = R() < 0.25 ? "top" : "bottom";
  const numPos = R() < 0.5 ? "top" : "low";

  const design = {
    seed,
    palette,
    typography: {
      displayFont,
      bodyFont,
      displayWeight: R() < 0.5 ? 700 : 800,
      bodyWeight: R() < 0.5 ? 500 : 700,
      scaleFactor: Number(range(R, 0.9, 1.15).toFixed(3)),
      letterSpacing: Number(range(R, -0.02, 0.03).toFixed(3)),
    },
    shape: {
      radius: rangeInt(R, 4, 44),
      strokeWidth: pick(R, [0, 0, 2, 4, 6]),
      shadowOffset: R() < 0.45 ? rangeInt(R, 4, 12) : 0,
      wobble: pick(R, [0, 0, 1.5, 3.5]),
    },
    background: {
      kind: pick(R, BG_KINDS),
      angle: rangeInt(R, 0, 360),
      scale: rangeInt(R, 40, 110),
      opacity: Number(range(R, 0.06, 0.18).toFixed(3)),
      speed: Number(range(R, 12, 48).toFixed(2)),
      count: rangeInt(R, 5, 12),
    },
    motion: {
      easing: {
        type: easingType,
        bezier: [
          Number(range(R, 0.1, 0.65).toFixed(3)),
          Number(range(R, -0.15, 1.15).toFixed(3)),
          Number(range(R, 0.2, 0.8).toFixed(3)),
          Number(range(R, 0.8, 1.25).toFixed(3)),
        ],
        overshoot: Number(range(R, 0.6, 2.8).toFixed(3)),
        fps: pick(R, STEPPED_FPS),
      },
      speed: Number(range(R, 0.85, 1.2).toFixed(3)),
      stagger: Number(range(R, 0.15, 0.45).toFixed(3)),
      camera: {
        type: pick(R, CAM_TYPES),
        amplitude: Number(range(R, 0.25, 1.0).toFixed(3)),
        direction: R() < 0.5 ? -1 : 1,
      },
    },
    composition: {
      title: {
        form: pick(R, TITLE_FORMS),
        y: rangeInt(R, 88, 130),
        size: rangeInt(R, 50, 74),
        align: R() < 0.3 ? "left" : "center",
      },
      number: {
        position: numPos,
        y: numPos === "top" ? rangeInt(R, 380, 440) : rangeInt(R, 1320, 1400),
        size: rangeInt(R, 96, 168),
      },
      chart: {
        cy: numPos === "top" ? 1020 : 820,
        width: rangeInt(R, 760, 920),
        height: rangeInt(R, 360, 460),
      },
      caption: {
        form: pick(R, CAPTION_FORMS),
        position: captionPos,
        y: captionPos === "top" ? rangeInt(R, 220, 270) : rangeInt(R, 1620, 1730),
        size: rangeInt(R, 40, 52),
      },
    },
    blocks: {
      dataReveal: { family: null, cols: pick(R, [5, 10, 10, 20]), order: rangeInt(R, 0, 2), round: R() < 0.5, semi: R() < 0.35, thickness: rangeInt(R, 28, 56), startAngle: rangeInt(R, 0, 360), face: R() < 0.55 },
      steps: { family: null, gap: rangeInt(R, 18, 36), cardStyle: R() < 0.5 ? "filled" : "outlined" },
      compare: { family: null, splitRatio: Number(range(R, 0.42, 0.58).toFixed(2)) },
      title: { family: null, underlineWidth: Number(range(R, 0.5, 1.0).toFixed(2)) },
      device: {
        family: null,
        form: pick(R, APP_DEVICE_FORMS),
        contentLayout: pick(R, APP_CONTENT_LAYOUTS),
        screenOrder: pick(R, APP_SCREEN_ORDERS),
        cursorEntry: pick(R, ["right", "left", "bottom"]),
        bezelWidth: rangeInt(R, 8, 16),
        tilt: Number(range(R, -2.5, 2.5).toFixed(2)),
      },
      dialogue: { family: null, style: pick(R, STORY_DIALOGUES), tailSize: rangeInt(R, 26, 40) },
      storyStage: {
        family: null,
        set: pick(R, STORY_SETS),
        composition: pick(R, STORY_COMPOSITIONS),
        camera: pick(R, ["none", "slow-push", "sway"]),
      },
      cta: { family: null, pillRadius: rangeInt(R, 20, 60) },
    },
    transition: {
      type: pick(R, TRANSITION_TYPES),
      duration: Number(range(R, 0.25, 0.6).toFixed(2)),
      direction: R() < 0.5 ? -1 : 1,
    },
    sound: {
      waveform: pick(R, WAVEFORMS),
      basePitch: rangeInt(R, 280, 880),
      decay: Number(range(R, 0.04, 0.48).toFixed(3)),
      filterSweep: [rangeInt(R, 240, 600), rangeInt(R, 1800, 4800)],
      clickFreq: rangeInt(R, 800, 1500),
      tickFreq: rangeInt(R, 1100, 2100),
      chimeRatio: Number(range(R, 1.25, 1.5).toFixed(3)),
    },
    character: {
      artStyle: pick(R, ["flat", "outlined", "comic"]),
      faceWidth: rangeInt(R, 74, 98),
      faceHeight: rangeInt(R, 86, 112),
      headShape: pick(R, ["oval", "square", "round", "pear"]),
      bodyBuild: pick(R, ["slim", "regular", "broad"]),
      outfitStyle: pick(R, ["collar-shirt", "tshirt", "kurta", "vest"]),
      eyeSize: rangeInt(R, 15, 22),
      eyeSpacing: rangeInt(R, 28, 40),
      browThickness: rangeInt(R, 6, 12),
      browAngleRange: rangeInt(R, 8, 18),
      noseLength: rangeInt(R, 24, 38),
      mouthWidth: rangeInt(R, 24, 40),
      skinTone: pick(R, SKIN_TONES),
      hairForm: rangeInt(R, 0, 5),
      hairColor: pick(R, HAIR_COLORS),
      headwear: pick(R, HEADWEAR),
      clothesColors: [palette.acc[0], palette.acc[1]],
      accessory: pick(R, ["none", "none", "glasses", "round-glasses", "moustache", "beard", "both"]),
      bodyScale: Number(range(R, 0.90, 1.08).toFixed(3)),
    },
  };

  const repairs = repairDesign(design);
  return { seed, design, repairs };
}
