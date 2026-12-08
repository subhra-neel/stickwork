#!/usr/bin/env python3
"""Build the Play Store copy of Stickwork into store/ from the personal copy.

Run after every change to the personal copy:  python3 build-store.py
The personal copy (repo root) has no paywall and is locked by the owner code.
The store copy (store/) has no owner lock screen, and adds the 3-day trial and
the one-time Google Play unlock from store-src/paywall.js.
"""
import os, re, shutil, json

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "store")
SRC = os.path.join(ROOT, "store-src")

def must_replace(s, old, new, count=1):
    n = s.count(old)
    if n != count:
        raise SystemExit(f"build-store: expected {count} of {old[:60]!r}, found {n}")
    return s.replace(old, new)

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, ".well-known"))
for f in ["manifest.webmanifest", "icon-192.png", "icon-512.png", "alphatab.min.js"]:
    if os.path.exists(os.path.join(ROOT, f)):
        shutil.copy2(os.path.join(ROOT, f), OUT)

html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
# 1. remove the personal copy's owner lock screen and its no-index tag
html = re.sub(r'<div id="ownLock".*?</script>\n', "", html, count=1, flags=re.S)
if "ownLock" in html:
    raise SystemExit("build-store: owner lock screen was not removed")
html = must_replace(html, '<meta name="robots" content="noindex,nofollow">\n', "")
# 2. add the trial and one-time unlock just before the app starts
pay = open(os.path.join(SRC, "paywall.js"), encoding="utf-8").read()
anchor = 'addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("sheet"))closeSheet()});'
html = must_replace(html, anchor, pay + anchor)
open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(html)

# 3. its own offline cache name, so the two copies never clear each other's files
sw = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
sw = must_replace(sw, 'const CACHE = "stickwork-" + VERSION;', 'const CACHE = "stickworkstore-" + VERSION;')
sw = must_replace(sw, 'k.startsWith("stickwork-")', 'k.startsWith("stickworkstore-")')
open(os.path.join(OUT, "sw.js"), "w", encoding="utf-8").write(sw)

# 4. Digital Asset Links, so the Play app opens without a browser bar
shutil.copy2(os.path.join(SRC, "assetlinks.json"), os.path.join(OUT, ".well-known", "assetlinks.json"))
json.dump({"headers": [{"source": "/.well-known/assetlinks.json",
                         "headers": [{"key": "Content-Type", "value": "application/json"}]}]},
          open(os.path.join(OUT, "vercel.json"), "w"), indent=2)
print("store/ built from personal copy")
