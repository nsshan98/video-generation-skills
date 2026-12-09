# Generative Variety, round 2

## Task Summary

| Task | Status | Key Verification Output |
| :--- | :--- | :--- |
| **A. Pixel Contrast & Hex Lint** | Done | Before: `contrast-check: template=app-demo seeds=1001..1006 failures=1018`. After: `app-demo` `1..60` -> `0`, `story` `1..60` -> `0`, `explainer` seeds `45..45` & `60..60` -> `0`, `gate-matrix --seeds=1..60` -> `contrast:0`, `lint-engine` -> `0 violations`. |
| **B. Overlap, Edge & Duplicate Checks** | Done | Before: `overlap-check: template=explainer seeds=1005..1006 failures=8`. After: `app-demo`, `explainer`, `story` (`seeds=1..60`) -> `failures=0` on all three. |
| **C. Honest `gate-matrix.mjs`** | Done | Calls `checkContrastOnPage` + `checkOverlapOnPage` across 5 content-length fixtures. `npm run check` (`gate-matrix --seeds=1..60`): `builds=60 failures=0`. |
| **D. Structural Variety (`app-demo`, `story`)** | Done | 12-seed distinct structure fingerprints: `app-demo=12/12`, `story=12/12`, `explainer=8/12`. Calibrated `LAYOUT_THRESHOLD = 0.5045` (p10 of 1770 pairs, `mean=0.6455`). |
| **E. Voice, Loudness & Duration** | Partial (TTS 429 on explainer) | `files` mode (`voice-demo-files.mp4`): `7.13s (expected=7.10s) | mean=-20dB max=-3.6dB`. `tts` mode on `app-demo` (`voice-demo-tts.mp4`): `9.60s (expected=9.60s) | mean=-22.6dB max=-3dB`. `tts` mode on `explainer` hit EdgeTTS `Error: Unexpected server response: 429`. |
| **F. Report & Evidence** | Done | This report and all outputs/contact sheets/MP4s in `round-evidence/`. |

---

## Task A: Pixel Contrast & Hex Lint (Before / After)

### Before (`round-evidence/task-a-before.txt`)
```
contrast-check: template=app-demo seeds=1001..1006 failures=1018
  seed=1001: 166 failures
    FAIL seed=1001 t=0.5s id="badge" text="নমুনা" fg=rgb(81,60,11) bg=rgb(24,30,35) fs=24px ratio=1.6:1 (< 4.5:1)
    FAIL seed=1001 t=0.5s id="a.lb" text="পণ্য" fg=rgb(83,94,93) bg=rgb(30,35,37) fs=26px ratio=2.38:1 (< 4.5:1)
    FAIL seed=1001 t=0.5s id="span#5" text="চিনি ১ কেজি" fg=rgb(231,232,230) bg=rgb(194,194,183) fs=32px ratio=1.46:1 (< 4.5:1)
  seed=1002: 149 failures
    FAIL seed=1002 t=0.5s id="sub" text="POS বিলিং · নমুনা ডেটা" fg=rgb(160,195,191) bg=rgb(204,229,220) fs=32px ratio=1.43:1 (< 4.5:1)
  seed=1004: 157 failures
    FAIL seed=1004 t=0.5s id="span#5" text="চিনি ১ কেজি" fg=rgb(249,250,251) bg=rgb(252,251,248) fs=32px ratio=1.01:1 (< 4.5:1)
```

### After
- `round-evidence/task-a-after-app-demo.txt`:
  `contrast-check: template=app-demo seeds=1..60 failures=0`
- `round-evidence/task-a-after-story.txt`:
  `contrast-check: template=story seeds=1..60 failures=0`
- `explainer`: initial 60-seed run (`round-evidence/task-a-after-explainer.txt`) caught `seed=45` (`#pc`, `ratio=4.3:1`) and `seed=60` (`motif-stamp-pop` badge height clipping `text#0`, `ratio=2.04:1`). Both were fixed in `html-engine/templates/explainer.html` (`ensureContrast(pal.acc[1], bg, 6.2)`) and `html-engine/generated-renderers/motif-stamp-pop.js` (expanded `<rect>` bounds), and re-verified:
  - `contrast-check: template=explainer seeds=45..45 failures=0`
  - `contrast-check: template=explainer seeds=60..60 failures=0`
- Hex lint (`html-engine/scripts/lint-engine.mjs`):
  `✅ lint-engine passed (0 violations).` (`0` hex color literals in `html-engine/templates/*.html`).

---

## Task B: Overlap, Stage-Edge & Duplicate-Chart Checks (Before / After)

