# Changelog

## Task 0 - Import drop-in files & baseline
- Archived round-1 `references/gotchas.md` to `references/archive/gotchas.md.round1`.
- Imported `gotchas.md`, `SKILL.v5.2.md`, `MASTER-GUIDELINES.md`, `remotion-video-director.md`, and `bikroyplus-app-demo-script.md` from `/home/sakib/Downloads/repo-drop-in-files`.
- Verified `npm install` and `npx tsc --noEmit` pass cleanly.

## Task 1 - Restore mode docs & catalog.md
- Restored full enumerations and Quick Start JSONs in `references/modes/{story,promo,tech,cinematic,3d}.md`.
- Added `scripts/gen-catalog.mjs` to auto-generate `references/catalog.md` (72 entries).
- Added `scripts/check-docs.mjs` to verify all `knownTypes.json` entries and doc file paths.

## Task 2 - Script-faithful beat splitting & varied scene selection
- Fixed `split_into_micro_beats` in `scripts/analyze-script-director.py` to split on `.`, `।`, `!`, `?`, `\n` while protecting decimals/abbreviations and never dropping words.
- Updated `select_content_aware_scene` to use script-faithful numbers (`count_up`) and sequence clauses (`progressive_flow_diagram`) with no invented labels.
- Added `scripts/test-analyzer.py` and verified both `en-tech.txt` and `bn-promo.txt` pass all assertions.

## Task 3 - Strict validation & gen-known-types
- Added `scripts/gen-known-types.mjs` (supports `--verify`).
- Updated `scripts/build-story-timeline.mjs` to resolve `knownTypes.json` relative to script dir, exit 1 if missing, and validate `prop.type` and `mgType` with "Did you mean" suggestions.

## Task 4 - Small bugs & player media serving
- Added `engines.node >= 22.12.0` to `template/package.json` and `tsconfig.demos.json`.
- Added 2nd deterministic ambient orb layer to `SceneBackground.tsx`.
- Filtered non-visual items in `motion-check.mjs` and `template/player/App.tsx`.
- Updated `template/player/vite.config.ts` to copy `template/public` media safely on `build:player`.
- Changed `UNKNOWN PROP` guard to `process.env.STRICT === "0"`.

## Task 5 - gotcha-lint and one-command check
- Added `scripts/gotcha-lint.mjs` and `npm run check` in `template/package.json`.
- `gen-known-types --verify` and `check-docs.mjs` pass; `gotcha-lint.mjs` reports 1 pre-existing `Math.random()` in `characterPresets.ts:888`.

## Task 6 - Rewrite SKILL.md
- Rewrote `SKILL.md` (43 lines, `<= 150`), added mandatory `references/gotchas.md` read, `Node >= 22.12`, `npm run check`, and maintenance rule.
- Verified with `node scripts/check-docs.mjs`.

## Round 3 - Task 1: Strengthen checks
- Added `scripts/gen-enums.mjs` (`enums.json`) and extended `scripts/gen-known-types.mjs` (`propFields.json`).
- Strengthened `build-story-timeline.mjs`, `check-docs.mjs`, and `test-analyzer.py`; captured baseline failures in `generated/round3/before.txt`.

## Round 3 - Task 2: Rebuild mode docs
- Archived `.round2` mode docs to `references/archive/modes.round2/`.
- Rebuilt `references/modes/{story,promo,tech,cinematic,3d}.md` from `enums.json`, `propFields.json`, and `SKILL.v5.2.md` (`8506 B` total).
- Verified `node scripts/check-docs.mjs` passes (64 types, all Quick-starts validated).

## Round 3 - Task 3: Fix analyzer output
- Updated `select_content_aware_scene` in `scripts/analyze-script-director.py` to emit only valid `knownTypes` (`progressive_flow_diagram`, `animated_data_chart`, `price_board`) with exact `propFields` and valid `backgroundTheme`s (`tech_dot_grid`, `corporate_office`).
- Verified `python3 scripts/test-analyzer.py` (including `build-story-timeline.mjs` validation) passes for both `en-tech.txt` and `bn-promo.txt`.

## Round 3 - Task 4 & 5: BikroyPlus redo, deterministic presets, gotchas 34-39
- Rewrote `generated/bikroyplus/input.json` with exact `propFields` (`priceBoardItems`, `flowNodes`, `chartBars`, `chartTitle`, `chartMaxVal`) and `countUp` + `interactiveCursor`.
- Replaced `Math.random()` in `characterPresets.ts:888` with deterministic `"char-default"`.
- Added gotchas 34–39 to `references/gotchas.md` and `gen-enums.mjs --verify` to `npm run check`.
- `cd template && npm run check` passed with 0 violations and 0 errors.

