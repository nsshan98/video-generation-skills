# Interactive Extensions & Performance Guide (v5.3)

This guide documents the fast, modular interactive extensions integrated into `template/` and how to optionally enable heavier add-ons only when needed.

---

## 1. Zero-Overhead Performance Architecture

Every new module follows a **strict pay-for-what-you-use** design:
- **Conditional Mounting**: `InteractiveEffectsLayer` mounts components only when their JSON key is present on a scene.
- **Lazy Code Splitting**: `LottieOverlay` (`@remotion/lottie` + `lottie-web`) is wrapped in `React.lazy()`, so timelines without `lottie` never parse or load the Lottie runtime.
- **Standard Sequence Fast-Path**: `Video.tsx` uses plain `<Sequence>` blocks unless `transition` / `defaultTransition` is explicitly specified, avoiding `<TransitionSeries>` overhead on standard cuts.
- **Pure-CSS 2.5D/3D Camera**: `ShotcraftCamera` uses GPU-accelerated CSS 3D transforms instead of WebGL/Three.js, keeping headless Chromium renders fast.

---

## 2. Newly Integrated Interactive Modules

### A. Scene Transitions (`@remotion/transitions`)
Add `defaultTransition` at the timeline root or `transition` on individual scenes (from scene 2 onward):
```json
{
  "defaultTransition": {
    "type": "slide",
    "direction": "from-right",
    "durationFrames": 12,
    "timing": "linear"
  }
}
```
- **Fast CSS/SVG Types**: `"fade"`, `"slide"`, `"wipe"`, `"flip"`, `"clockWipe"`, `"pushCut"`, `"blurSlide"`, `"none"`.
- **Shader Types** (slightly heavier): `"crossZoom"`, `"dreamyZoom"`, `"filmBurn"`.
- `scripts/build-story-timeline.mjs` automatically subtracts transition overlap from `sceneStart` so voiceover audio and `voiceIntervals` remain locked to each scene.

### B. 2.5D / 3D Shotcraft Camera Rig (`shotcraftCamera`)
```json
"shotcraftCamera": {
  "preset": "2.5d_tilt",
  "intensity": 1.0,
  "perspective": 1200
}
```
- Presets: `"2.5d_tilt"`, `"3d_orbit"`, `"dolly_zoom"`, `"hero_reveal"`, `"card_flip"`, `"float_perspective"`, `"none"`.

### C. True Audio-Reactive Visualizer (`audioVisualizer` via `@remotion/media-utils`)
Can be placed on the timeline root or on an individual scene:
```json
"audioVisualizer": {
  "audioSrc": "media/voiceover.mp3",
  "style": "bars",
  "color": "#22C55E",
  "accentColor": "#38BDF8",
  "barCount": 32,
  "position": "bottom",
  "bottom": 280
}
```
- Styles: `"bars"`, `"wave"`, `"pulse_ring"`, `"orb"`.

### D. Lazy-Loaded Lottie Vector Animations (`lottie` via `@remotion/lottie`)
```json
"lottie": {
  "src": "media/lottie/success.json",
  "loop": true,
  "playbackRate": 1,
  "width": 320,
  "height": 320,
  "position": { "top": 260 }
}
```
Also supports inline `"animationData": { ... }` without network fetch.

### E. Interactive Poll / Quiz Card (`pollCard`)
```json
"pollCard": {
  "badge": "লাইভ পোল",
  "question": "কোন ফিচারটি সবচেয়ে বেশি সময় বাঁচায়?",
  "selectFrame": 24,
  "options": [
    { "label": "অটো ফ্রড চেক", "percent": 68, "votes": "1.4K", "isWinner": true },
    { "label": "ম্যানুয়াল কল", "percent": 32, "votes": "650" }
  ]
}
```

### F. SaaS / Product Bento Grid (`bentoShowcase`)
```json
"bentoShowcase": {
  "badge": "লাইভ ড্যাশবোর্ড",
  "title": "মাসিক পারফরম্যান্স",
  "cards": [
    { "title": "মোট অর্ডার", "value": "12,480", "delta": "+38%", "chartPoints": [18, 25, 22, 34, 48, 62], "span": 2 },
    { "title": "রিটার্ন রেট", "value": "2.1%", "delta": "-64%", "accentColor": "#38BDF8" },
    { "title": "অটো ভেরিফায়েড", "value": "98.6%", "badge": "Live" }
  ]
}
```

### G. Animated Code / Diff Block (`codeShowcase`)
```json
"codeShowcase": {
  "title": "api/verify.ts",
  "language": "ts",
  "typewriter": true,
  "highlightLines": [2],
  "addedLines": [3],
  "code": [
    "const risk = await checkFraud(order);",
    "if (risk.score < 0.2) {",
    "  return confirmOrder(order.id);",
    "}"
  ]
}
```

### H. Vector Route & Map Pin Card (`mapPin` via `@remotion/shapes`)
```json
"mapPin": {
  "title": "এক্সপ্রেস ডেলিভারি রুট",
  "fromLabel": "ঢাকা হাব",
  "toLabel": "চট্টগ্রাম",
  "distanceLabel": "248 km",
  "etaLabel": "6 hrs",
  "routeStyle": "curved"
}
```

