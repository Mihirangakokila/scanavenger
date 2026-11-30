#!/usr/bin/env python3
"""Quick local DOM structure inspector for our downloaded HTML snapshots."""
import re
from pathlib import Path
from html.parser import HTMLParser

REF = Path(__file__).resolve().parent / "ref_html"

def peek(fname, pattern, limit=5):
    txt = (REF / fname).read_text("utf-8", errors="replace")
    ms = re.findall(pattern, txt, re.S | re.I)
    print(f"=== {fname} ({len(txt)} chars) matches={len(ms)} ===")
    for m in ms[:limit]:
        s = re.sub(r"\s+", " ", str(m))[:260]
        print("  ", s)

peek("comp__432__419.html", r"<tr[^>]*>.*?</tr>", 20)
peek("faqs.html", r"<div[^>]*class=\"[^\"]*(?:accordion|faq|toggle)[^\"]*\"[^>]*>.*?</div>", 6)
peek("user_manuals.html", r"<a[^>]*href=\"[^\"]*\"[^>]*>\s*DOWNLOAD\s*</a>", 6)
peek("how_to_videos.html", r"(?:youtube\.com|youtu\.be|vimeo\.com)[^\"'<>\s]+", 10)
peek("shop.html", r"class=\"[^\"]*wpgb[^\"]*\"", 8)
peek("prod__sa9000-series-pro-1d2d.html", r"href=\"([^\"]+\.pdf)\"", 10)
