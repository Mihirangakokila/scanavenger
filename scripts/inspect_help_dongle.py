#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html\page__help__connect-scanner-usb-dongle.html")
h = p.read_text("utf-8", errors="replace")

print("=== STYLESHEETS ===")
for m in re.findall(r'href=["\']([^"\']+\.css[^"\']*)["\']', h):
    print(" ", m)

print("\n=== INLINE STYLES CONTAINING .sa- ===")
for i, st in enumerate(re.findall(r"<style[^>]*>(.*?)</style>", h, re.S)):
    if ".sa-" in st or "help" in st.lower() or "9113" in st:
        print(f"--- Style #{i} (len={len(st)}) ---")
        print(st[:1500])

print("\n=== MAIN INNER CONTENT ===")
i = h.find('id="inner_content-')
j = h.find('<footer id="section-18-39"')
if j == -1:
    j = h.find('id="section-18-39"')
main = h[i:j]
print(f"Main HTML length: {len(main)}")
print(main[:4500])

print("\n=== SCRIPTS IN MAIN OR BODY RELATING TO HELP/SA- ===")
for sc in re.findall(r"<script[^>]*>(.*?)</script>", h, re.S):
    if any(k in sc for k in ["sa-", "dongle", "accordion", "faq", "tab", "step", "toc", "copy"]):
        if len(sc) < 5000:
            print("--- SCRIPT ---")
            print(sc[:1500])
