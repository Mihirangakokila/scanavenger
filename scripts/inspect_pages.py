#!/usr/bin/env python3
"""Inspect main content areas of downloaded Oxygen HTML pages using stdlib."""
import re
from pathlib import Path

REF = Path(__file__).resolve().parent / "ref_html"

def strip_tags(s):
    s = re.sub(r"<script.*?</script>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<style.*?</style>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def get_body_main(fname):
    html = (REF / fname).read_text("utf-8", errors="replace")
    # Oxygen puts main inner content between header and footer (#section-18-39)
    m_end = html.find('<footer id="section-18-39"')
    if m_end == -1:
        m_end = html.find('id="section-18-39"')
    # Header ends around inner_content
    m_start = html.find('id="inner_content-')
    if m_start == -1:
        m_start = html.find('<body')
    return html[m_start:m_end if m_end > m_start else len(html)]

for fn in [
    "comp__432__419.html",
    "user_manuals.html",
    "how_to_videos.html",
    "faqs.html",
    "help.html",
    "page__help__connect-scanner-bluetooth.html",
    "page__healthcare-pharmaceutical.html",
    "shop.html",
    "prod__sa9000-series-pro-1d2d.html",
]:
    main = get_body_main(fn)
    print(f"\n================ {fn} (main len={len(main)}) ================")
    # Print top-level sections/ids and brief snippet
    secs = re.findall(r'<(?:section|div)\s+id="([^"]+)"\s+class="([^"]+)"', main)
    for sid, cls in secs[:25]:
        if any(k in cls for k in ["ct-section", "inner-content", "faq", "manual", "video", "comp", "card", "grid", "wpgb", "product", "review", "spec", "help", "guide", "hero", "banner", "table"]):
            print(f"  #{sid} .{cls}")
    if fn == "comp__432__419.html":
        idx = main.find("Key Differentiators")
        print("  [Key Diff snippet]:", main[max(0, idx-300):idx+700])
    if fn == "how_to_videos.html":
        idx = main.find("How To Videos")
        print("  [Videos snippet]:", main[max(0, idx-100):idx+1200])
    if fn == "user_manuals.html":
        idx = main.find("SA9000")
        print("  [Manuals snippet]:", main[max(0, idx-300):idx+900])
