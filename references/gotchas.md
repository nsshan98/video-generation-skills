# Gotchas: আগে ঘটে যাওয়া সমস্যা, যাতে আবার না ঘটে

**নিয়ম:** এই ফাইল থেকে কোনো gotcha মোছা যাবে না। কোনো বাগ ঠিক করলে সেটার জন্য এখানে নতুন লাইন যোগ করতে হবে (লক্ষণ, কারণ, নিয়ম)। কোনো gotcha পুরোনো হয়ে গেলে মুছো না, `[RETIRED: কারণ]` লিখে রাখো।

**Check কলামের অর্থ:** `AUTO` = স্ক্রিপ্ট ধরতে পারে, `STILL` = still ছবি দেখে ধরতে হয়, `RULE` = শুধু নিয়ম মেনে চলা।

## A. মূল ২২টা (আগের SKILL.md থেকে অবিকল ফেরত)

| # | নাম | নিয়ম | Check |
|---|---|---|---|
| 1 | Ghost Subtitles | পুরোনো বা স্থির ফাইল থেকে timestamp পড়বে না। সাবটাইটেল সবসময় বর্তমান scene-এর narration আর duration থেকে বের করো। | RULE |
| 2 | Duplicate Text Collision | speech bubble বা পর্দা-জোড়া মাঝের কার্ড চালু থাকলে নিচের caption pill লুকিয়ে ফেলো। | STILL |
| 3 | Bald Crescent Hairline | avatar-এর চুলের জ্যামিতিতে নিরেট skull cap রাখো, যাতে কপালের ওপরের টাক-রেখা দেখা না যায়। | STILL |
| 4 | Generic / Unrelated Icons | বিশেষ বিষয়ে (courier COD, ফিটনেস সরঞ্জাম, সাইবার নিরাপত্তা) অপ্রাসঙ্গিক দোকানের আইকন ফেরত ব্যবহার করবে না। বিষয়ের জন্য আলাদা SVG বানাও। | STILL |
| 5 | Mismatched Backgrounds | স্ক্রিপ্টে জিম, দোকান বা গ্রামের কথা থাকলে ডিফল্টে অফিস-স্কাইস্ক্র্যাপার দেবে না। | STILL |
| 6 | Clone Face Syndrome | একাধিক চরিত্রে একই মুখ বা চশমা নকল করবে না। বয়স, মুখের গড়ন ও পোশাক আলাদা করো। | STILL |
| 7 | Continuous Screen Shakes | কাঁপুনি ১.০ থেকে ১.২ সেকেন্ডের (৩০ থেকে ৩৬ ফ্রেম) মধ্যে স্পষ্টভাবে কমে থামবে। পুরো scene জুড়ে কাঁপতে দেবে না। | STILL |
| 8 | Dual Mouth Flapping | দুই চরিত্রের সংলাপে শুধু বক্তা মুখ নাড়বে (`isSpeaking: true`), শ্রোতার মুখ বন্ধ। | STILL |
| 9 | Narrator Mouth Flapping | তৃতীয় পুরুষের narrator কথা বললে পর্দার সব চরিত্রের মুখ বন্ধ থাকবে। | STILL |
| 10 | Dialogue Role Mixup | কর্মচারীর সংলাপ গ্রাহকের avatar-কে দেবে না। বক্তা বদলালে ক্যামেরার কোণ বদলাও। | RULE |
| 11 | Terminal Render Confusion | CLI render ব্রাউজারের ডাউনলোড বারে দেখায় না। সমাপ্ত MP4 সবসময় একটা দেখা যায় এমন জায়গায় রাখো (`generated/<name>/` আর ব্যবহারকারী চাইলে `~/Downloads`)। | RULE |
| 12 | One-off Script Sprawl | এলোমেলো ad-hoc `.mjs` স্ক্রিপ্ট বানাবে না। সবসময় `scripts/build-story-timeline.mjs` ব্যবহার করো। দরকারি component না থাকলে নতুন reusable component বানিয়ে `template/src/knownTypes.json`-এ নিবন্ধন করো। | RULE |
| 13 | Dual Aspect Ratio Single Timeline | ৯:১৬ ও ১৬:৯ দুটোই `Root.tsx`-এ আগে থেকে নিবন্ধিত। component-গুলো `width > height` দেখে নিজে মানিয়ে নেয়। | RULE |
| 14 | Frozen Outro Card Trap | ৪০ সেকেন্ডের একটানা outro কার্ড ভেঙে ৩টা দ্রুত beat করো (উপলব্ধি, সারাংশ, CTA)। | RULE |
| 15 | Seated Character Bobbing | টেবিলে বা চেয়ারে বসা চরিত্রের `breathY = 0`, নইলে কুশনে লাফাবে। | STILL |
| 16 | Stiff Cutout Appearance | হাঁটার সময় পায়ের দোল (±২০°) আর উল্টো দিকে হাতের স্বাভাবিক দোলা দাও। | STILL |
| 17 | Overlay Collisions with Subtitles | মাঝের কার্ড `top: 360` থেকে `top: 1040`-এর মধ্যে থাকবে। নিচের সাবটাইটেল-অঞ্চল (`bottom: 0` থেকে `260px`) ঢাকবে না। | AUTO (নিচের lint) |
| 18 | Sudden BGM Jumps | BGM ducking-এ সবসময় মসৃণ linear বা বাঁকা volume envelope ব্যবহার করো। | RULE |
| 19 | Over-Zooming on Cuts | scene বদলালে ক্যামেরার scale আগে ১০০%-এ ফিরিয়ে তারপর micro-zoom দাও। | STILL |
| 20 | Caption Widows | শেষের শব্দ ও যতিচিহ্নে `whiteSpace: "nowrap"` নিশ্চিত করো। | AUTO (নিচের lint) |
| 21 | Zero Wall-Clock Animations | `Date.now()`, `setTimeout`, `setInterval`, CSS `@keyframes` নিষিদ্ধ। সব সময় `useCurrentFrame()`, `interpolate()`, `spring()` দিয়ে চলবে। | AUTO (নিচের lint) |
| 22 | Tabular Numbers for Metrics | কাউন্টার ও চার্টে `fontVariantNumeric: "tabular-nums"` দাও, নইলে সংখ্যা বদলাতে লেআউট কাঁপে। | AUTO (নিচের lint) |

