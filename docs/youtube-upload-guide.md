# Beyond Traces — YouTube Video Upload & Publishing Guide (Agent SOP)

> **Best format for AI agents:** Markdown (`.md`). It is compact, unambiguous, easy for both humans and LLMs to scan, and can be referenced directly in any prompt (e.g., `Follow docs/youtube-upload-guide.md for projects/<slug>`).

---

## 1. Channel Reference

| Field | Value |
| :--- | :--- |
| **Channel Name** | Beyond Traces |
| **Handle** | `@beyond.traces` |
| **Channel URL** | `https://www.youtube.com/@beyond.traces` |
| **YouTube Studio** | `https://studio.youtube.com/channel/UCz7fHhIxVox9cbtFOOA-ZZw` |
| **Region / Country** | Bangladesh (`BD`) |
| **Primary Language** | Bangla (`bn`) |
| **Automatic Dubbing** | **Enabled** (English translation metadata recommended on every upload) |
| **Default Category** | Education |
| **Default Visibility** | `Unlisted` (never publish `Public` without explicit user confirmation) |
| **Audience** | `No, it's not made for kids` |
| **Core Pillars** | True Crime & Hacking • Geopolitics & History • Business Scandals • Science, Space & Tech Explainers |
| **Brand Palette** | Obsidian Navy `#080C14` • Amber Gold `#F59E0B` • Icy Cyan `#22D3EE` • Crisp White `#F8FAFC` |

### Recommended Launch Focus (Content Strategy)
To keep early algorithm signals sharp, focus initial uploads on **1–2 core themes** from one track below, then expand once the channel builds traction:

| Track | Primary Themes | Best Visual / Scene Styles |
| :--- | :--- | :--- |
| **Option 1 — Mystery & Investigation** | True Crime & Hacking + Business Scandals / Downfalls | Case file, Stop-motion paper collage, 3D dashboard/charts |
| **Option 2 — Maps & Knowledge** | Geopolitics & History + Science / Tech Explainers | Globe zoom, Flag fill, 3D / X-ray explainers |

---

## 2. Quick-Start Prompt (Copy & Paste)

Use this whenever a new video is ready to upload:

```text
Follow docs/youtube-upload-guide.md step by step to prepare and upload my video from:
- Project folder: <path-to-project>
- Rendered video: <path-to-mp4>
- Target visibility: Unlisted (or Schedule: <date/time> / Public after my approval)

Generate the thumbnail, bilingual SEO metadata, chapters, tags, and pinned comment.
Stop and ask me before setting visibility to Public or publishing.
```

---

## 3. Step-by-Step Agent Workflow

### Phase 1: Pre-Flight Audit
1. Locate and verify the rendered `.mp4` file:
   - Check file size, duration, resolution, and aspect ratio (`16:9` long-form vs `9:16` Shorts).
   - **No burned-in subtitles rule:** Because **Automatic Dubbing is enabled**, keep hardcoded bottom subtitles **OFF** in the rendered MP4 so English auto-dubbed viewers do not see clashing Bangla text. Use separate `.srt` caption files (`captions-bn.srt` and `captions-en.srt`) instead.
   - If the video is **>15 minutes**, remind the user to verify that **Intermediate features** are `Enabled` under *Settings → Channel → Feature eligibility*.
2. Read the project's script / timeline files (e.g., `src/data/timeline.ts`, script `.md`, or scene files) to gather:
   - Accurate topic summary and key facts (do not invent facts or dates).
   - Exact chapter start timestamps in `MM:SS` format starting at `00:00` (minimum 3 chapters, each ≥10 seconds, for long-form videos).
3. Determine the **primary pillar** (True Crime / Geopolitics / Business / Science / Mystery) for playlist assignment and thumbnail mood.

### Phase 2: SEO Packaging & Bilingual Metadata
Create the complete metadata package with strict character limits:

1. **Title Options (3 variants, max 100 chars — aim for 55–75 chars):**
   - Provide **3 high-CTR options** in natural Bangla (or clean Bangla + English keyword hybrid for searchability).
   - Recommend the strongest single pick and briefly state why.
   - Avoid clickbait that isn't paid off in the first 30 seconds.

