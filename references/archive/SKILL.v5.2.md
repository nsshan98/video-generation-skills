---
name: video-generation-skills
description: "Master Universal Video Director & Generator for Remotion. Houses three visual production engines: 1) Character Storytelling & Drama Engine (procedural 2D flat cartoon characters, speech bubbles, room backgrounds, lip sync, psychological/educational narratives), 2) Kinetic Motion Graphics & Promo Engine (commercial ads, SaaS/e-commerce explainers, dot grid, phone mockups, card mechanics, dark caption pill with neon green highlights), and 3) Micro-Beat Tech & Explainer Engine (rapid 2.5s-5.0s pacing, live API/code analogies, interactive data charts, swagger docs, dual 9:16 and 16:9). Includes Zero-Model Motion Graphics Suite (Beat-Sync BPM Quantization, Cyber HUD Overlays, Kinetic 3D Typography, Traveler Camera Guide, Continuous Morph Containers, CSS Device Mockups, and Transparent Alpha Video Export). Features Multilingual Script Support (native Bengali and English synthesis), Edge/Cartesia/ElevenLabs TTS, and strict two-point approval workflow."
metadata:
  version: 5.2.0
---

# Universal Multi-Engine Video Director & Generator (v5.2)

> [!CAUTION]
> **MANDATORY EXECUTION RULES (NEVER BYPASS ON ANY MACHINE OR CHAT):**
> 1. **Use the Full Pipeline (`timeline.json` + `Video.tsx`):** Never bypass the skill's built-in engine with bare, hand-written placeholder SVG/CSS scenes.
> 2. **Verify Component Props First:** Before using any skill component (`BentoShowcase`, `CodeShowcase`, `CountUpNumber`, `ThreeDShowcase`, `CyberHudOverlay`, `CinemaVfxLayer`, `SubtitlePill`, `ShotcraftCamera`, `TravelerGuide`), read its exact TypeScript interface so nothing renders blank or broken.
> 3. **No Blank Backgrounds:** Always layer rich visual depth (AI-generated stills, `ThreeDShowcase` 3D, `CyberHudOverlay`, `CinemaVfxLayer`, or detailed room/environment props)—never leave bare flat/blank backgrounds.
> 4. **Visual Verification:** Always extract preview frames (`npx remotion still ...`) and inspect them with `read_file` before delivering the final MP4.

Production-grade automated video generation skill in Remotion for 9:16 vertical short-form videos (YouTube Shorts, TikTok, Instagram Reels, Facebook Ads) and 16:9 landscape explainers. Encapsulates **three distinct visual production engines** under a single unified, data-driven architecture:

```
                                  ┌────────────────────────┐
                                  │  User Script or Audio  │
                                  └───────────┬────────────┘
                                              │
                      ┌───────────────────────┼───────────────────────┐
                      ▼                       ▼                       ▼
         [ Mode 1: Character Story ] [ Mode 2: Kinetic Promo ] [ Mode 3: Tech Explainer ]
      - Procedural 2D Flat Avatars  - Strictly NO Characters  - Rapid Micro-Beats (2.5-5s)
      - Dynamic Dialogue Bubbles    - Dot-Grid Floating Canvas - Live Interactive Terminal
      - 100% Full-Screen Rooms      - Sticky Top Hook Banner  - Code & Architecture Flows
      - Selective Speaker Lip-Sync  - Vox Torn Paper Cards    - Live Data Charts & Gauges
      - Drama & Life Narratives     - Glowing Product Cards   - Floating Robot Mascot
```

---

## 1. Engine Mode Selection Matrix

The user installs and invokes a single unified skill. The director automatically selects the optimal engine based on the script structure, keywords, and explicit user preference:

| Mode | Trigger Keywords | Script Type | Visual Metaphor & Aesthetic |
| :--- | :--- | :--- | :--- |
| **Mode 1: Character Storytelling Engine** | `story`, `cartoon`, `drama`, `character`, `golpo`, `গল্প`, `কার্টুন` | Dialogue-driven stories, emotional conflict, educational parables, podcast narratives | Procedural 2D flat avatars, lip-sync, speech bubbles, full-screen room backgrounds |
| **Mode 2: Kinetic Motion Graphics & Promo Engine** | `promo`, `ad`, `commercial`, `saas`, `kinetic`, `explainer`, `gym`, `ecommerce`, `বিজ্ঞাপন`, `প্রমো` | Product launches, event openings, business strategies, e-commerce offers, brand commercials | **Strictly NO cartoon characters.** Dot-grid floating canvas, sticky hook banner, phone mockups, torn paper cards, countUp tickers, data charts, neon green subtitles |
| **Mode 3: Micro-Beat Tech & Explainer Engine** | `tech`, `tutorial`, `api`, `code`, `system`, `architecture`, `database` | Software engineering, coding tutorials, AI/ML concepts, SaaS workflows | 2.5s–5.0s sentence beats, interactive terminal, API analogy diagrams, progressive flow charts, swagger docs, floating robot mascot |
| **Mode 4: Cinematic Raw-Clip NLE Editor** | `cinematic`, `edit`, `reel`, `montage`, `vlog`, `clips`, `color grade`, `footage` | Raw camera/phone MP4/MOV footage needing auto-cuts, color grading, speed ramps, split-screen, or BGM | GPU CSS color grades (`teal_orange`, `moody_gym`, `apple_clean`, `warm_film`, `cyber_neon`, `bw_noir`), speed ramping, 2.39:1 cinema letterbox, punch-in/handheld motion, B-roll PiP/split-screen |

> [!IMPORTANT]
> If the user explicitly asks for a promo, ad, gym, opening, or e-commerce video—or says *"no cartoon characters"*—**Mode 2 (Kinetic Promo)** must be selected immediately. Never render 2D cartoon avatars in commercial or promo videos.

### 1.1 2-Axis Decoupled Selection (`topic` × `editStyle`) & Single-Step Intake

Never lock a topic to a single editing look. Combine **Content (`topic`)** and **Editing Grammar (`editStyle`)** independently:

