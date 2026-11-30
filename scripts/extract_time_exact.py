#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html\time_setting.html")
h = p.read_text("utf-8", errors="replace")

print("=== #code_block-17-6190 FULL ===")
i = h.find('id="code_block-17-6190"')
print(h[i : i + 3600])

print("\n=== #ct_code_block_css_17 ===")
m17 = re.search(r'<style[^>]*id=["\']ct_code_block_css_17["\'][^>]*>(.*?)</style>', h, re.S)
if m17:
    print(m17.group(1))

print("\n=== #ct_code_block_css_33 LAST 1500 CHARS ===")
m33 = re.search(r'<style[^>]*id=["\']ct_code_block_css_33["\'][^>]*>(.*?)</style>', h, re.S)
if m33:
    print(m33.group(1)[-1500:])
