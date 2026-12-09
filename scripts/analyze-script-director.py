#!/usr/bin/env python3
"""
Universal Script-to-Storyboard AI Director (v5.0 - Micro-Beat Engine)
=====================================================================
Transforms raw scripts into fast-paced, hyper-interactive visual storyboards
following the "ML Bhaiya / Vox / Fireship" cadence:
1. Sentence-level Micro-Beats (Strict 2.5s - 5.0s per beat, ZERO static dead air)
2. Literal Word-Synchronized Visual Metaphors (Browser search, mobile API, file flight, Swagger, etc.)
3. Procedural Characters with Badges (রাফি, সাকিব, আপনি) + Corner Mascot Robot
4. Event-Driven Reveal (Dialog bubbles, thought callouts, pill badges, and progress fills)
5. Supports both 16:9 Landscape (1280x720) and 9:16 Vertical (1080x1920)

Usage:
  python3 scripts/analyze-script-director.py --script=scripts/my-script.txt --out=scripts/my-input.json --orientation=landscape
"""

import json
import re
import sys
import random
import hashlib
import argparse

# =============================================================================
# COMBINATORIAL VARIETY PALETTES, TRANSITIONS & AVATAR MIXERS (ZERO SLOW SHADERS)
# =============================================================================
VARIETY_PALETTES = {
    "emerald_obsidian": {
        "accent": "#25D366",
        "secondary": "#A3E635",
        "bgGradient": "radial-gradient(circle at 50% 35%, rgba(37, 211, 102, 0.16) 0%, #050A07 72%)",
        "bgTheme": "tech_dot_grid",
    },
    "cyber_cyan": {
        "accent": "#38BDF8",
        "secondary": "#22D3EE",
        "bgGradient": "radial-gradient(circle at 50% 30%, rgba(56, 189, 248, 0.16) 0%, #090E17 72%)",
        "bgTheme": "tech_dot_grid",
    },
    "electric_violet": {
        "accent": "#A78BFA",
        "secondary": "#F472B6",
        "bgGradient": "radial-gradient(circle at 50% 30%, rgba(167, 139, 250, 0.18) 0%, #090714 72%)",
        "bgTheme": "dark_conflict",
    },
    "amber_gold": {
        "accent": "#F59E0B",
        "secondary": "#FACC15",
        "bgGradient": "radial-gradient(circle at 50% 30%, rgba(245, 158, 11, 0.16) 0%, #0C0A06 72%)",
        "bgTheme": "golden_sunrise",
    },
    "mint_coral": {
        "accent": "#10B981",
        "secondary": "#FB7185",
        "bgGradient": "radial-gradient(circle at 50% 30%, rgba(16, 185, 129, 0.16) 0%, #07110E 72%)",
        "bgTheme": "tech_dot_grid",
    },
}

FAST_TRANSITIONS = [
    {"type": "slide", "direction": "from-right", "durationFrames": 12},
    {"type": "wipe", "direction": "from-left", "durationFrames": 12},
    {"type": "slide", "direction": "from-left", "durationFrames": 12},
    {"type": "flip", "direction": "from-right", "durationFrames": 12},
    {"type": "wipe", "direction": "from-bottom", "durationFrames": 12},
    {"type": "fade", "durationFrames": 12},
]

KINETIC_STYLES = ["typewriter", "blur_snap", "3d_flip", "stagger_wave"]
CAMERA_PRESETS = ["2.5d_tilt", "dolly_zoom", "float_perspective", "hero_reveal"]
CHARACTER_HAIR_PALETTE = ["#0F172A", "#27272A", "#451A03", "#1E293B", "#312E81"]
CHARACTER_SHIRT_PALETTE = ["#22C55E", "#38BDF8", "#F59E0B", "#EC4899", "#8B5CF6", "#14B8A6"]

