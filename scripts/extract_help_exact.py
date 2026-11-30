#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html\page__help__connect-scanner-usb-dongle.html")
h = p.read_text("utf-8", errors="replace")

# 1. Extract the exact 13.5KB Help Center CSS (#ct_code_block_css_38)
m_css = re.search(r'<style[^>]*id=["\']ct_code_block_css_38["\'][^>]*>(.*?)</style>', h, re.S)
if not m_css:
    for st in re.findall(r"<style[^>]*>(.*?)</style>", h, re.S):
        if "ScanAvenger Help Center styles" in st:
            css_text = st
            break
else:
    css_text = m_css.group(1)

out_css = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\src\styles\help-page.css")
# Add exact responsive video wrapper rule from 9113.css + oxygen.css .ct-section-inner-wrap centering!
extra = """
/* Exact Oxygen section & responsive video wrapper rules (from oxygen.css + 9113.css) */
.sa-page.ct-section {
  width: 100%;
  background: #ffffff;
}
.sa-page > .ct-section-inner-wrap {
  margin-left: auto;
  margin-right: auto;
  padding-left: 30px;
  padding-right: 30px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding-top: 48px !important;
}
.sa-page .oxygen-vsb-responsive-video-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 56.25%;
  overflow: hidden;
  border-radius: 8px;
  background: #000;
}
.sa-page .oxygen-vsb-responsive-video-wrapper iframe {
  position: absolute;
  top: 0;
  left: 0;
  width: 100% !important;
  height: 100% !important;
  border: 0;
}
.sa-page .ct-video {
  width: 100%;
}
.sa-page .sa-anchor {
  display: block;
  position: relative;
  top: -135px;
  visibility: hidden;
}
"""
out_css.write_text(css_text.strip() + "\n" + extra, encoding="utf-8")
print(f"Wrote {out_css} ({len(css_text)} + extra bytes)")

# 2. Extract the exact page JS script (TOC builder / numbering / top-offset)
print("\n=== HELP CENTER INLINE SCRIPTS ===")
for idx, sc in enumerate(re.findall(r"<script[^>]*>(.*?)</script>", h, re.S)):
    if "sa-toc" in sc or "sa-numbered" in sc or "sa-top-offset" in sc:
        print(f"--- Script #{idx} (len={len(sc)}) ---")
        print(sc)

# 3. Check exact <section ... class="... sa-page ..."> boundaries across all 9 help HTML files!
ref_dir = Path(r"C:\Users\mihir\.gemini\antigravity\scratch\scanavenger\scripts\ref_html")
print("\n=== CHECKING ALL HELP HTML FILES ===")
for fn in sorted(ref_dir.glob("page__help__*.html")) + [ref_dir / "help.html", ref_dir / "time_setting.html"]:
    if not fn.exists():
        continue
    txt = fn.read_text("utf-8", errors="replace")
    m_sec = re.search(r'<section\s+id="section-[^"]+"[^>]*class="[^"]*sa-page[^"]*"[^>]*>', txt)
    m_end_hdr = txt.find("</header>")
    m_foot = txt.find('<footer id="section-18-39"')
    print(f"  {fn.name}: sa-page={bool(m_sec)} end_hdr={m_end_hdr} foot={m_foot}")
