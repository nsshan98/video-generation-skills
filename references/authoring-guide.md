# Authoring Guide — Generative HTML Scene Engine

## 1. Author Content in Meaning Terms Only
- Write scripts in terms of **meaning and data** (`question`, `bigNumber`, `steps`, `items`, `dialogue`, `scenes[].set`, `cta`).
- **Never** put colours, font names, pixel coordinates, or layout hints in content JSON. `sampleDesign(seed)` samples palette, typography, shape, background, easing, camera, layout, block renderers, sound, and characters automatically.
- Optional `variation` block:
  - `variation.seed`: integer seed for byte-identical reproduction.
  - `variation.brand`: `{ name, accentColor }` to lock only brand identity tokens while everything else stays random.

## 2. Writing a New Block Renderer
Drop a pure ES module into `html-engine/generated-renderers/<name>.js` with:
- A header comment describing the visual idea.
- `export const id = "<unique-id>";`
- `export const block = "<dataReveal|steps|compare|title|device|dialogue|cta>";`
- `export function render({ t, data, design }) { return "<svg .../>"; }`

### Sandbox & Gate Requirements
- Pure function of `(t, data, design)` — no `fetch`, `XMLHttpRequest`, `WebSocket`, `eval`, `new Function`, `Date.now`, unseeded `Math.random`, `document.*`, `window.*`, or `https?://` URLs.
- All rendered geometry must stay inside the `1080x1920` safe zone (`x: 4..1076`, `y: 4..1916`), respect `design.palette` contrast (`>= 4.5:1` text, `>= 3.0:1` accents), and never produce `NaN`.

## 3. Gotchas & Covering Checks
| Gotcha | Covering Check |
| :--- | :--- |
| Preset list or closed style menu creeping back in | `check-task1.mjs` (200 distinct hashes + continuous spread) & `registry.js` (folder scan) |
| Two consecutive videos looking too similar | `check-task3.mjs` & `build.mjs` `.history.json` (`NOVELTY_THRESHOLD = 0.5586`) |
| Bengali glyph fallback (`ক্ষ ত্র জ্ঞ শ্র ট্যাপ ৳১২,৫০০`) | `gate-matrix.mjs` (`BENGALI_FONTS` + canvas `measureText`) |
| Low contrast on mid-tone or accent colours | `sample.js` `repairDesign()` + `gate-matrix.mjs` (`contrastRatio >= 4.5`) |
| Text width estimated instead of measured | `gate-matrix.mjs` (Playwright DOM `getBoundingClientRect` + canvas `measureText`) |
| Agent-authored renderer using forbidden APIs (`fetch`, `eval`, DOM) | `lint-renderers.mjs` |
| Stepped motion or design sound lost in MP4 export | `engine.js` `designTime()` + `OfflineAudioContext` in `export-mp4.mjs` + `review-video.mjs` |

## 4. Motif / CreateMotion Prompt-to-Renderer Pattern
When adapting a visual motion idea from `createmotion.io` (Motif) into `html-engine/generated-renderers/`:
1. **Extract the pure motion primitive** as a function of `t` (`seg`, `backOut`, `clipPath` mask, `stroke-dasharray` reveal, trapezoid funnel, meter needle, or layered card stack).
2. **Parameterize colours, fonts, and radii** strictly from `design.palette`, `design.typography`, and `design.shape` (using `inkOn()` for text contrast on accent fills and `fitFont()` for Bengali text).
3. **Verify** with `node html-engine/scripts/lint-renderers.mjs` and `npm run check` (`gate-matrix.mjs`) before using in production.