| Axis 1: `topic` (What to show) | Axis 2: `editStyle` (How to edit & pace) | Resulting Treatment |
| :--- | :--- | :--- |
| `saas` (Web/App UI, Bento, Device Mockups) | `kinetic_clean` | Dot-grid canvas, crisp browser/3D mockups, smooth `spring()`, zero letterbox/grain |
| `saas` | `cinematic` | SaaS UI/App captures + `2.39:1` letterbox, `teal_orange`/`apple_clean` grade, `whipZoom`, `motionBlur`, trailer SFX |
| `gym` / `fitness` (Clips, PRs, Plans) | `kinetic_clean` | Bright/clean promo, `bentoShowcase`, `ThreeDShowcase`, zero VHS/letterbox |
| `gym` / `fitness` | `hype_viral` | `speedRamp`, `bassPulse`, `rotoOverlaySrc` (Text-Behind-Subject), `workoutHud`, `flashIn`, neon captions |
| `tech` (Code, Terminal, KaTeX Math) | `minimal_explainer` | Calm pacing, progressive diagrams, `MathFormulaOverlay`, soft BGM |
| `story` (2D Characters, Dialogue) | `kinetic_clean` / `cinematic` | Character storytelling with optional cinematic grading/letterbox |

**Single-Step Intake Rule:**
- If the user's prompt already specifies **both** `topic` and `editStyle` (e.g., *"SaaS cinematic video"* or *"Gym kinetic clean promo"*), skip intake questions and go straight to **Approval Gate 1 (Scene Plan)**.
- If either is ambiguous, ask **both in one single `ask_question` call** (never across two separate turns), putting the best auto-detected match first as `(Recommended)`.

---

## 2. ⚠️ Universal Data-Driven Pipeline (Golden Architecture Rule)

> [!CAUTION]
> **Never create ad-hoc React components, one-off `.mjs` scripts, or separate Remotion projects for new scripts!**
> This is a universal, production-grade engine designed to run any topic purely through JSON configuration.
> **Disposable Workspace Rule (`generated/<name>/`)**: Store **all** per-video assets (script, `input.json`, TTS `audio/`, prepped `media/`, preview `stills/`, and final `<name>.mp4`) exclusively inside **`generated/<name>/`** so the user can delete the entire project in one folder delete without touching `scripts/` or `template/public/media/sfx/`.

### Standard 4-Step Execution Pipeline:
1. **Capture Real Product Assets (Optional Web/App Flows)**:
   For website/SaaS walkthroughs (public or dev/staging sites), capture crisp Desktop/Mobile screenshots cleanly into `generated/<name>/media/`:
   ```bash
   node scripts/capture-web-flow.mjs --url=<dev-or-prod-url> --project=<name> --login-url=/sign-in --phone=<phone> --otp=<otp> --routes=/dashboard,/schedule
   ```
   > Display the user's preferred public URL (e.g., `https://brand.app`) visually inside the browser bar even when capturing from a staging/dev URL.

2. **Analyze Script & Generate Input JSON (`generated/<name>/input.json`)**:
   Analyze script clauses, metaphors, mood, and apply the **Combinatorial Variety Engine** (`--seed` randomized by default so every video gets a unique palette, fast transition order, kinetic style rotation, and DiceBear character seed):
   ```bash
   mkdir -p generated/<name>
   python3 scripts/analyze-script-director.py --script=generated/<name>/script.txt --out=generated/<name>/input.json [--mode=auto|story|promo|web_demo|tech] [--silent] [--orientation=landscape|vertical]
   ```
   Or craft `generated/<name>/input.json` following `examples/sample-story-input.json`.

3. **Synthesize Voiceover & Pick Fresh Anti-Repeat BGM**:
   - **With Voiceover:** Run TTS Engine (writes to `generated/<name>/audio/vo-*.mp3`, `-16 LUFS`, updates exact frame timings):
     ```bash
     node scripts/tts-engine.mjs --input=generated/<name>/input.json --provider=edge
     ```
   - **Smart Mood-Matched Royalty-Free BGM (Never Repeat Same Track Twice):**
     ```bash
     node scripts/bgm-picker.mjs --prompt="<video concept>" --duration=40 --out=generated/<name>/audio/bgm.mp3
     ```
     Reads `generated/.bgm-history.json` to avoid repeating recently used tracks across consecutive videos, normalizes to `-14 LUFS`, applies smooth fade-out, and falls back to `scripts/bgm-synth.mjs` offline.
   - **Silent Apple-Style Kinetic Promos (`--silent`):** Omit narration & `subtitle` completely so ZERO bottom caption bars render; let `kineticText` headlines, `AudioVisualizer`, and SFX carry the pacing (`3.6s–4.2s` minimum per interactive step).

4. **Compile Timeline JSON, Verify Stills & Render MP4 (inside `generated/<name>/`)**:
   ```bash
   node scripts/build-story-timeline.mjs --input=generated/<name>/input.json
   cd template
   npx remotion still src/index.ts Main ../generated/<name>/stills/scene1.png --frame 60
   npx remotion render src/index.ts Main ../generated/<name>/<name>.mp4 --concurrency=4
   ```

---

## 3. Multilingual Support Guidelines (Bengali & English Mastery)

The skill handles both **Bengali** and **English** (and other languages) natively without requiring separate components or code alterations.

### A. Bengali Video Generation Standards:
- **Script Style**: Natural conversational spoken Bengali (চলিত ভাষা). Avoid archaic or stiff Sadhu Bhasha unless requested for historical context.
- **Punctuation & Cadence**: Always include standard punctuation—Dari (`।`), commas (`,`), and question marks (`?`). Punctuation enables TTS models to insert natural breathing pauses and creates accurate word-level alignment for karaoke captions.
- **Typography & Font**: Pixel-perfect rendering using Google Font `Hind Siliguri` (fallback to `Noto Sans Bengali`). Always apply `whiteSpace: "nowrap"` on individual words to prevent floating punctuation marks or broken conjunct characters (যুক্তাক্ষর).
- **TTS Engine Mapping**:
  - *Edge TTS (Built-in Free)*: `voice: "bn-BD-PradeepNeural"` (Male) or `bn-BD-NabanitaNeural` (Female).
  - *Cartesia Sonic*: Language code `"bn"`.
  - *ElevenLabs*: `model_id: "eleven_multilingual_v2"`.

### B. English Video Generation Standards:
- **Script Style**: Crisp, high-energy, punchy phrasing with active verbs. Hook the audience within the first 3 seconds.
- **Pacing**: Rapid information density (140–160 words per minute).
- **TTS Engine Mapping**:
  - *Edge TTS (Built-in Free)*: `voice: "en-US-AndrewMultilingualNeural"` (confident broadcast tone) or `en-US-GuyNeural`.
  - *ElevenLabs*: `voiceId: "pNInz6obpgDQGcFmaJgB"` (Adam / deep narrative).
  - *OpenAI*: `voice: "alloy"`.
- **Typography**: Clean, bold sans-serif with `tabular-nums` for counters, charts, and metrics.

---