2. **Description (max 5,000 chars — first 2 lines are critical for search/fold):**
   ```text
   <1–2 sentence curiosity-driven hook summarizing the mystery/story in Bangla>

   📌 এই ভিডিওতে যা যা আছে:
   00:00 <Chapter 1>
   MM:SS <Chapter 2>
   MM:SS <Chapter 3>
   ...

   🔔 নতুন ডকুমেন্টারি ও এক্সপ্লেইনার ভিডিও পেতে সাবস্ক্রাইব করুন:
   https://www.youtube.com/@beyond.traces

   ---
   <2–3 sentence English summary for international & auto-dubbed viewers.>

   Disclaimer: This video is created for educational, analytical, and storytelling purposes based on publicly available research and historical records.

   #BeyondTraces #<PrimaryTopic> #<SecondaryTopic> #BanglaDocumentary
   ```
   - Keep hashtags to **3–5 maximum** (YouTube ignores all hashtags if there are >60, and more than 5 clutters the UI).

3. **Tags (total ≤500 chars):**
   - Mix Bangla and English search terms: `Beyond Traces`, exact topic names, historical/entity keywords, `bangla documentary`, `বাংলা ডকুমেন্টারি`, plus pillar tags (e.g., `geopolitics bangla`, `history bangla`, `true crime bangla`, `science explainer bangla`).

4. **English Translation Metadata (for Automatic Dubbing viewers):**
   - Prepare an **English Title** (≤100 chars) and **English Description** (matching chapters in English) to add under *Languages → Add language → English*.

5. **Pinned Comment Draft:**
   - One engaging, open-ended question in Bangla that invites viewer discussion/comments to boost early engagement.