### Before (`round-evidence/task-b-before.txt`)
```
overlap-check: template=explainer seeds=1005..1006 failures=8
  seed=1005: 3 failures
    FAIL seed=1005 t=2.5s OVERLAP (12.1%) "nl:আজকের বিক্রি" vs "num:৳১০,০০০"
    FAIL seed=1005 t=10.5s OVERLAP (50.0%) "num:৳২,০০০" vs "pc:বিক্রির মাত্র ২০% আসল লাভ"
    FAIL seed=1005 t=11s OVERLAP (91.7%) "num:৳২,০০০" vs "pc:বিক্রির মাত্র ২০% আসল লাভ"
  seed=1006: 5 failures
    FAIL seed=1006 t=2.5s OVERLAP (15.2%) "nl:আজকের বিক্রি" vs "num:৳১০,০০০"
    FAIL seed=1006 t=9.5s EDGE id="pc" text="বিক্রির মাত্র ২০% আসল লাভ" box=[-45,1528,1125,1640]
    FAIL seed=1006 t=9.5s OVERLAP (38.3%) "num:৳২,০০০" vs "pc:বিক্রির মাত্র ২০% আসল লাভ"
    FAIL seed=1006 t=10s OVERLAP (89.8%) "num:৳২,০০০" vs "pc:বিক্রির মাত্র ২০% আসল লাভ"
    FAIL seed=1006 t=10.5s OVERLAP (91.7%) "num:৳২,০০০" vs "pc:বিক্রির মাত্র ২০% আসল লাভ"
```

### After
- `round-evidence/task-b-after-app-demo.txt`: `overlap-check: template=app-demo seeds=1..60 failures=0`
- `round-evidence/task-b-after-explainer.txt`: `overlap-check: template=explainer seeds=1..60 failures=0`
- `round-evidence/task-b-after-story.txt`: `overlap-check: template=story seeds=1..60 failures=0`

---

## Task C: Honest `gate-matrix.mjs` (`round-evidence/final-npm-check.txt`)

```
> video-generation-skills@6.0.0 check
> node html-engine/scripts/lint-engine.mjs && node html-engine/scripts/lint-renderers.mjs && node html-engine/scripts/check-task1.mjs && node html-engine/scripts/check-task3.mjs && node html-engine/scripts/gate-matrix.mjs --seeds=1..60 && node scripts/gen-docs-enums.mjs --verify

✅ lint-engine passed (0 violations).
✅ lint-renderers passed (61 renderer files, 0 violations).
...
min off-diagonal distance = 0.5672 (threshold = 0.5586)
Max shared discrete choice across 12 builds: dataReveal=3/12, captionForm=4/12, displayFont=3/12
✅ Task 3 novelty check passed!
builds=60 failures=0
Failure counts by type: {"pageerror":0,"externalUrl":0,"nan":0,"font":0,"glyph":0,"contrast":0,"overlap":0,"edge":0,"dup-chart":0,"empty-end":0}
✅ gate-matrix passed with 0 failures!
✅ All mode doc ENUM sections are up to date.
```

---

## Task D: Structural Variety, Calibrated Thresholds & Contact Sheets

### Calibrated Thresholds (`html-engine/scripts/design-distance.mjs`)
- `NOVELTY_THRESHOLD` (combined parameter distance, p10 of 60 random designs): `0.5586`
- `LAYOUT_THRESHOLD` (layout distance component: text-box IoU + shape layout, p10 of 1770 pairs from 60 random designs): `0.5045` (`mean=0.6455`)

### Structure Fingerprints (12 seeds: 1001..1012, `round-evidence/task-d-fingerprints.txt`)
Distinct fingerprints: `app-demo=12/12`, `story=12/12`, `explainer=8/12`.

| Seed | `app-demo` (`device\|layout\|order\|frame`) | `story` (`set \| comp\|camera \| dlg\|caption`) | `explainer` (`chart`) |
| :--- | :--- | :--- | :--- |
| 1001 | `tablet\|split\|products-first\|bezel-dark` | `bus-stop \| comic-panels\|sway \| chat-bubbles\|top-banner` | `bubbles` |
| 1002 | `phone\|split\|cart-top\|motif-bento-ui` | `shop \| comic-panels\|slow-push \| caption-only\|pill-toast` | `waffle` |
| 1003 | `phone\|split\|products-first\|bezel-light` | `bus-stop \| over-the-shoulder\|none \| speech-bubbles\|quote-card` | `bubbles` |
| 1004 | `phone\|list\|cart-top\|bezel-dark` | `home \| two-shot\|none \| caption-only\|top-banner` | `ladder` |
| 1005 | `phone\|list\|cart-top\|motif-bento-ui` | `market-stall \| side-by-side-gap\|none \| speech-bubbles\|minimal-sub` | `waffle` |
| 1006 | `tablet\|list\|cart-top\|minimal-outline` | `home \| two-shot\|sway \| comic-panels\|pill-toast` | `stacked-bar-v` |
| 1007 | `tablet\|grid\|products-first\|glass-frame` | `shop \| over-the-shoulder\|sway \| chat-bubbles\|top-banner` | `motif-progress-meter` |
| 1008 | `phone\|cards\|products-first\|glass-frame` | `office \| two-shot\|sway \| chat-bubbles\|rounded-tail` | `motif-funnel-flow` |
| 1009 | `browser-window\|cards\|products-first\|tilted-card` | `bus-stop \| comic-panels\|none \| caption-only\|quote-card` | `motif-progress-meter` |
| 1010 | `browser-window\|cards\|cart-top\|motif-notif-stack` | `home \| comic-panels\|sway \| chat-bubbles\|quote-card` | `ring-gauge` |
| 1011 | `floating-card\|cards\|cart-top\|motif-notif-stack` | `bus-stop \| over-the-shoulder\|slow-push \| speech-bubbles\|quote-card` | `motif-funnel-flow` |
| 1012 | `floating-card\|split\|cart-top\|tilted-card` | `street \| two-shot\|slow-push \| caption-only\|pill-toast` | `agent-donut-burst` |