## 4. Mode 1: Character Storytelling Engine Guidelines

1. **Dynamic Character Casting & Staging**:
   - **Dynamic Character Casting & Diversity**:
     - Stage 1, 2, or 3 characters with distinct visual identities (`headShape`, `bodyBuild`, `eyeStyle`, `noseStyle`, 14 hairstyles, `headwear`, `accessory`).
     - Pass `characterOverrides` / `secondaryOverrides` / `tertiaryOverrides` in JSON to customize any character, or use `"dicebear:<micah|notionists|avataaars|open-peeps>:<seed>"` / `"image:<path>"` (see [interactive-extensions-guide.md](references/interactive-extensions-guide.md)).
     - Avoid omitting `character` unless auto-seeding from `title`; never reuse identical traits across co-stars.
   - **No Cloned Face Syndrome**: When multiple characters share the screen, never clone the same face or hairstyle. Differentiate age, clothing, and facial hair.
   - **Eyeglasses Rule**: Restrict glasses to elderly characters, scholars, or specific professions. Never force circular glasses on young employees or casual customers.
   - **Solid Hairline Cap**: Head scalps must be fully covered with a solid cap geometry (no transparent crescent hairline gaps).
   - **Scale & Staging Hierarchy**:
     - *1 Character*: `scale: 1.85`, positioned at `center` or `left`/`right`.
     - *2 Characters*: `scale: 1.75`, positioned at `left: 80` and `right: 80` (`bottom: 160`).
     - *3 Characters (`tertiaryCharacter`)*: `scale: 1.55`. Secondary on left (`left: 20`), tertiary in center, primary protagonist on right (`right: 20`, `flip: true`).
   - **Background Crowd Layer (`crowd`)**:
     - For retail or busy office scenes, add `crowd: "shoppers" | "office_team" | "village_crowd" | "classroom_students"`. Renders behind characters (`zIndex: 12`, `scale: 1.1–1.15`, `bottom: 240-260`) with a subtle 2px blur for realistic depth of field.

2. **Dynamic Environments & Procedural Fallback**:
   - Over 26 pre-built background themes:
     - *Retail & Commerce*: `clothing_store`, `electronics_store`, `pharmacy`, `grocery_store`
     - *Home & Leisure*: `living_room`, `home_study`, `tea_stall`, `cafe`, `wedding_hall`
     - *Office & Institutional*: `corporate_office`, `hospital_clinic`, `police_station`, `classroom`, `deep_library`
     - *Rural & Outdoors*: `village_bazaar`, `village_sunset`, `street_outdoor`, `bus_interior`
     - *Dramatic & Mood*: `dark_conflict`, `dramatic_red`, `blue_melancholy`, `golden_sunrise`
   - *Smart Procedural Fallback*: If an unlisted theme is provided (e.g. `gym`, `bakery`, `courtroom`), the engine decodes the theme name into semantic silhouettes and color vectors rather than defaulting to an office.
   - Full edge-to-edge rendering: 100% full-screen (`width: 100%, height: 100%`).

3. **Tone-Calibrated Screen Shake & Tremble (STRICT MAX 1.0–1.2 SECONDS)**:
   - ⚠️ **Continuous screen shaking or trembling is strictly prohibited.** It degrades viewer retention and causes fatigue.
   - **Character Tremble Limit (`trembleX`)**: Fear, anger, or shock trembles must last a maximum of **1.0 to 1.2 seconds (30–36 frames)**, smoothly decaying to zero.
   - **Tone Check**: For normal dialogue, casual conversation, or customer interactions, keep the screen and characters completely stable (`screenShake: false`).

4. **Speech & Thought Callout Bubbles (`SpeechCalloutBubble`)**:
   - Placed at `top: 650` with tails pointing directly to the speaking character's head (`left: 180` or `right: 180`).
   - Floating speaker name tag with solid border and backdrop blur.

5. **Selective Subtitles & Voice-Matched Karaoke Pill**:
   - **Zero Duplicate Rule**: When a speech bubble or center card is on screen, hide the bottom subtitle pill completely.
   - Dynamic 3–5 word punchy phrase capsules appear at the bottom only when the center stage is free.
   - Active spoken word highlighted in Neon Green (`#22C55E`) with smooth spring scale-up (`scale(1.08)`).
   - Amber/gold keyword badge (`#F59E0B` ➔ `#EA580C`).

6. **Selective Speaker Lip-Sync Rule**:
   - Only the character active in the speech bubble moves their mouth (`isSpeaking: true`).
   - The listener character maintains a closed, resting mouth line. Never allow both characters to flap mouths simultaneously.

7. **Narrator vs Dialogue Timing Rule**:
   - When third-person narration plays without direct dialogue, **all character mouths remain completely closed**, and no speech bubbles appear.
   - Dialogue bubbles and lip-sync trigger only during first-person character speech (`speechBubbles: [{ start, duration }]`).

8. **Semantic Activity-to-Prop & Seating Matrix**:
   | Scene Context | Prop Type (`prop`) | Pose (`pose`) | Visual Elements |
   | :--- | :--- | :--- | :--- |
   | **Office / Coding / Desk** | `office_desk_computer` / `executive_desk` | `using_computer` (`isSeated: true`) | Ergonomic office chair, keyboard typing hands, monitor glow, live HUD card |
   | **Smartphone / Call / SMS** | `smartphone` | `holding_phone` | Hand holding smartphone, lit screen, incoming message waves |
   | **Tea Stall / Street Talk** | `tea_stall_bench` | `sitting_stool` / `drinking_tea` | Wooden bench, earthen/glass tea cup, rising steam |
   | **Cash Register / Payment** | `cash_counter` | `counting_money` | Cash drawer, counting banknotes, POS terminal |
   | **Accounting / Ledger / Documents** | `office_file` / `checking_khata` | `reading_document` | Traditional ledger or file, focused downward gaze |
   | **Court / Law / Dispute** | `courtroom_desk` | `pointing` | Judge wooden bench, wooden gavel strike, golden balance scales |
   | **Hospital / Medical** | `hospital_bed` | `concerned` / `sad` | Heart rate monitor with green pulse line, IV drip stand |

9. **6 Core Emotions & Micro-Expression Engine**:
   - **Anger & Rage**: Furrowed brows, anime anger symbol (💢), red ambient flare (`metaphor: "inner_rage"`), max 1.0s shake for sudden outbursts.
   - **Joy & Triumph**: Wide smile, celebratory arm raise (`celebrating`), golden twinkle stars (✨).
   - **Tension & Dilemma**: Animated sweat drop (💧), chin rest (`thinking`), wandering gaze.
   - **Fear & Shock**: Dilated eyes (`shocked`), open mouth, blue shock lines, max 1.2s decaying tremble.
   - **Sadness & Remorse**: Downward mouth curve, tear drop animation (😢), slumped posture, blue melancholy lighting (`blue_melancholy`).
   - **Determination & Protest**: Firm forward gaze, raised pointing finger (`pointing`), forward torso lean.

