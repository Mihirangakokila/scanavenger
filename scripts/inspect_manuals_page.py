#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html\user_manuals.html")
h = p.read_text("utf-8", errors="replace")

print("=== TITLE ===")
print(re.findall(r"<title>(.*?)</title>", h, re.S | re.I)[:3])

print("\n=== CSS LINKS ===")
for m in re.findall(r'href=["\']([^"\']+\.css[^"\']*)["\']', h):
    if any(k in m for k in ["68", "universal", "2877", "3073", "automatic"]):
        print(" ", m)

print("\n=== BODY CONTENT (after </header> to footer) ===")
i = h.find("</header>")
j = h.find('<footer id="section-18-39"')
if j == -1:
    j = h.find('id="section-18-39"')
body = h[i + 9 : j] if i != -1 else h[:j]
print(f"Length: {len(body)}")
print(body[:5500])

print("\n=== ALL IMAGES IN BODY ===")
for src in re.findall(r'src=["\']([^"\']+)["\']', body):
    print(" ", src)