### 12-Seed Contact Sheet Visual Notes (`contact-*-12.png`, 3 times per seed)

**`round-evidence/contact-app-demo-12.png`**
- **1001:** Dark slate tablet frame with split product/cart layout, yellow top caption banner, and legible dark/light text.
- **1002:** Light mint phone bezel with cart-top split layout and floating green badge caption.
- **1003:** Warm light phone bezel with split layout, teal header, and crisp product rows.
- **1004:** Deep navy/dark phone list view with cart-top summary and high-contrast light row text.
- **1005:** Pastel green phone list view with cart-top layout and bottom pill caption.
- **1006:** Dark emerald minimal-outline tablet list view with cart-top summary and high-contrast green accents.
- **1007:** Light peach glass-frame tablet showing a 2-column product tile grid.
- **1008:** Dark maroon glass-frame phone showing stacked product cards and bottom caption.
- **1009:** Light gray browser window frame with traffic-light dots and product cards layout.
- **1010:** Cream browser window frame with cart-top card layout and dark top caption.
- **1011:** Dark purple floating-card frame with product cards and bottom quote-card caption.
- **1012:** Light sky-blue floating-card frame with split layout and tilted border treatment.

**`round-evidence/contact-story-12.png`**
- **1001:** Bus-stop set in comic-panel framing with chat-style bubbles and top banner.
- **1002:** Shop counter/shelf set in comic-panel framing with caption-only pill toast.
- **1003:** Bus-stop shelter set in over-the-shoulder framing with speech bubbles.
- **1004:** Home living-room set in two-shot framing with caption-only top banner.
- **1005:** Market-stall awning set with side-by-side gap composition and speech bubbles.
- **1006:** Home set in two-shot framing with comic-panel dialogue boxes.
- **1007:** Shop set in over-the-shoulder framing with chat-bubble dialogue and top banner.
- **1008:** Office desk/monitor set in two-shot framing with chat bubbles.
- **1009:** Bus-stop set in comic-panel framing with caption-only quote card.
- **1010:** Home set in comic-panel framing with chat bubbles.
- **1011:** Bus-stop set in over-the-shoulder framing with speech bubbles.
- **1012:** Street/lamp-post set in two-shot framing with caption-only pill toast.

**`round-evidence/contact-explainer-12.png`**
- **1001:** Dark teal background with proportional bubble chart, big number reveal, and yellow CTA card.
- **1002:** Light mint background with waffle grid chart and high-contrast dark typography.
- **1003:** Sage background with bubble chart, quiz options, and bottom pill caption.
- **1004:** Dark navy background with ladder step bars and crisp white/cyan text.
- **1005:** Light mint background with waffle grid, separated big-number and percentage badge, and non-overlapping CTA.
- **1006:** Dark green background with vertical stacked bar chart, separated percentage badge, and populated final CTA scene.
- **1007:** Light cream background with progress-meter chart and dark pill caption.
- **1008:** Dark maroon background with funnel-flow chart and bright quote card.
- **1009:** Light gray background with progress-meter bars and dark CTA card.
- **1010:** Warm cream background with ring-gauge chart and dark ink typography.
- **1011:** Dark purple background with funnel-flow chart and bright mint accents.
- **1012:** Light cyan background with donut-burst chart and crisp dark labels.

---

## Task E: Voice, Loudness & Duration

- **Audio mix & `loudnorm` settings (`html-engine/scripts/export-mp4.mjs`):**
  - Voice lines placed at manifest `start` via `adelay`, SFX attenuated by `-12 dB` relative to voice (`volume=-12dB`), optional background music attenuated `-12 dB` under voice, final mix normalized with `loudnorm=I=-20:TP=-3:LRA=7`.