10. **Shot-Reverse-Shot Protocol for 9:16 Dialogue**:
    - In mobile 9:16 vertical view, avoid cramming multi-character debates into a single stagnant frame.
    - Cut dynamically:
      - *Shot A*: Speaker delivering lines (medium close-up, speech bubble, mouth synced).
      - *Shot B*: Listener reaction (close-up reaction, closed mouth).
      - *Shot C*: Reply delivery (second speaker close-up).

---

## 5. Mode 2: Kinetic Motion Graphics & Promo Engine Guidelines (Zero Cartoons)

When crafting commercials, product promos, gym launches, SaaS explainers, or brand campaigns:
1. **Strictly NO Cartoon Characters**: Replace character props with high-energy kinetic UI cards, interactive data graphs, mockups, and micro-interactions.
2. **Visual Hierarchy & Staging**:
   - **Top Layer**: Persistent Sticky Hook Banner (`stickyHook`) or Brand Header (`brandingBadge`).
   - **Center Stage**: Hero Kinetic Component (Torn Paper Card, Flow Diagram, Animated Data Chart, CountUp Ticker, Phone Mockup).
   - **Micro-Interaction**: Animated Mouse Cursor (`interactiveCursor`) traveling and clicking elements with ripple effects and audio SFX.
   - **Bottom Layer**: Dark frosted caption capsule (`rgba(0,0,0,0.85)`) with neon green highlighted keywords.
3. **Core Color Palettes**:
   - *Dark Slate & Tech*: `#0F172A` background, `#38BDF8` cyan accents, `#22C55E` green successes.
   - *Dark Emerald Forest*: `#072B20` background, `#27D050` radiant green, `#F0FDF4` mint white.
   - *Luxury Gold & Amber*: `#0B0F19` background, `#F59E0B` gold accents, `#FDE047` yellow badges.

4. **Mode 2B: Apple-Style Kinetic Launch & Interactive Web Walkthroughs**:
   - **Full-Bleed Brand Hero (`mgType: "apple_hero"`)**: Supports `logoSrc`, `ctaLabel`, `accentColor`, `imageSrc` without browser chrome wrapping, plus `AudioVisualizer` bars & cursor CTA click.
   - **3D Interactive Cropped Phone (`mgType: "interactive_phone"`)**: Crops baked marketing headers cleanly via `cropTop`/`cropLeft`, renders the real app UI inside a 3D tilting frame with specular glare, live `typedOverlay`, `scanBeam`, `tapRipple`, and contextual `floatingChips`.
   - **Live Keynote Bento Ecosystem (`mgType: "interactive_bento"`)**: Animated 4-tile feature dashboard (live 1RM counter + Bezier area curve + split toggle, biometric fingerprint laser scan $\to$ unlocked pulse, spinning disc + live queue vote, and digital pass shimmer + countdown ring).
   - **Play Store Launch Morph Finale (`mgType: "play_store_morph"`)**: 4-color Google Play Prism icon spins in $\to$ smoothly morphs into the full Google Play Store listing card $\to$ cursor clicks `Install` $\to$ circular progress ring + `Installing... 0%–100%` $\to$ `✓ INSTALLED • OPEN APP` + confetti.
   - **Interactive Web Browser Walkthrough (`mgType: "web_browser_demo"`)**: Responsive for both `1920×1080` Desktop and `1080×1920` Mobile (`aspect-ratio matched`). Supports `"heroBlankEntry": true` (clean blank screen with ONLY a centered glowing URL bar that types `https://brand.app` and smoothly unfolds into the full loaded browser & website), vertical scroll-to-section, screen swap, live `typedInput` (`text` & 6-box `otp6`), and `tapRipple`.
   - **Variety & Zero-Fake Claims Rule**: Vary palettes, transitions (`slide`, `wipe`, `flip`, `crossZoom`, `fade`), kinetic text styles (`typewriter`, `blur_snap`, `3d_flip`, `stagger_wave`), and BGM tracks across every project; strictly depict only verified product/app features without inventing nonexistent perks.

---

## 6. Mode 3: Micro-Beat Tech & Explainer Engine Guidelines

1. **Strict 2.5s–5.0s Pacing Rule**:
   - Break technical scripts into atomic clauses. No single visual frame remains static for more than 4 seconds.
2. **Specialized Technical Action Props**:
   - `progressive_flow_diagram`: 3-stage disclosure (nodes enter $\to$ connector lines draw $\to$ labels pop), traveling electric dash packets, active node cyber-glow.
   - `animated_data_chart`: Baseline-drop bar growth via `cubic-bezier(0.22, 1, 0.36, 1)`, winner pulse badge, tabular numbers.
   - `chat_story_messenger`: Staggered message pop-in, 3-dot typing wave, double blue delivery ticks.
   - `hacker_terminal_live`: Color-coded bash commands, profile scan status, blinking cursor.
   - `restaurant_api_analogy`: Customer (Client), Waiter (API), Kitchen (Backend Model).
   - `smartphone_api_json`: Mobile form submission $\to$ live syntax-highlighted JSON response editor.
   - `fastapi_pillars_swagger`: 4 FastAPI pillars (Speed, Async, Validation, Docs) $\to$ interactive Swagger UI docs.
3. **Floating Robot Mascot (`MascotRobot`)**:
   - Enable via `"mascot": true` in JSON. Floats smoothly in bottom-right corner with blinking eyes, wave greetings, and pulsing chest core.

---

## 7. Audio & Voiceover Hierarchy (3-Tier Protocol)

Follow this strict priority order when handling voiceover:

1. **Priority 1: User-Provided Audio / Recording**:
   - If user supplies an audio file (`voice.mp3`, `.wav`) and optional `.srt` file, bypass TTS generation and synchronize the timeline directly to their audio.

2. **Priority 2: Cloud TTS API Key**:
   - If user provides an API key for ElevenLabs, Cartesia, OpenAI, or Gemini, synthesize with high-fidelity emotional voices:
     ```bash
     node scripts/tts-engine.mjs --input=generated/<name>/input.json --provider=cartesia --apiKey=<key>
     ```

