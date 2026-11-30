import re, html, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
h = (ROOT / "scripts" / "ref_html" / "home.html").read_text("utf-8", errors="replace")
m = json.loads((ROOT / "src" / "data" / "assetMap.json").read_text("utf-8"))

print("ICON ARC:", [(k, v) for k, v in m.items() if "Icon-arc" in k or "arc" in k.lower()][:5])
print("AVATARS:", [v for k, v in m.items() if any(x in k for x in ["Liana", "6faf9a", "4bb1b", "cb171", "Location.png", "Vector-6.svg", "Shape.svg", "shape-1.svg"])])

s = h[h.find("Our Brand Values"):h.find("Satisfied Customers")]
for x in re.findall(r'<div[^>]*class="ct-text-block[^"]*"[^>]*>(.*?)</div>|<h\d[^>]*>(.*?)</h\d>', s, re.S):
    txt = html.unescape(re.sub(r"<[^>]+>", " ", x[0] or x[1])).strip()
    if txt:
        print("BV:", re.sub(r"\s+", " ", txt))
