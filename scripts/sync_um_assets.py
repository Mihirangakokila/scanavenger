#!/usr/bin/env python3
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger")
REF_CSS = ROOT / "scripts" / "ref_css"
PUBLIC_MEDIA = ROOT / "public" / "media"
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0"}

def fetch(url: str) -> bytes:
    if url.startswith("//"):
        url = "https:" + url
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read()

css_url = "https://scanavenger.com/wp-content/uploads/oxygen/css/68.css?cache=1793881391&ver=7.1"
css = fetch(css_url).decode("utf-8", errors="replace")
(REF_CSS / "68.css").write_text(css, encoding="utf-8")
print(f"Saved 68.css ({len(css)} bytes):")
print(css)

# Collect any upload image URLs in 68.css + Rectangle-250-1.png from universal.css
img_urls = {"https://scanavenger.com/wp-content/uploads/2023/09/Rectangle-250-1.png"}
for m in re.findall(r'(?:https?:)?//scanavenger\.com/(?:[a-z]{2}/)?wp-content/uploads/[^\s"\'()<>]+?\.(?:png|jpg|jpeg|webp|svg)', css, re.I):
    img_urls.add("https:" + m if m.startswith("//") else m)

for u in sorted(img_urls):
    m = re.match(r"^https?://scanavenger\.com/(?:([a-z]{2})/)?wp-content/uploads/(.+)$", u)
    if not m:
        continue
    reg = m.group(1) or "us"
    rel = m.group(2).lstrip("/")
    out = PUBLIC_MEDIA / reg / Path(rel)
    out.parent.mkdir(parents=True, exist_ok=True)
    if not out.exists():
        data = fetch(u)
        out.write_bytes(data)
        print(f"Downloaded /media/{reg}/{rel} ({len(data)} bytes)")
    else:
        print(f"Exists /media/{reg}/{rel}")