3. **Priority 3: Built-In Edge Neural Engine (Default Free Fallback)**:
   - If no audio file or external API key is provided, use the built-in Microsoft Edge Neural TTS engine:
     ```bash
     node scripts/tts-engine.mjs --input=generated/<name>/input.json --provider=edge
     ```
   - Includes automatic language detection, retry backoff on 429 rate limits, and zero external costs.

4. **Mood-Aware Random BGM Selection (Mandatory Across Projects)**:
   - Never reuse the same default track on every video or settle for flat sine-wave audio when studio royalty-free tracks are appropriate.
   - Run `node scripts/bgm-picker.mjs --prompt="<topic/mood>" --duration=<sec> --out=generated/<name>/audio/bgm.mp3` to pick a fresh track matching the video mood (`apple_launch`, `web_demo`, `fitness`, `funk`, `explainer`, `story`, `cinematic`) while avoiding recent IDs in `generated/.bgm-history.json`. Falls back automatically to `scripts/bgm-synth.mjs` offline.
   - Normalize BGM to `-14 LUFS` with smooth `1.8s` fade-out when standalone (music-only promo), or use auto-ducking (`-14 dB`) during narration.

---

## 8. Interactive, Motion Graphics & Cyber Utilities

### A. Viral Micro-Interaction Suite
| Component | JSON Key | Visual Behavior |
| :--- | :--- | :--- |
| **Top Progress Bar** | `"progressBar": true` | Sleek 2–3px neon bar across top of screen (0% to 100%), boosting short-form completion rates. |
| **Auto Sound Effects** | `"autoSfx": true` | Automatically inserts frame-accurate SFX: `pop.wav` (bubbles), `whoosh.wav` (transitions), `click.wav` (cursor clicks), `ding.wav` (cards/notes), `cash.wav` (payments). |
| **Interactive Cursor** | `"interactiveCursor": { startX, startY, targetX, targetY, clickFrame, label }` | Mouse cursor glides across canvas, clicks button/card with animated ripple expansion and click SFX. |
| **CountUp Ticker** | `"countUp": { from, to, prefix, suffix, label, position }` | Dynamic odometer counter animated with cubic ease-out and non-wrapping `tabular-nums`. |
| **Torn Paper Card** | `"tornPaperCard": { badge, title, points: [], position }` | Vox-style ripped paper card with scotch tape, realistic shadows, and custom bullet points. |
| **Marker Highlight** | `"markerHighlight": { text, color }` | Real-time fluorescent highlighter pen swipe beneath key phrases. |
| **Particle Burst** | `"particleBurst": { "type": "confetti" \| "cash_rain" \| "sparkles" }` | Lightweight vector particle explosion celebrating success or launch milestones. |
| **Sticky Hook Strip** | `"stickyHook": { badge, hook }` | Persistent frosted header banner retaining viewer curiosity throughout the scene. |

### B. Zero-Model Advanced Motion Graphics & Cyber Suite (v5.2)
100% self-contained in code (zero PyTorch, zero external neural models, zero heavy downloads):
| Component / Utility | JSON Key / Command | Capabilities & Visual Behavior |
| :--- | :--- | :--- |
| **Mathematical Beat-Syncing** | `"bpm": 120` (in timeline or scene) | Quantizes scene cuts, card reveals, and text pops to music BPM via `snapToBeat` and `calculateBeatTiming`. Prevents visual drift across 60s timelines. |
| **Cyberpunk HUD Overlay** | `"cyberHud": { showTimecode, showWaveform, showCrosshair, title }` | Technical corner reticles, REC status indicator, SMPTE frame-accurate timecode (`HH:MM:SS:FF`), and dynamic audio visualizer waveform bars. |
| **Kinetic Typography** | `"kineticText": { text, style \| animation, bpm }` | 5 procedural text animations: `typewriter` (live character typing + glowing caret), `3d_flip` (perspective flip on X-axis), `stagger_wave` (letter-by-letter vertical wave), `blur_snap` (instant snap from gaussian blur), and `neon_pulse` (BPM-pulsing outer glow). |
| **Single-Take Traveler Guide** | `"traveler": { waypoints: [{ frame, x, y, label }] }` | Glowing navigational guide orb that travels smoothly between waypoints with glowing trailing rings and breadcrumb labels, guiding viewer eyes across complex screens. |
| **Continuous Morphing Shape** | `"continuousMorph": { stages: [{ frame, shape: "pill" \| "card" \| "panel", title }] }` | Spring-based morphing container seamlessly interpolating between Pill $\to$ Card $\to$ Panel shapes without jarring cuts. |
| **Pure CSS Device Mockups** | `"deviceMockup": { type: "iphone" \| "browser" \| "pos_terminal", title, screenshotSrc }` | Vector-rendered hardware mockups: iPhone with Dynamic Island & home indicator, macOS/Chrome browser window with URL pill & controls, and retail POS cash terminal. |
| **Transparent Alpha Video** | `npm run render:alpha` / `npm run render:alpha-prores` | Renders composition with transparent background (`AlphaOverlay`) into WebM VP9 with alpha channel or ProRes 4444 for drag-and-drop B-roll overlays in CapCut, Premiere, and DaVinci. |

### C. Fast Interactive & Transitions Suite (v5.3 — Zero-Overhead When Unused)
Details & JSON schemas in [interactive-extensions-guide.md](references/interactive-extensions-guide.md):
| Component / Feature | JSON Key | Capabilities & Performance Design |
| :--- | :--- | :--- |
| **Scene Transitions** (`@remotion/transitions`) | `"defaultTransition"` / `"transition"` | `fade`, `slide`, `wipe`, `flip`, `clockWipe`, `pushCut`, `blurSlide` via `<TransitionSeries>` (standard `<Sequence>` fast-path when omitted). |
| **Shotcraft 2.5D/3D Camera** | `"shotcraftCamera": { preset, intensity }` | Pure CSS GPU perspective (`2.5d_tilt`, `3d_orbit`, `dolly_zoom`, `hero_reveal`, `card_flip`, `float_perspective`) with zero WebGL overhead. |
| **Audio-Reactive Visualizer** (`@remotion/media-utils`) | `"audioVisualizer": { audioSrc, style }` | Real frequency/waveform visualizers (`bars`, `wave`, `pulse_ring`, `orb`) locked to voiceover or BGM. |
| **Lazy Lottie Player** (`@remotion/lottie`) | `"lottie": { src \| animationData }` | `React.lazy`-loaded Lottie player synced to `useCurrentFrame()` (zero parse cost when unused). |
| **Interactive Poll / Bento / Code / Map** | `"pollCard"`, `"bentoShowcase"`, `"codeShowcase"`, `"mapPin"` | Remocn/Shotcraft-inspired live polls, SaaS Bento metric grids with sparklines, syntax-highlighted code/diff cards, and `@remotion/shapes` vector route maps. |
| **Whiteboard / Diagram / Audiogram** | `"whiteboard"`, `"diagram"`, `"audiogram"`, `"organic_handheld"` | Rough.js + `@remotion/paths` hand-drawn whiteboard & flow diagrams, podcast audiograms, `@remotion/noise` camera drift, plus `sfx-synth.mjs` & `smart-video-prep.mjs`. |

