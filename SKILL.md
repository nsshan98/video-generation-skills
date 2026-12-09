---
name: video-generation-skills
description: "Use when creating 9:16 shorts, 16:9 explainers, app demos, or stories in Remotion with TTS, BGM, and interactive web preview."
metadata:
  version: 6.0.0
---

# Universal Video Director (v6.0.0)

## Before You Start
- **Read `references/gotchas.md` fully.** This is mandatory before authoring any scene.

## 1. Environment Check
- Ensure **Node >= 22.12** and run `cd template && npm install`.
- Free Edge-TTS (`scripts/tts-engine.mjs`) and procedural BGM (`scripts/bgm-synth.mjs`) work without paid keys.

## 2. Mode Picker
| Mode | Use When | Reference |
| :--- | :--- | :--- |
| **Story** | Dialogue-driven stories & parables | `references/modes/story.md` |
| **Promo** | SaaS, e-commerce, product launches | `references/modes/promo.md` |
| **Tech** | Code, APIs, architecture, data | `references/modes/tech.md` |
| **Cinematic** | Raw MP4/MOV clips & color grading | `references/modes/cinematic.md` |
| **3D** | Three.js 3D objects & physics | `references/modes/3d.md` |
| **HTML Scene Engine (Mode 6)** | **Recommended** for app demos, explainers & stories (generative design) | `references/modes/html-engine.md`, `references/authoring-guide.md` |
| **Catalog** | Full `prop.type`, `mgType`, and overlay list | `references/catalog.md` |

## 3. The 4-Step Pipeline
1. **Draft & Author `input.json`:** Run `python3 scripts/analyze-script-director.py --script=... --out=...` to draft, then review and rewrite every scene yourself.
2. **Audio:** Generate TTS (`node scripts/tts-engine.mjs`) and BGM (`node scripts/bgm-synth.mjs`).
3. **Build & Verify:** Run `node scripts/build-story-timeline.mjs --input=...`, `cd template && npm run check`, and `node scripts/motion-check.mjs`. Open the contact sheet image file and look at it.
4. **Preview & Render:**
   - Interactive web player: `cd template && npm run preview:web` (or `npm run build:player`).
   - MP4 export: `cd template && npx remotion render src/index.ts Main ../out/video.mp4`.

## 4. Hard Rules
1. **Concept first:** Write the one idea of each scene in a single sentence BEFORE choosing a component. The visual must illustrate that idea, not repeat the narration.
2. **Motion minimum:** Every scene has `>= 3` distinct frame-driven moving elements (enter, emphasis, exit) and is never visually identical for more than 2 seconds.
3. **Clarity:** Max 2 lines of on-screen text, caption equals narration, one idea per scene.
4. **Author `input.json` yourself:** The analyzer script only drafts; you review and rewrite every scene.
5. **Missing component?** Add a reusable one to `template/src/components/` and register it in `template/src/knownTypes.json`. Never write one-off scenes or scripts.
6. **Verification:** `npm run check` and `node scripts/motion-check.mjs` must pass before any MP4 render.
7. **Approval:** One plan approval (scene table with the one-sentence idea per scene). Gate 2 only if the user asks for it.
8. **Maintenance:** Every bug fix adds a line to `references/gotchas.md`; nothing is deleted, only archived.


## 5. Mode 6 — HTML Scene Engine (Generative Design)
- **Style is generated randomly per video** from a continuous design space (`html-engine/design/sample.js`). **Never pick, name, or hardcode a style preset.**
- **Only inputs are content blocks** (`app-demo`, `explainer`, `story`). Optional `variation.seed` reproduces a specific build byte-for-byte; optional `variation.brand` locks only brand tokens (e.g. logo name + one brand colour) while all other dimensions remain random.
- **Pipeline:** `node html-engine/scripts/build.mjs <script.json>` -> `node html-engine/scripts/export-mp4.mjs <generated/dir>` -> `node html-engine/scripts/review-video.mjs <generated/dir/output.mp4>`.
- **Novelty & Gates:** Every build checks `generated/.history.json` against `NOVELTY_THRESHOLD` (`0.5586`) and must pass `npm run check` (`lint-engine`, `lint-renderers`, `check-task1`, `check-task3`, `gate-matrix`, `gen-docs-enums --verify`).
