#!/usr/bin/env python3
import re
from pathlib import Path

ROOT = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger")
h = (ROOT / "scripts" / "ref_html" / "how_to_videos.html").read_text("utf-8", errors="replace")
u = (ROOT / "scripts" / "ref_css" / "universal.css").read_text("utf-8", errors="replace")

print("=== TITLE ===")
print(re.findall(r"<title>(.*?)</title>", h, re.S | re.I)[:2])

print("\n=== PAGE-SPECIFIC CSS LINKS ===")
for m in re.findall(r'href=["\']([^"\']+\.css[^"\']*)["\']', h):
    if "oxygen/css/" in m or "scripts-organizer" in m:
        print(" ", m)

print("\n=== BODY CONTENT (after </header> to footer) ===")
i = h.find("</header>")
j = h.find('<footer id="section-18-39"')
if j == -1:
    j = h.find('id="section-18-39"')
body = h[i + 9 : j] if i != -1 else h[:j]
print(f"Length: {len(body)}")
print(body[:4000])

print("\n=== TAIL OF BODY (last 3500 chars before footer) ===")
print(body[-3500:])

print("\n=== UNIVERSAL.CSS RULES FOR video / card--video / how-to ===")
for rule in u.split("}"):
    if any(k in rule for k in ["card--video", "video-grid", "videos-grid", "how-to", "contact-card", "form--"]):
        print(rule.strip() + "}\n")