def infer_archetype_and_mood(raw_text, explicit_mode="auto"):
    t = raw_text.lower()
    if explicit_mode != "auto":
        mode = explicit_mode
    elif any(k in t for k in ["website", "browser", "url", "sign in", "otp", "dashboard", "portal", "saas"]):
        mode = "web_demo"
    elif any(k in t for k in ["play store", "app store", "download", "apple", "launch", "promo", "gym"]):
        mode = "promo"
    elif any(k in t for k in ["api", "fastapi", "pipeline", "architecture", "benchmark", "code", "hack"]):
        mode = "tech"
    else:
        mode = "story"

    if any(k in t for k in ["gym", "fitness", "workout", "lift", "stronger"]):
        mood = "fitness"
    elif mode == "web_demo":
        mood = "web_demo"
    elif mode == "promo":
        mood = "apple_launch"
    elif any(k in t for k in ["hack", "leak", "police", "threat"]):
        mood = "cinematic"
    elif mode == "tech":
        mood = "explainer"
    else:
        mood = "story"
    return mode, mood

# =============================================================================
# ACTION METAPHOR PATTERNS
# =============================================================================
METAPHOR_PATTERNS = [
    # 1. Card Progress Fit (Model testing, CV/Resume match, score)
    (
        ["জব ফিট", "মডেল বানাল", "মডেল বানিয়েছে", "প্রজেক্ট বানাল", "ফিট", "মডেল তৈরি", "job fit", "model fit", "progress"],
        {
            "prop": {"type": "card_progress_fit", "fitTitle": "Job-এ কতটা Fit?", "progressPercent": 82},
            "character": "rafi",
            "characterBadge": "রাফি",
            "characterPose": "using_computer",
            "characterPosition": "left",
            "bg": "tech_dot_grid",
        }
    ),
    # 2. File Transfer Flight (Sending file across from Rafi to Sakib)
    (
        ["মডেল পাঠায়", "ফাইল পাঠাল", "ফাইল পাঠিয়ে", "পাঠাল", "পাঠিয়ে দিল", "পাঠিয়ে দিলো", "ফাইল ট্রান্সফার", "model.ipynb", "ফাইলটা পাঠাল"],
        {
            "prop": {"type": "file_transfer_flight", "fileName": "model.ipynb"},
            "character": "rafi",
            "characterBadge": "রাফি",
            "characterPose": "pointing",
            "characterPosition": "left",
            "secondaryCharacter": "customer",
            "secondaryBadge": "সাকিব",
            "secondaryPose": "shocked",
            "secondaryPosition": "right",
            "bg": "tech_dot_grid",
        }
    ),
    # 3. Daraz E-Commerce & Chrome Network Tab
    (
        ["দারাজ", "daraz", "সার্চ", "নেটওয়ার্ক", "নেটওয়ার্ক", "network tab", "browser", "ওয়েবসাইট", "fetch", "xhr", "হেডফোন"],
        {
            "prop": {"type": "daraz_browser_network", "browserUrl": "daraz.com.bd", "searchQuery": "Headphone"},
            "character": "none",
            "bg": "tech_dot_grid",
        }
    ),
    # 4. Restaurant Waiter & Kitchen API Analogy
    (
        ["রেস্টুরেন্ট", "রেস্তোরাঁ", "ওয়েটার", "ওয়েটার", "কিচেন", "রান্নাঘর", "অর্ডার", "খাবার", "টেবিল", "restaurant", "kitchen", "waiter"],
        {
            "prop": {"type": "restaurant_api_analogy", "restaurantCustomer": "আপনি (User)", "kitchenLabel": "KITCHEN (Backend)"},
            "character": "woman",
            "characterBadge": "আপনি",
            "characterPose": "sitting_desk",
            "characterPosition": "left",
            "bg": "tech_dot_grid",
        }
    ),
    # 5. Smartphone App Request to API Server with JSON Response
    (
        ["স্মার্টফোন", "মোবাইল অ্যাপ", "json", "এপিআই ডাক", "রিকোয়েস্ট", "রেসপন্স", "api", "job portal", "score", "endpoint"],
        {
            "prop": {"type": "smartphone_api_json", "apiEndpoint": "https://api.rafi.dev/score"},
            "character": "none",
            "bg": "tech_dot_grid",
        }
    ),
    # 6. FastAPI 4 Pillars & Swagger Docs
    (
        ["fastapi", "ফাস্টএপিআই", "সোয়েগার", "swagger", "ডকুমেন্টেশন", "validation", "async", "দ্রুততম", "docs"],
        {
            "prop": {"type": "fastapi_pillars_swagger"},
            "character": "none",
            "bg": "tech_dot_grid",
        }
    ),
    # 7. Punchline Freeze / Question Dilemma
    (
        ["উত্তর জানে না", "কীভাবে বসাব", "কিন্তু কীভাবে", "সমস্যাটা আসলে কোথায়", "চ্যালেঞ্জ", "প্রশ্ন হলো", "বিভ্রান্ত", "উত্তর খোঁজা"],
        {
            "prop": {"type": "punchline_freeze"},
            "character": "rafi",
            "characterBadge": "রাফি",
            "characterPose": "thinking",
            "characterPosition": "left",
            "secondaryCharacter": "customer",
            "secondaryBadge": "সাকিব",
            "secondaryPose": "thinking",
            "secondaryPosition": "right",
            "bg": "tech_dot_grid",
        }
    ),
    # 8. Fire TV Stick / Hardware Hack
    (
        ["ফায়ার টিভি", "ফায়ার টিভি", "fire stick", "fire tv", "টিভির পেছনে", "টিভি রিমোট", "রিমোট দিয়ে", "plug", "hdmi"],
        {
            "prop": {"type": "tv_firestick_setup"},
            "character": "none",
            "bg": "home_study",
            "lightingMood": "warm_golden",
            "cameraMotion": "slow_push",
        }
    ),
    # 9. Slack / Chat Threat & Ransom
    (
        ["স্ল্যাক", "slack", "হুমকি", "চব্বিশ ঘণ্টা", "২৪ ঘণ্টা", "চব্বিশ ঘন্টার", "ransom", "threat", "ultimatum"],
        {
            "prop": {"type": "chat_app_threat"},
            "character": "none",
            "bg": "dark_conflict",
            "lightingMood": "tense_red",
            "cameraMotion": "slow_push",
        }
    ),
    # 10. Live Hacker Terminal / Cyber Intrusion
    (
        ["টার্মিনাল", "কোডিং", "হ্যাক", "সিস্টেম ব্রেক", "hack", "terminal", "source code"],
        {
            "prop": {"type": "hacker_terminal_live"},
            "character": "none",
            "bg": "dark_conflict",
            "lightingMood": "tense_red",
            "cameraMotion": "slow_push",
        }
    ),
    # 11. Leaked Media Grid
    (
        ["লিক", "ভিডিও লিক", "প্রকাশ্যে ঘুরছে", "ভাইরাল", "leak", "leaked", "৯০টি", "আনরিলিজড"],
        {
            "prop": {"type": "leaked_media_grid"},
            "character": "none",
            "bg": "dark_conflict",
            "lightingMood": "tense_red",
            "screenShake": True,
        }
    ),
    # 12. Police Raid / Confiscated Hardware
    (
        ["পুলিশ", "সিজ", "গ্রেপ্তার", "ট্রাভলজ", "ট্রাভেলজ", "হোটেলে", "গৃহবন্দী", "police", "arrest", "seize"],
        {
            "prop": {"type": "police_raid_hotel"},
            "character": "customer",
            "characterPose": "arms_crossed",
            "characterPosition": "right",
            "bg": "living_room",
            "lightingMood": "melancholy_night",
        }
    ),
    # 13. Courtroom Gavel / Legal Verdict
    (
        ["আদালত", "বিচার", "রায়", "শাস্তি", "হাসপাতাল", "সাইকিয়াট্রিক", "court", "judge", "verdict"],
        {
            "prop": {"type": "gavel_strike_court"},
            "character": "customer",
            "characterPose": "sad",
            "characterPosition": "right",
            "bg": "police_station",
            "lightingMood": "tense_red",
        }
    ),
    # 14. Trophy / Legend Outro
    (
        ["কিংবদন্তি", "ইতিহাস", "অমর", "আজীবন", "দুঃসাহসিক", "শাস্তি প্রাপ্য", "কমেন্টে জানান", "trophy", "legend"],
        {
            "prop": {"type": "trophy_pedestal"},
            "character": "customer",
            "characterPose": "presenting",
            "characterPosition": "center",
            "bg": "golden_sunrise",
            "lightingMood": "warm_golden",
        }
    ),
    # 15. Progressive Flow Diagram (iArt Architecture / System Flow)
    (
        ["আর্কিটেকচার", "ফ্লো", "পাইপলাইন", "গেটওয়ে", "ডায়গ্রাম", "ফ্লোচার্ট", "সিস্টেম ডিজাইন", "architecture", "flow", "pipeline", "diagram", "gateway", "flowchart"],
        {
            "prop": {
                "type": "progressive_flow_diagram",
                "flowNodes": [
                    {"id": "client", "label": "Client App", "icon": "📱", "sublabel": "Next.js / Flutter", "highlight": False},
                    {"id": "gateway", "label": "API Gateway", "icon": "⚡", "sublabel": "FastAPI Router", "highlight": True},
                    {"id": "ai_model", "label": "AI Model", "icon": "🧠", "sublabel": "LLM / PyTorch", "highlight": False},
                    {"id": "db", "label": "Vector DB", "icon": "💾", "sublabel": "Qdrant / PGVector", "highlight": False},
                ]
            },
            "character": "none",
            "bg": "tech_dot_grid",
            "cameraMotion": "slow_push",
        }
    ),
    # 16. Animated Data Chart (iArt Bar Benchmark / Metric / Speed)
    (
        ["বেঞ্চমার্ক", "পারফরম্যান্স", "গতি", "তুলনা", "চার্ট", "স্ট্যাটস", "গ্রোথ", "মেট্রিক", "benchmark", "speed", "chart", "metrics", "comparison", "growth"],
        {
            "prop": {
                "type": "animated_data_chart",
                "chartBars": [
                    {"label": "Django", "value": 1200, "color": "#092e20", "highlight": False},
                    {"label": "Flask", "value": 1850, "color": "#475569", "highlight": False},
                    {"label": "Node.js", "value": 3100, "color": "#22c55e", "highlight": False},
                    {"label": "FastAPI", "value": 4650, "color": "#06b6d4", "highlight": True},
                ],
                "chartMaxVal": 5000,
            },
            "character": "none",
            "bg": "tech_dot_grid",
            "cameraMotion": "slow_push",
        }
    ),
    # 17. Chat Story Messenger (iArt Sequential Messaging / Chat UI)
    (
        ["মেসেজ", "চ্যাট", "মেসেঞ্জার", "ইনবক্স", "হোয়াটসঅ্যাপ", "টেলিগ্রাম", "মেসেজ দিল", "মেসেজ আসল", "chat", "messenger", "whatsapp", "inbox", "dm"],
        {
            "prop": {
                "type": "chat_story_messenger",
                "messengerTitle": "Encrypted Messenger",
                "messengerSubtitle": "Peer-to-Peer Signal",
                "messengerMessages": [
                    {"id": "1", "sender": "them", "text": "Rockstar Games servers breached! 🔓", "time": "03:42 AM"},
                    {"id": "2", "sender": "me", "text": "Are you serious? Show the GTA 6 source code!", "time": "03:43 AM"},
                    {"id": "3", "sender": "them", "text": "Sending 90 clips right now on Telegram.", "time": "03:44 AM"},
                ],
                "isTyping": True,
            },
            "character": "none",
            "bg": "dark_conflict",
            "cameraMotion": "slow_push",
        }
    ),
]

