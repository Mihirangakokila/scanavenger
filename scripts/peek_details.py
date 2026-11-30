#!/usr/bin/env python3
import re
from pathlib import Path

REF = Path(__file__).resolve().parent / "ref_html"

def after(fname, marker, before_len=150, after_len=900):
    h = (REF / fname).read_text("utf-8", errors="replace")
    i = h.find(marker)
    print(f"\n--- {fname} @ {marker!r} (pos={i}) ---")
    if i >= 0:
        print(h[max(0, i-before_len):i+after_len])

after("home.html", "popular-searches", 100, 1400)
after("shop.html", "SA9000", 400, 1200)
after("prod__sa9000-series-pro-1d2d.html", "What comes with your Barcode Scanner", 100, 1100)
after("prod__sa9000-series-pro-1d2d.html", "Product Specifications", 100, 1100)
after("prod__sa9000-series-pro-1d2d.html", "Quick User Guide 2D", 250, 800)
after("prod__sa9000-series-pro-1d2d.html", "wpsr-review", 100, 900)
after("help.html", "How can we help?", 200, 1200)
after("page__healthcare-pharmaceutical.html", "Healthcare", 300, 1200)