## Round 4 - Task 1: Fix gen-enums.mjs
- Extracted all 12 enums from `characterPresets.ts`, `SceneBackground.tsx`, `sceneTypes.ts`, and `timelineTypes.ts` (`MotionPreset`, `VideoColorGrade`, `VideoSplitMode`, `CharacterPose`, `LightingMood`, `CameraMotion`).
- `--verify` now fails on any empty enum array.

## Round 4 - Task 2 & 3: Value-comparing check-docs & auto-generated doc enums
- Replaced size gate in `scripts/check-docs.mjs` with exact value comparison against `enums.json`; captured failures in `generated/round4/before.txt`.
- Added `scripts/gen-docs-enums.mjs` (`--verify`) to auto-fill `<!-- ENUM:<key> -->` sections in `references/modes/*.md`.

## Round 4 - Task 2 & 3: Strict check-docs & auto-generated enum sections
- Removed `>= 1500 B` size gate from `scripts/check-docs.mjs`; added full enum comparison against `enums.json` and captured F2 failures in `generated/round4/before.txt`.
- Added `scripts/gen-docs-enums.mjs` (`--verify`) to auto-generate `<!-- ENUM:... -->` blocks in `references/modes/*.md`.

## Round 4 - Task 2 & 3: Strict doc enum checking & auto-generation
- Removed `>= 1500 B` size gate from `scripts/check-docs.mjs`; added enum value comparison against `enums.json`.
- Archived `.round3` mode docs and added `scripts/gen-docs-enums.mjs` (`--verify` wired into `npm run check`).
- Verified `check-docs.mjs` and `gen-docs-enums.mjs --verify` pass (`9090 B` total across `references/modes/*.md`).

## Round 4 - Task 4: Stop test-analyzer.py from overwriting timeline.json
- Updated `scripts/test-analyzer.py` to pass `--out=/tmp/test_timeline_{mode}.json` and verify `template/src/timeline.json` SHA-256 is unchanged.

## Round 4 - Complete
- Fixed `gen-enums.mjs` (all 12 enums extracted), `check-docs.mjs` (removed size gate, added enum comparison), `gen-docs-enums.mjs`, `test-analyzer.py` (no `timeline.json` overwrite), `DynamicCharacter` (`"none"`), and `generated/bikroyplus/input.json` (no character, no `price_board`).
- Copied evidence to `round4-evidence/` and wrote `REPORT.md`.

## HTML Engine - Task 0: Import seeds, Playwright & capabilities
- Tagged repo `before-html-engine`, copied 4 seed prototypes to `html-engine/seeds/`.
- Installed `playwright`, `ajv`, `pixelmatch`, `pngjs` in `html-engine/` and Chromium headless shell.
- Documented TTS/transcribe/SFX capabilities in `engine-evidence/capabilities.md`.

## HTML Engine - Task 1: Core library & lint-engine
- Created `html-engine/core/engine.js` (`clamp`, `smooth`, `seg`, `backOut`, `bnNum`, `bnMoney`, `seededRand`, `cameraAt`, `countUpAt`, `synth`, `mountEngine` with `?export=1` and `window.__engine`).
- Created `html-engine/scripts/lint-engine.mjs` (caught 4 `Math.random()` in `seeds/`, 0 violations in `core/`).

## HTML Engine - Task 2: app-demo schema, template & determinism
- Created `html-engine/schemas/app-demo.schema.json`, `html-engine/templates/app-demo.html`, `examples/engine/app-demo.bikroyplus.json`, and `html-engine/scripts/build.mjs`.
- Verified `lint-engine.mjs` (0 violations) and byte-identical Playwright screenshots at `t = 5`.

## HTML Engine - Task 3: explainer schema, template & export ask-hold
- Created `html-engine/schemas/explainer.schema.json`, `html-engine/templates/explainer.html`, and `examples/engine/explainer.bikroyplus.json`.
- Verified `ask` auto-highlight in `?export=1` (`t=9.5` -> `t=11.0` highlights option #1 in `#22C55E`).

## HTML Engine - Task 4: story schema & template
- Created `html-engine/schemas/story.schema.json`, `html-engine/templates/story.html`, and `examples/engine/story.bikroyplus.json`.
- Verified `build.mjs` and `lint-engine.mjs` (0 violations).