## B. এই পর্যালোচনায় নতুন পাওয়া (আগে ছিল না)

| # | নাম | লক্ষণ, কারণ | নিয়ম | Check |
|---|---|---|---|---|
| 23 | Text-Card Fallback | কোনো keyword না মিললে পর্দায় "স্টেপ #N" আর বাক্যটাই একটা কার্ডে দেখাত। ছবি ধারণা বোঝাত না, প্রায় নড়তও না। | ধারণা আগে। ছবি narration-এর পুনরাবৃত্তি হবে না। `dynamic_action` শেষ উপায়, তাতেও ≥৩টা নড়াচড়া। | AUTO (`motion-check`) |
| 24 | Silent Blank Prop | ভুল `prop.type` দিলে renderer `return null` করত, পর্দা ফাঁকা অথচ কোনো error নয়। | `build-story-timeline.mjs` `prop.type` ও `mgType` দুটোই `knownTypes.json`-এর সঙ্গে মেলাবে। ফাইল না থাকলে থামবে, চুপচাপ বাদ দেবে না। | AUTO |
| 25 | English Sentence Merge | analyzer-এর splitter শুধু `। ! ? \n` দেখত, `.` নয়। ৬টা ইংরেজি বাক্য ২টা beat হয়ে কথা মাঝপথে কাটত। | বাক্য ভাঙতে `.` ধরো (সংক্ষিপ্ত রূপ ও দশমিক বাদে)। কোনো beat বাক্যের মাঝখানে কাটবে না, কোনো শব্দ হারাবে না। | AUTO (শব্দ-সংখ্যা মেলানো) |
| 26 | Invented Data | flow diagram-এ "Input/Process/Output", চার্টে "Key Metric 25/58/94": স্ক্রিপ্ট থেকে নয়, বানানো। | diagram ও chart-এর লেবেল ও সংখ্যা স্ক্রিপ্টের আসল শব্দ ও সংখ্যা থেকে নাও। না পেলে চার্ট ব্যবহারই করবে না। | RULE |
| 27 | Single-Type Monotony | বাংলা promo-তে ৭টা scene-ই `apple_hero` + শুধু লেখা। | পরপর ২টার বেশি scene একই `mgType` হবে না। প্রতি ৩টা scene-এ অন্তত ১টায় লেখা ছাড়া অন্য ভিজ্যুয়াল (ফোন, চার্ট, কাউন্টার, diagram)। | AUTO |
| 28 | Missing Player Media | web player-এ `publicDir: false` ছিল, তাই `staticFile()`-এর অডিও ও ছবি লোড হয় না, preview নীরব। | player-এ `template/public` ও `generated/` সার্ভ করো (বা build-এ কপি করো)। preview খুলে শব্দ আছে কিনা দেখো। | STILL |
| 29 | Unlisted Dependency | `@remotion/player` `package.json`-এ নেই, অন্য প্যাকেজের সূত্রে চলছিল। | যা import করো তা `dependencies`-এ রাখো, `remotion` সংস্করণের সঙ্গে মিলিয়ে (4.0.539)। | AUTO |
| 30 | Dead Prop | `SceneBackground`-এ `ambient` prop আছে, কিন্তু `AnimatedStoryScene` সেটা পাঠায় না, তাই scene-এ বন্ধ করা যায় না। | নতুন prop যোগ করলে caller থেকে আসল মান পাঠাও আর বন্ধ করে পরীক্ষা করো। | RULE |
| 31 | Too-Faint Ambient | ব্যাকগ্রাউন্ডের আলো opacity ০.১, 2% motion-check পার করার মতো নয়। | ambient-কে motion গণনার ভরসা বানাবে না। scene-এর আসল বিষয়বস্তুতে ≥৩টা নড়াচড়া চাই। | AUTO |
| 32 | ESM-only Library | `pixelmatch ^8` শুধু ESM, Node 22.12-এর নিচে `require` ব্যর্থ। | `motion-check` ESM `import` দিয়ে লেখো, অথবা SKILL.md-এ Node ≥ 22.12 লেখো। | AUTO |
| 33 | Demo Orphans | demo ফাইল সরানোর পর কোনো Composition-এ নিবন্ধিত নেই, ফলে render করা যায় না। | `DEMOS=1` ফ্ল্যাগে `Root.tsx`-এ নিবন্ধন রাখো। | RULE |