---

## 9. Safe-Zone, Formatting & Cadence Standards

1. **Caption Safe-Zone (Bottom 260px)**:
   - The region from `bottom: 0` to `260px` is strictly reserved for the karaoke `SubtitlePill`.
   - Never position interactive cards, counters, charts, or markers with `bottom < 280px` or `top > 1300px` in vertical 9:16 layout.
2. **Text Wrapping & Typography**:
   - Individual words and punctuation must utilize `whiteSpace: "nowrap"` to avoid widow punctuation marks (`?`, `!`, `।`) breaking onto separate lines.
   - Maximum 42 characters per line; minimum 0.9s duration on screen.
3. **Pacing & Card Retention (Max 8–12s Rule)**:
   - Never freeze a static card or graphic on screen for 20–40 seconds.
   - Divide lengthy conclusions or takeaways into 3 punchy sequential scenes:
     1. Emotional realization / character beat (8–10s)
     2. Comparison breakdown card (10–12s)
     3. Follow / Subscribe CTA card (6–8s)
4. **Camera Framing & Zoom Cadence**:
   - *Alternating Jump-Cut Zoom*: Alternate camera scale between $100\%$ and $107.5\%$ (`jumpCutZoom: "alt_107"`) on sentence transitions within the same scene. Reset to $100\%$ on environment changes.
   - *Punchline Zoom*: Punch in to $115\%$ (`jumpCutZoom: "punch_115"`) on pivotal climax words.

---

## 10. The 22 Golden Gotchas (Avoid Common Failures)

- **Gotcha 1 (Ghost Subtitles)**: Never read timestamps from static leftover files. Derive subtitles dynamically from the current scene narration and duration.
- **Gotcha 2 (Duplicate Text Collision)**: Hide bottom caption pill whenever a speech callout bubble or full-size center card is active on screen.
- **Gotcha 3 (Bald Crescent Hairline)**: Ensure avatar hair geometry includes a solid skull cap concealing forehead scalp curves.
- **Gotcha 4 (Generic / Unrelated Icons)**: Never reuse irrelevant store icons for specialized topics (e.g. courier COD, fitness equipment, or cyber security). Design bespoke vector SVGs.
- **Gotcha 5 (Mismatched Backgrounds)**: Do not default to office skyscrapers when the script narrates a gym, retail store, or rural setting.
- **Gotcha 6 (Clone Face Syndrome)**: Never duplicate faces or glasses across multiple characters. Differentiate ages, facial features, and attire.
- **Gotcha 7 (Continuous Screen Shakes)**: Trembles and shakes must strictly decay within 1.0–1.2 seconds (30–36 frames). Never sustain vibrations throughout a scene.
- **Gotcha 8 (Dual Mouth Flapping)**: In two-character dialogues, only the active speaker flaps their mouth (`isSpeaking: true`). The listener stays closed.
- **Gotcha 9 (Narrator Mouth Flapping)**: When a third-person narrator speaks, all on-screen character mouths must remain completely closed.
- **Gotcha 10 (Dialogue Role Mixup)**: Never assign an employee's line to a customer avatar. Cut camera angles dynamically when speakers change.
- **Gotcha 11 (Terminal Render Confusion)**: CLI renders do not show in browser download bars. Always copy finished MP4s to `~/Downloads/` and `~/Desktop/`.
- **Gotcha 12 (One-off Script Sprawl)**: Never create random ad-hoc `.mjs` scripts. Always use the universal `scripts/build-story-timeline.mjs`.
- **Gotcha 13 (Dual Aspect Ratio Single Timeline)**: Both 9:16 and 16:9 compositions are pre-registered in `Root.tsx`. Components adapt automatically via `width > height`.
- **Gotcha 14 (Frozen Outro Card Trap)**: Break 40-second outro cards into 3 rapid dynamic beats (Realization $\to$ Summary $\to$ CTA).
- **Gotcha 15 (Seated Character Bobbing)**: Characters seated at desks or tables must have `breathY = 0` to prevent bouncing on chair cushions.
- **Gotcha 16 (Stiff Cutout Appearance)**: Apply leg swing ($\pm 20^\circ$) and natural counter-arm bob during locomotion and walking sequences.
- **Gotcha 17 (Overlay Collisions with Subtitles)**: Center stage cards must reside between `top: 360` and `top: 1040`. Never overlap bottom subtitle zone (`bottom: 0` to `260px`).
- **Gotcha 18 (Sudden BGM Jumps)**: Always apply smooth linear or curved volume envelopes for music ducking.
- **Gotcha 19 (Over-Zooming on Cuts)**: Always reset camera scale to 100% on scene changes before applying micro-zooms.
- **Gotcha 20 (Caption Widows)**: Guarantee `whiteSpace: "nowrap"` on trailing words and punctuation.
- **Gotcha 21 (Zero Wall-Clock Clock Animations)**: Never use `Date.now()` or `setTimeout`. All timing must be frame-deterministic via Remotion's `useCurrentFrame()`.
- **Gotcha 22 (Tabular Numbers for Data Metrics)**: Always set `fontVariantNumeric: "tabular-nums"` on counters and charts to prevent horizontal layout jitter.

---

## 11. Two-Point Approval Gate Workflow

```
[ Step 1: Script Analysis ]
         │
         ▼
[ Approval Gate 1: Scene Plan & Visual Strategy ] ──► (Wait for user approval)
         │
         ▼
[ Step 2: Synthesis (JSON, Audio & Keyframes) ]
         │
         ▼
[ Step 2.5: Mandatory Inspection (remotion still) ]
         │
         ▼
[ Approval Gate 2: Preview Stills Review ] ─────────► (Wait for user approval)
         │
         ▼
[ Step 3: Full MP4 Render & Distribution ]
```

1. **Step 1 (Plan & Dynamic Analysis)**:
   - Deeply analyze the user's script: detect environment, character count, emotional tone, and mode (Mode 1 Story vs Mode 2 Kinetic Promo vs Mode 3 Tech Explainer).
   - **Approval Gate 1**: Present the structured Scene Plan table to the user. **Do not begin rendering until the user approves.**