6. **Playlist Suggestion:**
   - Suggest the matching series playlist (create it if it doesn't exist yet):
     - *True Crime & Cyber Mysteries*
     - *Geopolitics & Forgotten History*
     - *Business Downfalls & Scandals*
     - *Science, Space & Tech Explainers*

### Phase 3: Thumbnail Creation (Long-Form 16:9)
- Dimensions: **1280×720** (`.jpg`, under **2 MB**).
- Style guidelines matching `Beyond Traces`:
  - High-contrast dark base (`#080C14` obsidian navy / charcoal) with **Amber Gold (`#F59E0B`)** and/or **Icy Cyan (`#22D3EE`)** focal accents.
  - **One clear focal subject** (map zoom, redacted case file, object silhouette, glowing chart, etc.).
  - **Maximum 2–4 bold words** — never repeat the full video title on the thumbnail.
  - Must remain readable at tiny mobile preview size (~160px wide).
- Save to: `projects/<slug>/upload/thumbnail.jpg` (and optionally a variant if A/B testing is planned).

### Phase 4: Save Local Upload Package
Write all prepared assets into a single folder inside the project:

```text
projects/<slug>/upload/
├── metadata.md       # All titles, descriptions, chapters, tags, English translation, pinned comment
├── thumbnail.jpg     # Final 1280×720 (<2 MB) thumbnail
├── captions-bn.srt   # Synced Bangla closed captions (preferred over burned-in subtitles)
└── captions-en.srt   # Synced English closed captions (for international & auto-dubbed viewers)
```

Present the **recommended Title, Thumbnail preview, Chapters, and English translation** to the user for quick approval before touching YouTube Studio.

### Phase 5: YouTube Studio Upload & Metadata Entry

#### Option A — Zero-Human-Touch Script (`scripts/yt-upload.mjs`, Recommended)
Uses an **isolated Chrome profile** (`~/.chrome-beyond-traces`, separate from your personal browser) so you never have to drag-and-drop `.mp4`, `thumbnail.jpg`, or `.srt` files manually:
1. **One-time setup per PC:** Run `node scripts/yt-upload.mjs --init-profile`, sign in to `@beyond.traces` YouTube Studio once, then close the browser window.
2. **Generate `projects/<slug>/upload/upload-config.json`** (containing `videoPath`, `thumbnailPath`, `captionsBnPath`, `captionsEnPath`, `title`, `description`, `tags`, `playlist`, `visibility` = `Unlisted` or `Scheduled`, and `englishTranslation`).
3. **Validate & upload in one command:**
   ```bash
   node scripts/yt-upload.mjs --config=projects/<slug>/upload/upload-config.json --dry-run
   node scripts/yt-upload.mjs --config=projects/<slug>/upload/upload-config.json
   ```
4. **Second-pass Auto-Dub fix (once `English (United States)` appears):**
   ```bash
   node scripts/yt-upload.mjs --fix-us-dub=<videoId> --config=projects/<slug>/upload/upload-config.json
   ```

#### Option B — Browser Agent Fallback (Manual File Drops)
> **Important Tool Limit:** Built-in browser automation cannot select local files outside its allowed sandbox roots. Handle this smoothly:

1. Ensure Chrome remote debugging is connected (`chrome://inspect/#remote-debugging`).
2. Open **YouTube Studio** (`https://studio.youtube.com/channel/UCz7fHhIxVox9cbtFOOA-ZZw`) → click **Create → Upload videos**.
3. **Pause for the 5-second user step (two-step drop):**
   - First ask the user to drag-and-drop **only** the video file (`<path-to-mp4>`) into the **Upload videos** modal.
   - Once the **Details** screen opens, upload `projects/<slug>/upload/thumbnail.jpg` into **Thumbnail → Upload file**.
4. Once the user confirms upload has started, the agent completes **every remaining field**:
   - **Title:** Set approved title.
   - **Description:** Paste full Bangla + chapters + English summary + disclaimer + hashtags.
   - **Playlist:** Add to the matching playlist (create if missing). *Note: new playlists default to `Public` visibility even when the video is saved as `Unlisted`.*
   - **Audience:** Select **`No, it's not made for kids`**.
   - **Show more:**
     - **Altered / synthetic content:** Disclose honestly **only if** realistic AI-generated visuals/voices depict real people/events that viewers could mistake for real footage (stylized 2D/3D/map explainers normally select **No**).
     - **Tags:** **Clear/replace** any pre-filled channel upload-default tags before pasting all approved tags (`≤500` chars).
     - **Language:** Verify **Video language = `Bangla`** *(current YouTube Studio Details UI no longer has a separate Title & description language dropdown — translations are managed in the **Languages** tab)*.
     - **Category:** Verify **`Education`**.
     - **Comments:** Leave ON (Basic moderation).
   - **Video elements:** Add **End screen** (best for viewer / subscribe) and optional **Info card** if related videos exist.
   - **Visibility:** Set to **`Unlisted`** by default (or the exact **Schedule** time requested by the user). **Never select `Public` without explicit approval.**
   - Click **Save** and wait for confirmation toast.
5. **Post-save Languages & Subtitles tab (Recommended):**
   - Open `https://studio.youtube.com/video/<id>/translations` (**Languages** tab) → **Add language → English** → add the English **Title & Description** translation and publish.
   - **Manual `.srt` upload (user step):** Browser automation cannot select local `.srt` files directly — open **Upload manual → With timing → Continue** (under **Video language: Bangla**) and **Add subtitles → Upload file → With timing → Continue** (under **English**), and print the exact `.srt` paths. **Important:** YouTube saves uploaded `.srt` files as an **unpublished draft** first — always verify the cues & timestamps inside the editor match the target video's duration (especially on Shorts, so a long-form `.srt` isn't picked by mistake), then click **Publish**.
   - **Automatic Dubbing (Second-Pass Check):** YouTube notes that automatic translation/dubbing begins **only after** captions are generated (or uploaded), and advises reviewing the dubbed voice once ready. Once Bangla `.srt` is published (on **both Long-form and Shorts**), YouTube auto-creates an **`English (United States)`** row (`Auto-dubbed` audio plus auto-translated title and duplicated description) alongside your manual `English` row — **always do a second pass on `/translations` to overwrite the auto-translated wording** in `English (United States)` with your polished English title & description and click **Update**. Confirm status under the **Audio** column on `/translations` *(the player's **⚙️ Settings → Audio track** option may take a few minutes to propagate after switching to `Public`)*.

### Phase 6: Final Verification & Report
Before finishing, double-check and report to the user:
- [ ] Video URL (Unlisted / Scheduled / Public)
- [ ] Title, Description, Chapters, Tags saved & persisted
- [ ] Thumbnail uploaded & visible
- [ ] Playlist assigned
- [ ] Audience = `Not made for kids`
- [ ] Video language = `Bangla` (and English translation published under `/translations`)
- [ ] Separate `captions-bn.srt` & `captions-en.srt` uploaded (optional manual user step; no burned-in subtitles clashing with auto-dub)
- [ ] Automatic dubbing status checked (generated after captions exist)
- [ ] Pinned comment posted & pinned once switched to `Public` (report comment permalink)
- [ ] **Update Section 4 (`Current Queue & Recommended Next Slot`)** with the newly uploaded video/Shorts URLs and roll the next target date forward to the following **Friday, 8:00 PM BST**

### YouTube Shorts Teaser Workflow (`9:16`, 30–50s)
When creating **2–3 Shorts teasers** from a long-form episode:
- **Package layout:** Render `1080×1920` (`30fps`) MP4s into `projects/<slug>/out/shorts/` and save `metadata.md` + per-Short `*-bn.srt` / `*-en.srt` into `projects/<slug>/upload/shorts/` (keep burned-in bottom subtitles **OFF** for Auto-Dubbing compatibility).
- **Studio differences vs. Long-form:** Shorts do **not** require a custom `thumbnail.jpg` upload, End screen, or Info cards in Studio — include `#Shorts` in the title, assign to the same series playlist, and attach the main episode under **Video elements → Related video**.
- **Translations & `.srt`:** Follow the same `/translations` workflow (`English` Title/Description + Bangla & English `.srt` **Publish** + `English (United States)` second-pass check).
- **Scheduling rule:** Schedule Shorts on **Sunday, Tuesday, or Wednesday (8:00 PM BST)** — **keep Friday reserved exclusively for Long-form** episodes.

---

## 4. Publishing Schedule (Bangladesh `UTC+6` + Global Auto-Dub)

| Format | Frequency | Best Days | Best Publish Time (`BST / UTC+6`) |
| :--- | :--- | :--- | :--- |
| **Long-form (4–10 min)** | **1 / week** (up to 2 once workflow is fast) | **Friday** *(top choice)*, Tuesday, or Thursday | **7:00 PM – 9:00 PM BST** *(peak BD evening + Europe/UK morning–midday)* |
| **YouTube Shorts (30–50s)** | **2–3 teasers / episode** | Sunday, Tuesday, or Wednesday *(keep Friday free for Long-form)* | **7:00 PM – 9:00 PM BST** *(link back via *Related video*)* |

- **Upload buffer rule:** Always upload as **`Unlisted` or `Scheduled` 2–4 hours before publish** (e.g., by `4:00 PM BST` for an `8:00 PM BST` launch) so HD processing, copyright checks, Bangla captions, and **`English (United States)` auto-dubbing** finish before viewers arrive.
- **Data check:** After 4–6 uploads, review *YouTube Studio → Analytics → Audience → "When your viewers are on YouTube"* and fine-tune to the darkest purple bars.

### Current Queue & Recommended Next Slot
- **Episode #1 (Live):** *Ferdinandea Island* — https://youtu.be/Rcf_2CEtb30
  - Short 1 (`Wed, Dec 16 · 8:00 PM BST`): https://youtube.com/shorts/3EdfvWrK2jI
  - Short 2 (`Fri, Dec 18 · 8:00 PM BST`): https://youtube.com/shorts/VRFZfAkcMks
  - Short 3 (`Sun, Dec 20 · 8:00 PM BST`): https://youtube.com/shorts/KQkXLp32HIs
- **Dec 25 Slot (User Planned):** Reserved for separate video on **Friday, Dec 25, 2026 · 8:00 PM BST**
- **Undersea Cables Documentary (Scheduled):** *What Happens If ALL Undersea Internet Cables Snap at Once?* (`projects/undersea-cables-doc`) — https://youtu.be/ljRvRaxQ-tI (`Scheduled: Friday, Jan 1, 2027 · 8:00 PM BST`)
  - Short 1 (`Sun, Jan 3, 2027 · 8:00 PM BST`): https://youtube.com/shorts/KVWRqE9TFL0
  - Short 2 (`Tue, Jan 5, 2027 · 8:00 PM BST`): https://youtube.com/shorts/_E2txRHskk4
  - Short 3 (`Wed, Jan 6, 2027 · 8:00 PM BST`): https://youtube.com/shorts/9uA3xaYeDvo
- **Recommended Next Full Video Slot:** **Friday, Jan 8, 2027 · 8:00 PM BST** *(upload & schedule by `4:00 PM BST`)* — locks in the weekly **every Friday, 8:00 PM BST** anchor after the Jan 1 release.
- **Pillar focus:** Keep the next 1–2 uploads inside *Geopolitics & Forgotten History* or *Science, Space & Tech Explainers* so YouTube locks in the channel's core audience.

---

## 5. Safety & Troubleshooting Rules

- **Never delete videos** or change channel Name/Handle without explicit user confirmation.
- **Never set a video to `Public`** on the first pass — default to `Unlisted` so the user can review playback, captions, dubbing, and thumbnail on the watch page first.
- **Browser connection error (`ECONNREFUSED 127.0.0.1:9222`):** Ask the user to keep Chrome open and enable remote debugging at `chrome://inspect/#remote-debugging`.
- **File upload blocked by sandbox:** Never try to bypass the restriction; simply leave the YouTube Studio upload dialog open and print the exact `.mp4` and `thumbnail.jpg` paths for a quick drag-and-drop.
- **Duplicate/stale drafts:** Warn the user before discarding anything.