## C. gotcha-lint স্ক্রিপ্ট (Antigravity-কে দিন)

`scripts/gotcha-lint.mjs` বানাও, যা `template/src/**/*.tsx` পড়ে এগুলো ধরবে এবং না মিললে exit 1 দেবে:

1. **#21:** `Date.now`, `setTimeout`, `setInterval`, `requestAnimationFrame`, `@keyframes`, CSS `animation:` (এবং `src/demos`, `node_modules` বাদ)।
2. **#22:** `CountUpNumber` ও chart component-এ `tabular-nums` নেই।
3. **#20:** `SubtitlePill`-এ `nowrap` নেই।
4. **#17:** কার্ড component-এ `top:` মান ৩৬০-এর নিচে বা ১০৪০-এর ওপরে।
5. **#24:** `examples/*.json` ও `generated/*/input.json`-এর প্রতিটি `prop.type` ও `mgType` `knownTypes.json`-এ আছে কিনা।
6. **#27:** পরপর ২টার বেশি scene একই `mgType`।
7. **#29:** `template/src` ও `template/player`-এ import করা প্রতিটি প্যাকেজ `package.json`-এ আছে কিনা।

`SKILL.md`-এর Hard Rules-এ লাইন যোগ করো: "রেন্ডারের আগে `node scripts/gotcha-lint.mjs` ও `node scripts/motion-check.mjs` দুটোই পাস করতে হবে।"

## D. রক্ষণাবেক্ষণ নিয়ম (এটাই আসল সুরক্ষা)

- প্রতিটি বাগ-ফিক্সের পর এই ফাইলে একটা লাইন যোগ করো: **লক্ষণ, কারণ, নিয়ম, check কীভাবে**।
- SKILL.md ছোট রাখতে চাইলে সরানো যাবে শুধু **ব্যাখ্যা**, **নিয়ম** নয়। gotcha-র নিয়মগুলো এই ফাইলে পুরো থাকবে, আর SKILL.md-এ একটা লিংক ও "রেন্ডারের আগে এই ফাইল পড়ো" লাইন থাকবে।
- কোনো মোছার কাজ করার আগে `archive/`-এ সরাও, মুছো না।

| 34 | Docs values invented instead of extracted from code | Extract from `enums.json` / `propFields.json` | `scripts/check-docs.mjs` |
| 35 | Analyzer emits types the renderer does not know | Only emit types in `knownTypes.json` | `scripts/test-analyzer.py` + `build-story-timeline.mjs` |
| 36 | Props passed with field names the renderer does not read | Validate against `propFields.json` | `scripts/build-story-timeline.mjs` |
| 37 | Random character generated from an unknown id | Require preset id or `characterSeed: true` | `scripts/build-story-timeline.mjs` |
| 38 | `motion-check` passes with default/fallback content | Inspect `contact.png` visually | `scripts/motion-check.mjs` + visual review |
| 39 | Test passes because it skips end-to-end pipeline | Run full builder + check in tests | `scripts/test-analyzer.py` + `npm run check` |
| 40 | Hard-coded product demo component used for another product | Use `bentoShowcase` or `appScreen` | `scripts/build-story-timeline.mjs` (`demoComponents.json`) |
| 41 | Title duplicated between scene and overlay | Show title once per scene | `scripts/build-story-timeline.mjs` |
| 42 | Phone component with no screenshot renders nothing useful | Provide `imageSrc` or use `appScreen` | `scripts/build-story-timeline.mjs` |
| 43 | Video duration overshoots plan | Budget narration length & TTS `--rate` | `scripts/tts-engine.mjs` |
| 44 | Reviewing only stills, not frames from final MP4 | Run `review-video.mjs` on rendered MP4 | `scripts/review-video.mjs` |