---

## 3. Optional Heavy Add-Ons (Install Only When Needed)

To keep default installs and renders fast, heavy native/WebGL/Python packages are **not** bundled by default:
- **3D WebGL (`@remotion/three`)**: Install `three @react-three/fiber @remotion/three` only for true 3D `.glb` model showcases (CPU software WebGL in headless Chrome slows renders).
- **Rive State Machines (`@remotion/rive`)**: Install `@remotion/rive @rive-app/canvas` only when `.riv` assets are provided.
- **Local Whisper Sync (`@remotion/install-whisper-cpp`)**: Use when transcribing raw user recordings offline without a cloud API.
- **External Community Registries / Skills**:
  - `npx skills add remotion-dev/skills` (Official Remotion rules)
  - `npx skills add Remocn/remocn` (430+ MIT UI components & read-only MCP at `https://remocn.dev/mcp`)

---

## 4. Character Diversity & Multi-Engine Avatar Suite (v5.4)

To ensure characters never look identical across different videos:

1. **Procedural Morphology & Style Diversity (`DynamicCharacter`)**:
   - **14 Hairstyles**: `crop`, `sidepart`, `curls`, `receding`, `elder`, `long`, `hijab`, `bald`, plus `pompadour`, `fade_undercut`, `spiky`, `bun`, `bob`, `afro_curls`.
   - **Head Shapes (`headShape`)**: `"oval" | "square_jaw" | "round" | "slim"`.
   - **Body Builds (`bodyBuild`)**: `"slim" | "regular" | "broad" | "stocky"`.
   - **Eye & Nose Styles**: `eyeStyle` (`"cartoon_round" | "almond_sharp" | "focused" | "cheerful"`), `noseStyle` (`"curved" | "sharp" | "broad" | "button"`).
   - **Headwear & Accessories**: `headwear` (`"none" | "tupi" | "baseball_cap" | "delivery_helmet" | "headset" | "beanie"`), `accessory` (`"none" | "id_badge" | "apron" | "backpack_straps" | "wristwatch" | "stethoscope"`), `ageLines: true`.
   - **Per-Video / Per-Scene Overrides**: Pass `characterOverrides`, `secondaryOverrides`, or `tertiaryOverrides` in JSON.
   - **Auto Title Seed**: When `character` and `defaultCharacter` are omitted, `build-story-timeline.mjs` hashes the video `title` into a deterministic character seed so every new project gets a fresh protagonist.

2. **Lazy-Loaded Open-Source DiceBear SVG Avatars**:
   - Use `"character": "dicebear:micah:sadia"` (collections: `micah`, `notionists`, `avataaars`, `open-peeps`), or set `avatarEngine: "dicebear"` inside `characterOverrides`.
   - Wrapped in `React.lazy()` + `useMemo`, adding **0ms overhead** to procedural videos.

3. **Custom Transparent Sprite / Image Character**:
   - Use `"character": "image:media/custom-hero.png"` or `characterOverrides: { avatarEngine: "image", imageSrc: "media/hero.png" }` with breathing and speaking pulse.

---

## 5. Whiteboard, Diagram, Audiogram, Procedural SFX & FFmpeg Prep (v5.5)

1. **Whiteboard Sketch (`whiteboard` via `roughjs` + `@remotion/paths`)**:
   - Excalidraw-inspired sketchy cards (`theme: "paper" | "chalkboard" | "dark_blueprint"`), hand-drawn underline, progressive stroke animation, and connecting arrows.
2. **Declarative Architecture / Flow Diagram (`diagram`)**:
   - Zero-bloat SVG nodes + `evolvePath` animated arrows + traveling data packet dots (`direction: "horizontal" | "vertical"`).
3. **Podcast / Quote Audiogram (`audiogram`)**:
   - Speaker avatar (`dicebear:...` or procedural preset), episode badge, quote card, and live `@remotion/media-utils` bars.
4. **Organic Handheld Camera (`cameraMotion: "organic_handheld"`)**:
   - Powered by `@remotion/noise` (`noise2D`) for natural handheld micro-drift instead of robotic sine waves.
5. **Procedural SFX Synthesizer (`scripts/sfx-synth.mjs`)**:
   - Pure-Node WAV synthesis (`--all` or `--preset=notification|success_chime|error_buzz|swoosh_fast|laser_zap|ui_pop|coin_pickup|type_key`).
6. **FFmpeg Smart Video Prep (`scripts/smart-video-prep.mjs`) & Live App Recorder (`scripts/record-app-demo.mjs`)**:
   - Trim dead-air silence (`--trim-silence`), reframe 16:9 to 9:16 vertical (`--vertical`), and normalize to `-16 LUFS` using Remotion's bundled `ffmpeg` (zero extra installs).
   - Optionally capture live website/app walkthroughs via system Playwright (`scripts/record-app-demo.mjs --url=...`).