2. **Step 2 (Synthesize & Validate)**:
   - Generate `generated/<name>/input.json`, run TTS (writes to `generated/<name>/audio/`), and compile `timeline.json`.
   - **Step 2.5 (Validate)**: Render stills for key scenes into `generated/<name>/stills/` via `npx remotion still` and inspect them using `read_file` to verify text alignment and zero element collisions.
   - **Approval Gate 2**: Present preview stills to the user. Ask: *"Ready to render full video?"*

3. **Step 3 (Execute & Deliver)**:
   - Render full MP4 into `generated/<name>/<name>.mp4`: `npx remotion render src/index.ts Main ../generated/<name>/<name>.mp4 --concurrency=4`.
   - Provide clickable file links (`file:///...`) in the final chat response (copy to `~/Downloads` or `~/Desktop` only if requested).

---

## 12. Mode 4: Zero-API Cinematic Raw-Clip NLE Editor (`auto-video-edit.mjs` & `CinematicVideoScene`)

Turn raw phone/DSLR `.mp4`/`.mov` footage into a color-graded, beat-synced, speed-ramped edit with zero cloud APIs:

```bash
node scripts/auto-video-edit.mjs --clips=clip1.mp4,clip2.mp4 --project=my-edit --mood=cinematic --bpm=120 --speed-ramp --letterbox --split
node scripts/build-story-timeline.mjs --input=generated/my-edit/input.json
cd template && npx remotion render src/index.ts Main ../generated/my-edit/my-edit.mp4 --concurrency=4
```

- **Auto-Cutter (`scripts/auto-video-edit.mjs` + `scripts/sfx-synth.mjs`)**: Probes clips via Remotion bundled `ffprobe`, stages fast-keyframe MP4s (`-g 15`), skips dead-air when `--keep-audio` is set (`silencedetect`), applies dynamic **`--style=trailer`** curves (slow-mo opener → tension `speedRamp` riser → `0.6s–0.8s` beat-drop strobe montage → split-screen peak → slow-mo climax), triggers synthesized Premiere/CapCut trailer SFX (`sub_boom.wav`, `riser_whoosh.wav`, `glitch_hit.wav`, `shutter_snap.wav`), and picks mood-matched `-14 LUFS` normalized BGM via `scripts/bgm-picker.mjs`.
- **Supported `type: "video"` Scene Features (`CinematicVideoScene.tsx` + `CinemaVfxLayer.tsx`)**:
  - `colorGrade`: `"none" | "teal_orange" | "apple_clean" | "moody_gym" | "warm_film" | "cyber_neon" | "bw_noir" | "kodak_2383" | "fuji_eterna" | "vintage_matte"` (plus `--hdr-to-sdr` in `scripts/smart-video-prep.mjs` for iPhone/DSLR HDR-to-SDR tone mapping, and automatic BGM ducking during voiceover in `Video.tsx`).
  - `playbackRate` (`0.25`–`4.0`) and `speedRamp`: `{ from: number, to: number, segments?: number }`
  - `motion`: `"zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "drift" | "punch_115" | "handheld" | "static"` (plus `shotcraftCamera`)
  - **Premiere / CapCut Pro VFX**: `whipZoom` (`"in" | "out" | "bounce"`), `whipPan` (`"left" | "right" | "up" | "down"`), `spinBlur`, `chromaticSplit` (RGB channel-split hit), `flashIn` strobe, `impactShake`, `glitchBurst` RGB scan split, `lightLeak`, `anamorphicFlare`, `halation`, `crtScanlines`, `blurTransition` (dreamy zoom-blur dissolve), `motionBlur`, `bassPulse`, `textMaskIntro` (video-inside-text zoom-through), `poeticCaption`, `workoutHud`, `viewfinderHud` (`● REC` + timecode + BPM), `filmGrain`, `posterHeadline`, `rotoOverlaySrc` (Text-Behind-Subject), and `sfxCue`.
  - **Beat-Onset Auto-Sync & Virtual Multi-Angle (`scripts/beat-sync.mjs`)**: Run `node scripts/beat-sync.mjs --audio=<bgm.mp3> --input=<input.json>` to snap cuts to real audio beat peaks (~0.5s, zero render overhead) and auto-generate virtual multi-angle `keyframes` when only 1 source clip is provided.
  - **Opt-In Smooth Velocity (`60fps Optical Flow Slow-Mo`)**: Only run `node scripts/smart-video-prep.mjs --input=<clip> --slowmo=0.5` when the user explicitly requests `"smooth slow-mo"`, `"smooth velocity"`, `"velocity edit"`, `"60fps slow motion"`, or `"optical flow"` (or confirms it at Gate 1), keeping normal renders fast.
  - **Custom Keyframes & Feather Masks (OpenCut-inspired)**:
    - `keyframes`: `[{ t: number, scale?: number, x?: number, y?: number, rotate?: number, blur?: number, opacity?: number }]` (smoothstep-interpolated multi-point motion/blur/opacity curves per clip).
    - `shapeMask`: `{ shape: "circle" | "ellipse" | "rect" | "linear_top" | "linear_bottom", size?: number, feather?: number }` (soft-feathered radial/linear/rect masks).
  - `letterbox`: `true` (animated `2.39:1` cinema matte bars) & `vignette`
  - `splitMode` / `beforeAfterWipe`: `"split_horizontal" | "split_vertical" | "pip_bottom_right" | "pip_top_right" | "pip_bottom_left" | "pip_top_left"` with `secondaryVideoSrc` / `secondaryImageSrc` & `secondaryLabel`
  - `topPillBadge`, `badge`, `kineticText`, `markerHighlight`, `countUp`, `particleBurst`, `interactiveCursor`, `audioVisualizer`, and `SubtitlePill` (`subtitle` / `narration`)

---

## 13. Pure-npm Zero-Cost Studio Extensions

All of the following run 100% locally via Node.js/npm with **zero paid APIs and zero Python dependencies**:

1. **Local Background Removal (`scripts/remove-bg.mjs`)** — Powered by `@imgly/background-removal-node`:
   ```bash
   node scripts/remove-bg.mjs --input=raw/product.jpg --project=<name>
   ```
   Outputs a transparent PNG cutout into `generated/<name>/media/` (downloads the free ONNX model once on first run).

