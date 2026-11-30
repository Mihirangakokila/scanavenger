#!/usr/bin/env python3
import re
from pathlib import Path

ROOT = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger")
u = (ROOT / "scripts" / "ref_css" / "universal.css").read_text("utf-8", errors="replace")

print("=== universal.css matches for um-grid / support-grid / page-banner ===")
for rule in u.split("}"):
    if any(k in rule for k in ["um-grid", "support-grid", "page-banner"]):
        print(rule.strip() + "}\n")
