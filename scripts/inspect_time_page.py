#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html\time_setting.html")
h = p.read_text("utf-8", errors="replace")

print("=== TITLE ===")
print(re.findall(r"<title>(.*?)</title>", h, re.S | re.I))

print("\n=== CSS LINKS ===")
for m in re.findall(r'href=["\']([^"\']+\.css[^"\']*)["\']', h):
    if any(k in m for k in ["6190", "time", "oxygen", "scorg", "automatic"]):
        print(" ", m)

print("\n=== JS SCRIPT SRC LINKS ===")
for m in re.findall(r'<script[^>]+src=["\']([^"\']+)["\']', h, re.I):
    if any(k in m.lower() for k in ["qr", "barcode", "jsbarcode", "time", "clock", "6190", "scorg", "moment", "cdn"]):
        print(" ", m)

print("\n=== BODY CONTENT (after </header> to footer) ===")
i = h.find("</header>")
j = h.find('<footer id="section-18-39"')
if j == -1:
    j = h.find('id="section-18-39"')
body = h[i + 9 : j] if i != -1 else h[:j]
print(f"Length: {len(body)}")
print(body)

print("\n=== ALL INLINE SCRIPTS RELATED TO TIME / QR / BARCODE / CLOCK ===")
for idx, sc in enumerate(re.findall(r"<script[^>]*>(.*?)</script>", h, re.S)):
    low = sc.lower()
    if any(k in low for k in ["qrcode", "jsbarcode", "barcode", "timestamp", "settime", "clock", "timezone", "date", "qr-code", "qr_code", "canvas"]):
        if "yoast" not in low and "wsf_" not in low and "gtm4wp" not in low and len(sc) < 20000:
            print(f"\n--- INLINE SCRIPT #{idx} (len={len(sc)}) ---")
            print(sc)