def split_into_micro_beats(raw_text):
    """
    Splits continuous script text into sentence beats without dropping any words.
    Protects decimals, common abbreviations, and URLs.
    """
    clean_text = re.sub(r'<[^>]+>', '', raw_text).strip()
    clean_text = re.sub(r'\s+', ' ', clean_text).strip()
    if not clean_text:
        return []

    # Protect decimals (e.g. 3.5), abbreviations (Dr., Mr., e.g.), and URLs
    protected = clean_text
    protected = re.sub(r'(?<=\d)\.(?=\d)', '__DOT__', protected)
    for abbr in ['Dr.', 'Mr.', 'Mrs.', 'Ms.', 'e.g.', 'i.e.', 'vs.']:
        protected = protected.replace(abbr, abbr.replace('.', '__DOT__'))

    raw_sentences = re.split(r'(?<=[.।!?\n])\s+', protected)
    beats = []
    for s in raw_sentences:
        restored = s.replace('__DOT__', '.').strip()
        if restored:
            beats.append(restored)
    return beats if beats else [clean_text]

def detect_dialogue_or_thought(sentence):
    """Detects if sentence contains direct speech or internal thought"""
    t = sentence.lower()
    
    # Thought patterns
    if any(k in t for k in ["ভাবল", "ভাবছে", "কীভাবে করব", "কীভাবে বসাব", "কীভাবে সম্ভব", "মনে হলো", "মাথায় এল"]):
        match = re.search(r'["“\']([^"”\']+)["”\']', sentence)
        text = match.group(1) if match else sentence
        return {"type": "thought", "text": text + " 🤔"}
        
    # Spoken dialogue patterns
    if any(k in t for k in ["বলল", "বললো", "বলে", "হুমকি দেয়", "জানাল", "চিৎকার করে", "পাঠা তো"]):
        match = re.search(r'["“\']([^"”\']+)["”\']', sentence)
        text = match.group(1) if match else sentence
        return {"type": "speech", "text": text}
        
    return None