2. **Local Word-Level Captions (`scripts/transcribe-captions.mjs`)** — Powered by `@remotion/install-whisper-cpp` + `@remotion/captions`:
   ```bash
   node scripts/transcribe-captions.mjs --input=raw/clip.mp4 --project=<name> [--model=small] [--lang=auto|en|bn]
   ```
   Extracts 16kHz WAV with Remotion's bundled FFmpeg and outputs word-level `captions` + `wordTimings` JSON (caches `whisper.cpp` + model inside `template/.whisper-cpp/` on first run).

3. **3D Canvas & Motion (`template/src/components/interactive/ThreeDShowcase.tsx`)** — Powered by `three`, `@react-three/fiber`, `@remotion/three`, and `gsap`:
   - Deterministic, frame-synced `<ThreeCanvas>` showcase (`variant: "device" | "cube" | "torus" | "prism"`).

4. **Math & Formula Overlays (`template/src/components/interactive/MathFormulaOverlay.tsx`)** — Powered by `katex` and `mafs`:
   - Crisp LaTeX equation cards and 2D math visualizations animated with Remotion springs.

5. **Local AI Resolution Upscaler (`scripts/upscale-media.mjs`)** — Powered by `realesrgan-ncnn-vulkan` (zero Python/sudo, auto-downloads binary on first run):
   ```bash
   node scripts/upscale-media.mjs --input=<image-or-video> --scale=2|4 [--project=<name>]
   ```
   Upscales both images (`.png`/`.jpg`/`.webp`) and videos (`.mp4`/`.mov`) locally by 2x or 4x. Use opt-in only when the user requests upscaling/enhancing resolution.

---

## 14. Reference-Based Style Cloning (`analyze-reference-video.mjs`)

When the user provides a reference video file (or URL via `yt-dlp`) and asks to *"edit like this reference"*:

1. **Extract the Reference Blueprint (Pure Node.js + bundled FFmpeg + `sharp`)**:
   ```bash
   node scripts/analyze-reference-video.mjs --input=ref.mp4 --project=<name>
   # Or from a URL (requires yt-dlp installed once on the system):
   node scripts/analyze-reference-video.mjs --url="https://..." --project=<name>
   ```
   Outputs `generated/<name>/reference-blueprint.json` and a shot-by-shot `generated/<name>/VIDEO.md` (REA Video format) with exact shot cut timestamps, Average Shot Length (ASL), `estimatedBpm`, `beatDropsSec`, `pacingProfile`, `suggestedEditStyle`, and keyframe PNGs in `generated/<name>/ref-frames/`.

2. **Inspect Keyframes, Write `STYLE_GUIDE.md` & Clone the Style (REAS Workflow)**:
   - Inspect `generated/<name>/ref-frames/shot_*.png` (contact sheet) using `read_file` and write a detailed `generated/<name>/STYLE_GUIDE.md` documenting: script structure, scene direction, lighting & materials, camera movement, color grade, typography, and audio pacing.
   - Mirror the blueprint's `cuts` durations, `estimatedBpm`, and visual treatment into `generated/<name>/input.json` (or pass `--bpm` & `--style` to `auto-video-edit.mjs`).
   - **Side-by-Side Visual Self-Check & 10s Quick-Demo**: Render a 10s quick-demo still/clip first and compare `generated/<name>/stills/*.png` side-by-side against `generated/<name>/ref-frames/shot_*.png` before committing to a full-length render.

---

## 15. Mode 5: Procedural 3D & Shot-Director Engine (`ThreeDStoryScene.tsx`)

Create zero-cost viral 3D Shorts (*Rick's Clips 3D Stickman*, *Roblox/Blocky Story*, *Vox Geo-Globe*, *3D Studio Explainer*) directly inside Remotion `<ThreeCanvas>` using `type: "three-d-scene"`:
- **`style3d`**: `"stickman"` (procedural 3D stickman with animated talking/gestures), `"blocky"` (Roblox/voxel-style characters & environment), `"globe"` (rotating 3D wireframe Earth + orbital ring), `"studio"` (metallic 3D geometric showcase).
- **`cameraPreset` (Shot Director Language)**: `"establishing"` (wide high-angle reveal), `"orbit"` (smooth arc orbit), `"dolly_in"` (dramatic push-in), `"low_angle"` (heroic upward angle), `"over_shoulder"` (dialogue framing).
- **Co-Star & Captions**: Set `coStar: true` for 2-character 3D dialogue scenes, plus `badge`, `title`, and `narration`/`subtitle` (auto-aligned with `SubtitlePill` + Edge TTS).
- **Universal 3D Human Component (`template/src/components/characters3d/GlbHuman.tsx`)**:
  - `usePreloadGlbHuman("models/Human.glb")` preloads rigged `.glb` humans outside `<ThreeCanvas>` via `delayRender()`.
  - `mode="standard"` renders full PBR materials; `mode="fresnel_mono"` applies a custom GLSL Fresnel Rim-Glow shader (`monoBaseColor` + `monoRimColor`) for the monochromatic glowing silhouette/hologram documentary look.
- **Cinematic Shot Director & Still-to-Film (`skills/shot-director/SKILL.md`, `skills/still-to-film/SKILL.md`)**:
  - Installed from `AustinZ21/cinematic-skills` — read `skills/shot-director/SKILL.md` for 22 camera moves, 9 look-alike camera pairs (pan vs truck, zoom vs dolly), and scene-task cheat sheets before planning complex 3D or still-to-film shots.
- **3D Physics (`@react-three/rapier`)**:
  - Installed in `template/package.json` — wrap 3D meshes in `<Physics>` + `<RigidBody>` inside `@remotion/three` `<ThreeCanvas>` for deterministic-style gravity, collisions, and bouncing objects.
- **3D Cinematic Post-Processing (`postprocessing`, `@react-three/postprocessing`)**:
  - Installed in `template/package.json` — use `<EffectComposer>`, `<Bloom>`, `<DepthOfField>`, and `<Vignette>` inside `<ThreeCanvas>` for Blender-EEVEE-grade glow, bokeh DOF, and filmic tone mapping.
- **244 Pixel-Art Effects (`skills/pixelfx/SKILL.md`, `skills/pixelfx/effects-src/`)**:
  - Installed from `patch-gg/pixelfx` — 244 lightweight code-only pixel-art shaders & Canvas2D effects (fire, water, sparks, explosions, weather) usable in Remotion scenes.
- **Film Style Toolbox (`skills/lemo-opuscar/`)**:
  - Installed from `lemomo-ai/lemo-opuscar` — includes `DIRECTOR.md`, `TECHNIQUE.md`, `MY-STYLES.md`, and skill instructions for code-only film styles without external video models.
