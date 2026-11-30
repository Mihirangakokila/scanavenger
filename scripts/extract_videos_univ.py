#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger")
u = (ROOT / "scripts" / "ref_css" / "universal.css").read_text("utf-8", errors="replace")
for rule in u.split("}"):
    if any(k in rule for k in ["videos-wrapper", "video-featured-card", "video__heading", "contact-form-wrapper", "support-form"]):
        print(rule.strip() + "}\n")