def detect_script_language(text):
    return "bn" if re.search(r"[\u0980-\u09FF]", text) else "en"


def _bn_to_ascii_digits(s):
    trans = str.maketrans("০১২৩৪৫৬৭৮৯", "0123456789")
    return s.translate(trans)


def select_content_aware_scene(sentence, index, total, mode="tech", lang="en"):
    """Selects a visual prop or overlay from sentence structure using only valid knownTypes & propFields."""
    t = sentence.lower()
    num_match = re.search(r"([0-9০-৯]+(?:\.[0-9০-৯]+)?)", sentence)
    has_price = any(k in t for k in ["৳", "টাকা", "$", "price", "দাম"])
    has_sequence = any(k in t for k in ["then", "first", "finally", "তারপর", "প্রথমে", "শেষে"])
    has_comparison = any(k in t for k in [" vs ", "versus", " but ", "বনাম", "তুলনায়", "কিন্তু"])
    has_quote = any(k in sentence for k in ['"', "“", "”"])

    if mode in ("app_demo", "web_demo"):
        if index == 1 or index == total:
            mg = "apple_hero"
        elif has_comparison:
            mg = "comparison"
        elif has_sequence:
            mg = "interactive_bento"
        else:
            mg = "interactive_phone" if index % 2 == 0 else "flow"
        return {
            "type": "motion-graphics-scene",
            "mgType": mg,
            "bg": "tech_dot_grid",
            "kineticText": {"text": " ".join(sentence.split()[:5]), "style": "pop", "color": "#FFFFFF"},
        }

    if has_sequence:
        clauses = [c.strip(" .।,") for c in re.split(r",|;| and | এবং ", sentence) if c.strip()]
        flow_nodes = [
            {"label": " ".join(c.split()[:4]), "status": "done" if i == 0 else ("active" if i == 1 else "pending")}
            for i, c in enumerate(clauses[:4])
        ]
        if len(flow_nodes) < 2:
            flow_nodes = [{"label": " ".join(sentence.split()[:3]), "status": "active"}]
        return {
            "prop": {"type": "progressive_flow_diagram", "flowNodes": flow_nodes},
            "bg": "tech_dot_grid",
        }
    if has_price:
        return {
            "prop": {"type": "price_board", "priceBoardItems": [" ".join(sentence.split()[:4])]},
            "bg": "corporate_office",
        }
    if has_comparison:
        return {
            "type": "motion-graphics-scene",
            "mgType": "comparison",
            "bg": "tech_dot_grid",
            "kineticText": {"text": " ".join(sentence.split()[:5]), "style": "pop", "color": "#FFFFFF"},
        }
    if num_match:
        raw_num = num_match.group(1)
        ascii_num = float(_bn_to_ascii_digits(raw_num))
        val = int(ascii_num) if ascii_num.is_integer() else ascii_num
        return {
            "countUp": {"from": 0, "to": val, "durationFrames": 45},
            "bg": "tech_dot_grid",
        }
    if has_quote or index % 2 == 0:
        return {
            "tornPaperCard": {"quote": sentence, "author": ""},
            "bg": "corporate_office",
        }
    return {
        "kineticText": {"text": " ".join(sentence.split()[:5]), "style": "pop", "color": "#FFFFFF"},
        "bg": "tech_dot_grid",
    }