- **`files` mode test (`round-evidence/task-e-files-check.txt`, `round-evidence/voice-demo-files.mp4`):**
  - Timing table (`voice-manifest.json`):
    - `line_01`: `start=0.5s`, `end=2.6s`, `duration=2.1s`, `approx=true`
    - `line_02`: `start=2.95s`, `end=5.55s`, `duration=2.6s`, `approx=true`
    - `totalDuration=7.1s`
  - Review output:
    `✅ round-evidence/voice-demo-files.mp4: 1080x1920 @ 15fps | 7.13s (expected=7.10s) | audio=aac (LC) (mp4a / 0x6134706D) | mean=-20dB max=-3.6dB | silences=1 | hasVoice=true`
- **`tts` mode test (`round-evidence/task-e-tts-check.txt`, `round-evidence/voice-demo-tts.mp4`):**
  - `app-demo` (`bn-BD-PradeepNeural`) succeeded:
    - `line_01`: `start=0.8s`, `end=2.79s`, `duration=1.99s`, `approx=true`
    - `line_02`: `start=3.9s`, `end=6.76s`, `duration=2.86s`, `approx=true`
    - `totalDuration=9.6s`
    - Review: `✅ round-evidence/voice-demo-tts.mp4: 1080x1920 @ 15fps | 9.60s (expected=9.60s) | audio=aac (LC) (mp4a / 0x6134706D) | mean=-22.6dB max=-3dB | silences=1 | hasVoice=true`
  - `explainer` (`tts` mode) failed with EdgeTTS rate-limit:
    `Error: Unexpected server response: 429` at `template/node_modules/ws/lib/websocket.js:930`.

---

## GAPS
- EdgeTTS (`node-edge-tts`) intermittently returns HTTP `429` from this environment after ~2 requests, blocking full `tts` synthesis for multi-line `explainer` and `story` scripts in one session.
- `files` mode requires pre-recorded `.wav`/`.mp3` files per `lineId` (and optional `.words.json` for non-approximate word timings).

## NOT VERIFIED
1. **Live `tts` mode for `explainer` and `story`** (blocked by EdgeTTS HTTP 429):
   ```bash
   node html-engine/scripts/build.mjs html-engine/examples/explainer.json --out=generated/tts-explainer --seed=1002 --voice-mode=tts
   node html-engine/scripts/export-mp4.mjs generated/tts-explainer --fps=30
   node html-engine/scripts/review-video.mjs generated/tts-explainer/output.mp4 --has-voice --expected-duration=18

   node html-engine/scripts/build.mjs html-engine/examples/story.json --out=generated/tts-story --seed=1003 --voice-mode=tts
   node html-engine/scripts/export-mp4.mjs generated/tts-story --fps=30
   node html-engine/scripts/review-video.mjs generated/tts-story/output.mp4 --has-voice --expected-duration=20
   ```
2. **Standalone `contrast-check.mjs explainer --seeds=1..60` at 0.5s step after the seeds 45/60 fix** (after the fix, seeds `45..45` and `60..60` passed at 0.5s step, and `gate-matrix --seeds=1..60` passed at 1.0s step):
   ```bash
   node html-engine/scripts/contrast-check.mjs explainer --seeds=1..60
   ```

## Checks Changed
- **None.** No existing check or threshold was weakened or removed; new checks (`contrast-check.mjs`, `overlap-check.mjs`, hex lint in `lint-engine.mjs`, layout distance in `design-distance.mjs`, loudness/duration gates in `review-video.mjs`) were added strictly as requested.

## Files in `round-evidence/`
- `round-evidence/contact-app-demo-12.png`
- `round-evidence/contact-story-12.png`
- `round-evidence/contact-explainer-12.png`
- `round-evidence/contact.png`
- `round-evidence/voice-demo-files.mp4`
- `round-evidence/voice-demo-tts.mp4`
- `round-evidence/task-a-before.txt`
- `round-evidence/task-a-after-app-demo.txt`
- `round-evidence/task-a-after-story.txt`
- `round-evidence/task-a-after-explainer.txt`
- `round-evidence/task-b-before.txt`
- `round-evidence/task-b-after-1005-1006.txt`
- `round-evidence/task-b-after-app-demo.txt`
- `round-evidence/task-b-after-explainer.txt`
- `round-evidence/task-b-after-story.txt`
- `round-evidence/task-c-after-15.txt`
- `round-evidence/task-d-fingerprints.txt`
- `round-evidence/task-d-gate-12.txt`
- `round-evidence/task-e-files-check.txt`
- `round-evidence/task-e-tts-check.txt`
- `round-evidence/task-e-tts-error.txt`
- `round-evidence/final-npm-check.txt`
