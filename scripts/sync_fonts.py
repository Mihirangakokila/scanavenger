#!/usr/bin/env python3
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REF_HTML = ROOT / "scripts" / "ref_html"
REF_CSS = ROOT / "scripts" / "ref_css"
PUBLIC_FONTS = ROOT / "public" / "fonts" / "ProximaNova"
PUBLIC_FONTS.mkdir(parents=True, exist_ok=True)
REF_CSS.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0"}


def fetch_bytes(url: str) -> bytes:
    if url.startswith("//"):
        url = "https:" + url
    parts = urllib.parse.urlsplit(url)
    enc = urllib.parse.urlunsplit(
        (parts.scheme, parts.netloc, urllib.parse.quote(urllib.parse.unquote(parts.path)), parts.query, "")
    )
    req = urllib.request.Request(enc, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()


home_html = (REF_HTML / "home.html").read_text("utf-8", errors="replace")
urls = re.findall(r'href=["\']((?:https?:)?//scanavenger\.com[^"\']+\.css[^"\']*)["\']', home_html)
targets = ["ma_customfonts.css", "universal.css", "2877.css", "610.css", "oxygen.css"]

font_faces_out = []
for u in urls:
    for t in targets:
        if t in u:
            css = fetch_bytes(u).decode("utf-8", errors="replace")
            (REF_CSS / t).write_text(css, encoding="utf-8")
            print(f"Saved {t} ({len(css)} bytes)")
            if t == "ma_customfonts.css":
                # Download all Proxima Nova font files and rewrite CSS to local /fonts/ProximaNova/
                def repl(m):
                    raw_u = m.group(1).strip("'\"")
                    if "Proxima" not in raw_u:
                        return m.group(0)
                    fname = urllib.parse.unquote(Path(urllib.parse.urlparse(raw_u).path).name)
                    out_f = PUBLIC_FONTS / fname
                    if not out_f.exists():
                        try:
                            out_f.write_bytes(fetch_bytes(raw_u))
                            print(f"  Downloaded font: {fname}")
                        except Exception as e:
                            print(f"  WARN font {fname}: {e}")
                            return m.group(0)
                    return f"url('/fonts/ProximaNova/{urllib.parse.quote(fname)}')"

                # Keep only Proxima Nova @font-face blocks
                blocks = re.findall(r"@font-face\s*\{[^}]+\}", css, re.S)
                local_blocks = []
                for b in blocks:
                    if "Proxima" in b:
                        nb = re.sub(r"url\(([^)]+)\)", repl, b)
                        local_blocks.append(nb)
                (ROOT / "src" / "styles").mkdir(parents=True, exist_ok=True)
                (ROOT / "src" / "styles" / "fonts.css").write_text("\n\n".join(local_blocks) + "\n", encoding="utf-8")
                print(f"Wrote src/styles/fonts.css with {len(local_blocks)} @font-face rules")