def analyze_beat_to_scene(sentence, index, orientation="landscape", mode="tech", legacy_presets=False, use_mascot=False, total=6):
    """
    Translates a single micro-beat sentence into a full animated scene config.
    """
    t = sentence.lower()
    words = sentence.split()
    lang = detect_script_language(sentence)
    
    # Target speech rate: ~2.4 words per second
    calc_duration = max(2.6, min(5.0, round(len(words) / 2.3, 1)))
    
    # Check for legacy metaphor pattern match ONLY if --legacy-presets is enabled
    matched = None
    if legacy_presets:
        for keywords, conf in METAPHOR_PATTERNS:
            if any(k in t for k in keywords):
                matched = conf
                break
            
    if not matched:
        matched = select_content_aware_scene(sentence, index, total=total, mode=mode, lang=lang)

    # Clean subtitle
    subtitle = " ".join(words[:11]) + ("..." if len(words) > 11 else "")
    
    # Extract highlight words
    highlight = []
    for w in words:
        if len(w) >= 5 and re.match(r'^[^\d\W]+$', w):
            highlight.append(w)
            if len(highlight) >= 2:
                break
    if not highlight and words:
        highlight = [words[0]]

    # Detect speech bubble
    bubble = detect_dialogue_or_thought(sentence)

    scene = {
        "sceneIndex": index,
        "title": f"Beat {index}: {subtitle[:28]}",
        "type": matched.get("type", "animated-scene"),
        "duration": calc_duration,
        "narration": sentence,
        "subtitle": subtitle,
        "highlightWords": highlight,
        "backgroundTheme": matched.get("bg", "tech_dot_grid"),
        "mascot": bool(use_mascot) if mode != "story" else True,
    }
    if "mgType" in matched:
        scene["mgType"] = matched["mgType"]
    if "kineticText" in matched:
        scene["kineticText"] = matched["kineticText"]
    if "countUp" in matched:
        scene["countUp"] = matched["countUp"]
    if "tornPaperCard" in matched:
        scene["tornPaperCard"] = matched["tornPaperCard"]
    if mode == "story":
        scene["character"] = matched.get("character", "speaker_a" if index % 2 == 1 else "speaker_b")
        scene["characterPose"] = matched.get("characterPose", "standing")
        scene["characterPosition"] = matched.get("characterPosition", "center")

    # Badges
    if "characterBadge" in matched:
        scene["characterBadge"] = matched["characterBadge"]
    if "secondaryCharacter" in matched:
        scene["secondaryCharacter"] = matched["secondaryCharacter"]
        scene["secondaryBadge"] = matched.get("secondaryBadge", "সাকিব")
        scene["secondaryPose"] = matched.get("secondaryPose", "standing")
        scene["secondaryPosition"] = matched.get("secondaryPosition", "right")

    # Prop
    if "prop" in matched:
        scene["prop"] = matched["prop"]

    # Lighting / Camera
    if "lightingMood" in matched:
        scene["lightingMood"] = matched["lightingMood"]
    if "cameraMotion" in matched:
        scene["cameraMotion"] = matched["cameraMotion"]
    if matched.get("screenShake"):
        scene["screenShake"] = True

    # Speech Bubble
    if bubble:
        speaker_pos = "right" if "secondaryCharacter" in matched else matched.get("characterPosition", "left")
        scene["speechBubble"] = {
            "text": bubble["text"],
            "type": bubble["type"],
            "speakerPosition": speaker_pos,
        }

    # Contextual Top-Left Pill
    if any(k in t for k in ["৩ মাস", "বছর", "দিন", "ঘণ্টা", "সময়", "মিনিট"]):
        time_match = re.search(r'(\d+\s*(?:মাস|বছর|দিন|ঘণ্টা|মিনিট)[^\s,]*)', sentence)
        p_text = time_match.group(1) if time_match else "⏱ ৩ মাস খেটে..."
        scene["topPillBadge"] = {"icon": "⏱", "text": p_text, "color": "#f59e0b"}
    elif any(k in t for k in ["সমস্যা", "চ্যালেঞ্জ", "কোথায়", "কোথায়"]):
        scene["topPillBadge"] = {"icon": "🔍", "text": "সমস্যাটা আসলে কোথায়?", "color": "#f97316"}
    elif any(k in t for k in ["রেস্টুরেন্ট", "খাবার", "অর্ডার"]):
        scene["topPillBadge"] = {"icon": "🍽️", "text": "রেস্টুরেন্ট অ্যানালজি", "color": "#10b981"}

    return scene

