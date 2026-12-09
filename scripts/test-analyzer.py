#!/usr/bin/env python3
import hashlib
import json
import re
import subprocess
from collections import Counter

def norm(s):
    return re.sub(r"\s+", " ", s).strip()

def check_fixture(path, mode):
    out = f"/tmp/test_{mode}.json"
    subprocess.run(
        ["python3", "scripts/analyze-script-director.py", f"--script={path}", f"--out={out}", "--orientation=vertical", f"--mode={mode}"],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    raw = open(path, encoding="utf-8").read()
    data = json.load(open(out, encoding="utf-8"))
    scenes = data["scenes"]

    # Concatenating narration == fixture text
    joined = norm(" ".join(s.get("narration", "") for s in scenes))
    assert joined == norm(raw), f"Narration mismatch:\nGOT: {joined}\nEXP: {norm(raw)}"

    # (a) No single prop/mgType > 40% of scenes
    types = [s.get("prop", {}).get("type") or s.get("mgType") or next((k for k in ["countUp", "tornPaperCard", "kineticText"] if k in s), s.get("type")) for s in scenes]
    counts = Counter(types)
    for t, c in counts.items():
        assert c / len(scenes) <= 0.40, f"Type '{t}' is {c}/{len(scenes)} ({c/len(scenes):.0%} > 40%)"

    # (b) Never 2 identical in a row
    for i in range(len(types) - 1):
        assert types[i] != types[i + 1], f"2 consecutive same type '{types[i]}' at scenes {i+1},{i+2}"

    # (c) price_board only when narration contains price/currency
    for s in scenes:
        if s.get("prop", {}).get("type") == "price_board":
            narr = s.get("narration", "").lower()
            assert any(k in narr for k in ["৳", "টাকা", "$", "price", "দাম"]), f"price_board used without price in: {narr}"

    # (d) app_demo: >= 2 distinct mgType values and no animated-scene
    if mode == "app_demo":
        assert all(s.get("type") == "motion-graphics-scene" for s in scenes), "app_demo emitted non-motion-graphics-scene"
        mg_types = {s.get("mgType") for s in scenes if s.get("mgType")}
        assert len(mg_types) >= 2, f"app_demo needs >= 2 distinct mgTypes, got {mg_types}"

    # (e) mascot is False in non-story modes
    if mode != "story":
        assert all(s.get("mascot") is False for s in scenes), "mascot must be False in non-story modes"

    # (f) Builder validation passes without overwriting template/src/timeline.json
    tl_path = "template/src/timeline.json"
    before_hash = hashlib.sha256(open(tl_path, "rb").read()).hexdigest()
    subprocess.run(
        ["node", "scripts/build-story-timeline.mjs", f"--input={out}", f"--out=/tmp/test_{mode}_timeline.json"],
        check=True,
        stdout=subprocess.DEVNULL,
    )
    after_hash = hashlib.sha256(open(tl_path, "rb").read()).hexdigest()
    assert before_hash == after_hash, "template/src/timeline.json was overwritten!"

    print(f"✅ {path} ({mode}): {len(scenes)} scenes passed!")
    for s in scenes:
        pt = s.get("prop", {}).get("type") or s.get("mgType") or "-"
        overlays = [k for k in ["kineticText", "countUp", "tornPaperCard", "interactiveCursor", "bentoShowcase"] if k in s]
        print(f"  - [{s.get('type')}] {pt} | overlays={overlays} | {s.get('narration','')[:40]}")

for fix in ["examples/fixtures/en-tech.txt", "examples/fixtures/bn-promo.txt"]:
    for m in ["tech", "promo", "app_demo"]:
        check_fixture(fix, m)