def synthesize_script_storyboard(
    script_path,
    out_path,
    orientation="landscape",
    title="Auto Generated Video",
    mode="auto",
    silent=False,
    palette_name="auto",
    seed=None,
    bgm_path=None,
):
    """Main synthesizer function with Combinatorial Variety Engine."""
    with open(script_path, "r", encoding="utf-8") as f:
        raw_text = f.read()

    if seed is None:
        h = int(hashlib.sha256(f"{raw_text}:{random.random()}".encode("utf-8")).hexdigest()[:8], 16)
        seed = h
    rng = random.Random(seed)

    detected_mode, detected_mood = infer_archetype_and_mood(raw_text, mode)
    if palette_name == "auto" or palette_name not in VARIETY_PALETTES:
        palette_name = rng.choice(list(VARIETY_PALETTES.keys()))
    palette = VARIETY_PALETTES[palette_name]

    is_landscape = orientation.lower() in ["landscape", "16:9", "horizontal"]
    width = 1920 if (is_landscape and detected_mode in ["promo", "web_demo"]) else (1280 if is_landscape else 1080)
    height = 1080 if (is_landscape and detected_mode in ["promo", "web_demo"]) else (720 if is_landscape else 1920)

    beats = split_into_micro_beats(raw_text)

    # Shuffled pools for unique per-video combinations (never repetitive)
    trans_pool = list(FAST_TRANSITIONS)
    rng.shuffle(trans_pool)
    kin_pool = list(KINETIC_STYLES)
    rng.shuffle(kin_pool)
    cam_pool = list(CAMERA_PRESETS)
    rng.shuffle(cam_pool)

    char_seed_base = rng.randint(100, 9999)
    shirt_a = rng.choice(CHARACTER_SHIRT_PALETTE)
    shirt_b = rng.choice([c for c in CHARACTER_SHIRT_PALETTE if c != shirt_a])

    scenes = []
    prev_bg = None
    is_alt_zoom = False

    for idx, beat in enumerate(beats, 1):
        if silent:
            words = beat.split()
            calc_duration = max(2.6, min(4.2, round(len(words) / 2.2 + 1.2, 1)))
            kin_style = kin_pool[(idx - 1) % len(kin_pool)]
            cam_preset = cam_pool[(idx - 1) % len(cam_pool)]
            scene = {
                "sceneIndex": idx,
                "type": "motion-graphics-scene",
                "mgType": "apple_hero",
                "duration": calc_duration,
                "title": "",
                "accentColor": palette["accent"],
                "backgroundGradient": palette["bgGradient"],
                "shotcraftCamera": {"preset": cam_preset, "intensity": 0.65},
                "kineticText": {
                    "text": beat.upper() if len(beat) <= 36 else " ".join(words[:6]).upper(),
                    "style": kin_style,
                    "fontSize": 56 if is_landscape else 64,
                    "color": "#FFFFFF",
                    "accentColor": palette["accent"],
                    "top": 460 if is_landscape else 780,
                },
            }
            if idx > 1:
                scene["transition"] = trans_pool[(idx - 2) % len(trans_pool)]
            scenes.append(scene)
            continue

        scene = analyze_beat_to_scene(beat, idx, orientation, mode=detected_mode, total=len(beats))
        current_bg = scene.get("backgroundTheme", palette["bgTheme"])

        # Unique procedural character appearance per video via seeded overrides
        if scene.get("character") and scene["character"] != "none":
            scene["characterOverrides"] = {
                "shirtColor": shirt_a if scene["character"] != "customer" else shirt_b,
                "dicebearSeed": f"char-{char_seed_base}-{scene['character']}",
            }
        if scene.get("secondaryCharacter") and scene["secondaryCharacter"] != "none":
            scene["secondaryOverrides"] = {
                "shirtColor": shirt_b,
                "dicebearSeed": f"char-{char_seed_base}-sec",
            }

        if idx > 1:
            scene["transition"] = trans_pool[(idx - 2) % len(trans_pool)]

        prop_type = scene.get("prop", {}).get("type", "")
        is_punchline = (
            prop_type in ["punchline_freeze", "fastapi_pillars_swagger"]
            or "shocked" in str(scene.get("characterPose"))
            or "হতবাক" in beat
            or "FastAPI" in beat
        )

        if is_punchline:
            scene["jumpCutZoom"] = "punch_115"
            is_alt_zoom = False
        elif current_bg != prev_bg or idx == 1:
            scene["jumpCutZoom"] = "normal"
            is_alt_zoom = True
        else:
            scene["jumpCutZoom"] = "alt_107" if is_alt_zoom else "normal"
            is_alt_zoom = not is_alt_zoom

        prev_bg = current_bg
        scenes.append(scene)

    total_duration = round(sum(s["duration"] for s in scenes), 1)
    is_silent_promo = bool(silent or detected_mode == "promo")

    output_data = {
        "title": title,
        "fps": 30,
        "width": width,
        "height": height,
        "orientation": "landscape" if is_landscape else "vertical",
        "defaultBackground": palette["bgTheme"],
        "progressBar": {"enabled": True, "color": palette["accent"], "height": 5, "glow": True},
        "cinematicOverlay": True,
        "autoSfx": not is_silent_promo,
        "mascot": not is_silent_promo,
        "directorMeta": {
            "seed": seed,
            "mode": detected_mode,
            "mood": detected_mood,
            "palette": palette_name,
            "recommendedBgmCommand": f"node scripts/bgm-picker.mjs --mood={detected_mood} --duration={int(total_duration + 2)} --out=generated/<name>/audio/bgm.mp3",
        },
        "scenes": scenes,
    }
    if bgm_path:
        output_data["bgm"] = {"src": bgm_path, "volume": 0.84 if is_silent_promo else 0.28, "autoDucking": not is_silent_promo}

    import os
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)

    print("==================================================")
    print("✓ Micro-Beat Storyboard Synthesized Successfully!")
    print(f"📁 Source Script : {script_path}")
    print(f"🎬 Output JSON   : {out_path}")
    print(f"🎨 Variety Seed  : {seed} (palette={palette_name}, mode={detected_mode}, mood={detected_mood})")
    print(f"📐 Canvas Ratio  : {width}x{height} ({'16:9 Landscape' if is_landscape else '9:16 Vertical'})")
    print(f"⚡ Total Beats   : {len(scenes)} (Avg {round(total_duration/len(scenes), 1)}s per beat)")
    print(f"⏱ Total Duration: {total_duration}s ({int(total_duration*30)} frames)")
    print("==================================================")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Universal AI Video Storyboard Director")
    parser.add_argument("--script", required=True, help="Path to input text/narration file")
    parser.add_argument("--out", required=True, help="Path to output JSON storyboard")
    parser.add_argument("--orientation", default="landscape", choices=["landscape", "vertical"], help="Orientation")
    parser.add_argument("--title", default="Dynamic Explainer Video", help="Video Title")
    parser.add_argument("--mode", default="auto", choices=["auto", "story", "promo", "web_demo", "tech", "app_demo"], help="Archetype mode")
    parser.add_argument("--silent", action="store_true", help="Voiceover-free, caption-free Apple-style promo")
    parser.add_argument("--palette", default="auto", help="Accent palette name or auto")
    parser.add_argument("--seed", type=int, default=None, help="Optional integer seed for reproducible variation")
    parser.add_argument("--bgm", default=None, help="Optional BGM path relative to template/public or generated/")
    parser.add_argument("--legacy-presets", action="store_true", help="Enable legacy keyword metaphor presets")
    parser.add_argument("--mascot", action="store_true", help="Enable floating robot mascot")
    args = parser.parse_args()

    synthesize_script_storyboard(
        args.script,
        args.out,
        args.orientation,
        args.title,
        args.mode,
        args.silent,
        args.palette,
        args.seed,
        args.bgm,
    )
