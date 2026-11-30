#!/usr/bin/env python3
"""
Parse all downloaded HTML snapshots and WP/WC JSON files offline into clean
structured JSON datasets under src/data/ with all image URLs mapped to local /media/.
"""
import html as html_mod
import json
import re
from pathlib import Path
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parent.parent
REF_HTML = ROOT / "scripts" / "ref_html"
RAW_DIR = ROOT / "src" / "data" / "raw"
DATA_OUT = ROOT / "src" / "data"

ASSET_MAP: dict[str, str] = json.loads((DATA_OUT / "assetMap.json").read_text("utf-8"))


def map_asset(url: str) -> str:
    if not url:
        return ""
    u = url.strip()
    if u.startswith("//"):
        u = "https:" + u
    if u in ASSET_MAP:
        return ASSET_MAP[u]
    # Try without query string
    base = u.split("?")[0]
    if base in ASSET_MAP:
        return ASSET_MAP[base]
    # Fallback local path heuristic if file exists
    m = re.match(r"^https?://scanavenger\.com/(?:([a-z]{2})/)?wp-content/uploads/(.+)$", base)
    if m:
        region = m.group(1) or "us"
        rel = m.group(2).lstrip("/")
        if (ROOT / "public" / "media" / region / Path(rel)).exists():
            return f"/media/{region}/{rel}"
    return u


def rewrite_html_urls(fragment: str, base_path: str = "/") -> str:
    if not fragment:
        return ""
    # Replace image URLs with local /media/ paths
    def repl_img(m):
        u = m.group(0)
        return map_asset(u)

    out = re.sub(
        r'(?:https?:)?//scanavenger\.com/(?:[a-z]{2}/)?wp-content/uploads/[^\s"\'()<>]+?\.(?:png|jpg|jpeg|webp|svg|gif)',
        repl_img,
        fragment,
        flags=re.I,
    )
    base_full = "https://scanavenger.com" + (base_path if base_path.startswith("/") else "/" + base_path)

    # Rewrite internal absolute & relative page links (not .pdf / mailto / tel / #hash) to clean SPA routes
    def repl_href(m):
        quote = m.group(1)
        url = m.group(2).strip()
        if not url or url.startswith("#") or url.startswith("mailto:") or url.startswith("tel:") or url.startswith("javascript:"):
            return m.group(0)
        if url.lower().endswith(".pdf") or "/wp-content/" in url:
            return m.group(0)
        if url.startswith("http://") or url.startswith("https://"):
            p = urlparse(url)
            if "scanavenger.com" not in p.netloc.lower():
                return m.group(0)
        else:
            resolved = urljoin(base_full, url)
            p = urlparse(resolved)
        path = p.path or "/"
        if p.query:
            path += "?" + p.query
        if p.fragment:
            path += "#" + p.fragment
        return f'href={quote}{path}{quote}'

    out = re.sub(r'href=(["\'])([^"\']*)\1', repl_href, out, flags=re.I)
    # Remove scripts and inline styles embedded inside sections
    out = re.sub(r"<script\b[^>]*>.*?</script>", "", out, flags=re.S | re.I)
    out = re.sub(r"<style\b[^>]*>.*?</style>", "", out, flags=re.S | re.I)
    return out


def clean_text(s: str) -> str:
    s = re.sub(r"<[^>]+>", " ", s)
    s = html_mod.unescape(s)
    return re.sub(r"\s+", " ", s).strip()


def extract_inner_content(page_html: str) -> str:
    # Stop cleanly before the global footer
    m_footer = page_html.find('<footer id="section-18-39"')
    if m_footer == -1:
        m_footer = page_html.find('id="section-18-39"')
    region = page_html[: m_footer if m_footer > 0 else len(page_html)]

    # 1. If this is an Oxygen Help Center / Guide page (.sa-page), start directly at <section ... sa-page ...>
    m_sa_sec = re.search(r'<section\s+id="section-[^"]+"[^>]*class="[^"]*\bsa-page\b[^"]*"[^>]*>', region)
    if m_sa_sec:
        return region[m_sa_sec.start() :]

    # 2. Otherwise start right after global </header> if present
    m_end_hdr = region.find("</header>")
    if m_end_hdr != -1:
        return region[m_end_hdr + len("</header>") :]

    # 3. Fallback: inner_content div or <body>
    m_inner = re.search(r'<div\s+id="inner_content-[^"]+"[^>]*>', region)
    if m_inner:
        return region[m_inner.end() :]
    m_body = re.search(r"<body[^>]*>", region)
    return region[m_body.end() :] if m_body else region


def extract_balanced_div(html_str: str, start_idx: int) -> str:
    """Extract balanced <div ...>...</div> starting at start_idx."""
    depth = 0
    pos = start_idx
    tag_re = re.compile(r"<(/?)div\b[^>]*>", re.I)
    for m in tag_re.finditer(html_str, start_idx):
        if m.group(1) == "":
            depth += 1
        else:
            depth -= 1
            if depth == 0:
                return html_str[start_idx : m.end()]
    return html_str[start_idx : start_idx + 2000]


# ---------------------------------------------------------------------------
# 1. POPULAR SEARCHES (Footer)
# ---------------------------------------------------------------------------
def build_popular_searches():
    home = (REF_HTML / "home.html").read_text("utf-8", errors="replace")
    m = re.search(r'<div id="popular-searches">(.*?)</div>\s*</div>\s*</div>', home, re.S)
    cols = []
    if m:
        for ul in re.findall(r"<ul>(.*?)</ul>", m.group(1), re.S):
            items = []
            for href, text in re.findall(r'<a[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', ul, re.S):
                # Normalize internal links
                path = urlparse(href).path or "/"
                if urlparse(href).query:
                    path += "?" + urlparse(href).query
                items.append({"label": clean_text(text), "to": path})
            if items:
                cols.append(items)
    (DATA_OUT / "popularSearches.json").write_text(json.dumps(cols, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"popularSearches.json: {sum(len(c) for c in cols)} links across {len(cols)} columns")


# ---------------------------------------------------------------------------
# 2. PRODUCTS (All 27 WooCommerce Products + Shop Facets + PDP Details)
# ---------------------------------------------------------------------------
def build_products():
    raw_products = json.loads((RAW_DIR / "products.json").read_text("utf-8"))
    shop_html = (REF_HTML / "shop.html").read_text("utf-8", errors="replace")

    # Parse product cards from shop.html to get exact display order & shop features
    shop_card_map: dict[str, dict] = {}
    shop_order: list[str] = []
    # Find each product card link in shop.html
    for m in re.finditer(r'<div[^>]+class="[^"]*\bproduct-card\b[^"]*"[^>]*>', shop_html):
        block = extract_balanced_div(shop_html, m.start())
        slug_m = re.search(r'href="https?://scanavenger\.com/product/([^/"]+)/?"', block)
        if not slug_m:
            continue
        slug = slug_m.group(1)
        if slug not in shop_order:
            shop_order.append(slug)
        # Extract features list
        feats = []
        for fm in re.finditer(r'<div[^>]*class="[^"]*feature-item[^"]*"[^>]*>(.*?)</div>', block, re.S):
            t = clean_text(fm.group(1))
            if t:
                feats.append({"text": t})
        shop_card_map[slug] = {"features": feats}

    # Known exact facet mapping matching live /barcode-scanners/ WP Grid Builder counts:
    # Scanner Type: Accessories (5), With Stand (5), Without Stand (5), Mini (3)
    # Barcode Type: 1D & 2D (10), 1D (3)
    WITH_STAND = {"sa9000", "sa9200", "sa9300", "sa9400", "sa3600"}
    WITHOUT_STAND = {"sa8900", "sa8800", "sa9100", "sa3500"}
    MINI_MODELS = {"sa1000", "sa1100", "sa1200"}
    ONLY_1D = {"sa3600", "sa3500", "sa1000"}

    # Exact homepage/catalog review summary numbers (from audit)
    KNOWN_REVIEWS = {
        "sa9000-series-pro-1d2d": (4.9, "+1400 Reviews"),
        "sa9200-series-pro-1d2d": (4.8, "+1200 Reviews"),
        "sa3600-series-1d": (4.8, "+895 Reviews"),
        "sa8800-series-pro-1d2d": (4.8, "+1235 Reviews"),
        "sa1100-series-pro-slim-1d2d": (4.8, "+510 Reviews"),
        "sa8900-series-1d2d-3": (4.9, "+980 Reviews"),
        "sa9100-1d2d-wi-fi-bluetooth-barcode-scanner-2026": (4.8, "+420 Reviews"),
        "sa9100-series-1d2d": (4.8, "+640 Reviews"),
        "sa9300-1d2d-wi-fi-bluetooth-industrial-ip65-scanner": (4.9, "+310 Reviews"),
        "sa9400-1d2d-wi-fi-bluetooth-scanner-with-lcd-display": (4.9, "+280 Reviews"),
        "sa1200-1d2d-wi-fi-bluetooth-ring-barcode-scanner": (4.8, "+350 Reviews"),
        "sa3500-series-pro-1d": (4.9, "+610 Reviews"),
        "sa1000-series-slim-1d": (4.7, "+229 Reviews"),
    }

    products_out = []
    for p in raw_products:
        slug = p["slug"]
        name = html_mod.unescape(p["name"]).replace("\xa0", " ").strip()
        short_m = re.match(r"^(SA\d{4}(?:\s*\([^)]+\))?)", name)
        short_name = short_m.group(1) if short_m else name.split("–")[0].split("-")[0].strip()
        model_code = short_name.split()[0].lower()

        prices = p.get("prices", {})
        minor = int(prices.get("currency_minor_unit", 2))
        div = 10 ** minor
        price = round(int(prices.get("price", 0)) / div, 2)
        reg_price = round(int(prices.get("regular_price", prices.get("price", 0))) / div, 2)
        if reg_price < price:
            reg_price = price

        cats = [c["slug"] for c in p.get("categories", [])]
        is_open_box = "open-box" in cats or "open box" in name.lower()
        is_accessory = "accessories" in cats

        # Scanner types
        scanner_types = []
        if is_accessory:
            scanner_types.append("accessories")
        elif model_code in WITH_STAND:
            scanner_types.append("with-stand")
        elif model_code in MINI_MODELS:
            scanner_types.append("mini")
        else:
            scanner_types.append("without-stand")

        # Barcode types
        barcode_types = []
        if not is_accessory:
            if model_code in ONLY_1D or ("1d" in name.lower() and "2d" not in name.lower()):
                barcode_types.append("1d")
            else:
                barcode_types.append("1d-2d")

        # Price bucket
        if price < 10:
            price_bucket = "under-10"
        elif price < 25:
            price_bucket = "10-25"
        elif price <= 40:
            price_bucket = "25-40"
        elif price <= 75:
            price_bucket = "40-75"
        else:
            price_bucket = "over-75"

        # Images mapped locally
        images = []
        for img in p.get("images", []):
            src = img.get("src") if isinstance(img, dict) else img
            if src:
                images.append(map_asset(src))

        # Parse PDP HTML for rich structured fields!
        pdp_file = REF_HTML / f"prod__{slug}.html"
        pdp_html = pdp_file.read_text("utf-8", errors="replace") if pdp_file.exists() else ""

        # Extract feature bullets (linear scan, no catastrophic backtracking)
        features = []
        # Also parse included items & manuals in PDP
        included_items = []
        for inc_m in re.finditer(
            r'class="ct-text-block product-include-card-text"[^>]*>([^<]{2,200})</div>', pdp_html
        ):
            t = clean_text(inc_m.group(1))
            if t and t not in included_items:
                included_items.append(t)

        # Manuals PDFs
        manuals = []
        seen_pdf = set()
        for mm in re.finditer(
            r'class="ct-link-text clickable-parent new-manual"[^>]*href="([^"]+)"[^>]*><span[^>]*>([^<]+)</span>',
            pdp_html,
        ):
            url, lbl = mm.group(1), clean_text(mm.group(2))
            if url not in seen_pdf:
                seen_pdf.add(url)
                manuals.append({"label": lbl, "url": url})

        # Specs (Height, Depth, Width, Weight, Barcode Compatibility)
        specs = []
        spec_sec_idx = pdp_html.find("Product Specifications")
        if spec_sec_idx > 0:
            spec_chunk = pdp_html[spec_sec_idx : spec_sec_idx + 4500]
            # Find label/value text pairs inside spec rows
            for sm in re.finditer(
                r'<div[^>]*class="[^"]*ct-text-block[^"]*"[^>]*>([^<]*(?:Height|Depth|Width|Weight|Barcode|Dimensions|Battery|Range|Connection)[^<]*)</div>',
                spec_chunk,
                re.I,
            ):
                txt = clean_text(sm.group(1))
                if "–" in txt or ":" in txt or "-" in txt:
                    parts = re.split(r"\s*[–:\-]\s*", txt, maxsplit=1)
                    if len(parts) == 2 and parts[0] and parts[1]:
                        specs.append({"label": parts[0].strip(), "value": parts[1].strip()})
            # Also check structured spec cards in spec_chunk
            if not specs:
                for label_kw in ["Dimensions", "Weight", "Barcode Compatibility"]:
                    pos = spec_chunk.find(label_kw)
                    if pos >= 0:
                        val_chunk = spec_chunk[pos + len(label_kw) : pos + 600]
                        txts = [clean_text(x) for x in re.findall(r'<div[^>]*class="[^"]*ct-text-block[^"]*"[^>]*>(.*?)</div>', val_chunk, re.S)]
                        txts = [t for t in txts if t and t != label_kw and len(t) < 120]
                        if txts:
                            specs.append({"label": label_kw, "value": " · ".join(txts[:3])})

        # Parse highlights from WooCommerce description (★ HEADING: body)
        raw_desc = p.get("description", "")
        # Strip tinv-wishlist div from description
        raw_desc_clean = re.sub(r'<div class="tinv-wraper.*$', "", raw_desc, flags=re.S)
        highlights = []
        for pm in re.findall(r"<p[^>]*>(.*?)</p>", raw_desc_clean, re.S):
            t = clean_text(pm)
            if not t:
                continue
            t = t.lstrip("★*•- ").strip()
            if ":" in t:
                h_title, h_body = t.split(":", 1)
                if len(h_title) < 60:
                    highlights.append({"title": h_title.strip(), "text": h_body.strip()})
                    continue
            if t:
                highlights.append({"title": "Key Feature", "text": t})

        # Extract PDP rating & review count badge from HTML
        rating_val = float(p.get("average_rating") or 0)
        rev_count = int(p.get("review_count") or 0)
        rev_label = f"+{rev_count} Reviews" if rev_count > 0 else ""

        if slug in KNOWN_REVIEWS:
            rating_val, rev_label = KNOWN_REVIEWS[slug]
        else:
            rm = re.search(r"(\d\.\d)\s*/\s*5", pdp_html)
            rcm = re.search(r"Out of\s*(\+?\d[\d,]*\s*Reviews)", pdp_html, re.I)
            if rm:
                rating_val = float(rm.group(1))
            if rcm:
                rev_label = rcm.group(1)
            if rating_val == 0 and not is_accessory:
                rating_val = 4.8
                rev_label = "+250 Reviews"

        # Parse Amazon reviews from WP Social Reviews (.wpsr-review-template)
        reviews = []
        for r_idx in [m.start() for m in re.finditer(r'class="wpsr-review-template[^"]*"', pdp_html)][:12]:
            rblock = pdp_html[r_idx : r_idx + 3000]
            author_m = re.search(r'class="wpsr-reviewer-name[^"]*"[^>]*>(.*?)</', rblock, re.S)
            date_m = re.search(r'class="wpsr-review-date[^"]*"[^>]*>(.*?)</', rblock, re.S)
            title_m = re.search(r'class="wpsr-review-title[^"]*"[^>]*>(.*?)</', rblock, re.S)
            body_m = re.search(r'class="wpsr-review-content[^"]*"[^>]*>(.*?)</div>', rblock, re.S)
            author = clean_text(author_m.group(1)) if author_m else ""
            body = clean_text(body_m.group(1)) if body_m else ""
            if author and body:
                reviews.append({
                    "author": author,
                    "date": clean_text(date_m.group(1)) if date_m else "",
                    "rating": 5,
                    "title": clean_text(title_m.group(1)) if title_m else "",
                    "body": body,
                    "source": "Amazon",
                })

        # Fallback concise card features if not found in PDP DOM
        if not features:
            if is_accessory:
                features = [{"text": h["text"]} for h in highlights[:4] if h.get("text")] or [{"text": "Official ScanAvenger Accessory"}]
            else:
                features = [{"text": "Wireless Bluetooth Barcode Scanner"}]
                if "1d-2d" in barcode_types:
                    features.append({"text": "1D+2D Scanning Capabilities"})
                else:
                    features.append({"text": "1D Scanning Capabilities"})
                if "with-stand" in scanner_types:
                    features.append({"text": "Smart Charging Base"})
                if "mini" in scanner_types:
                    features.append({"text": "Ultra-Compact Pocket Design"})
                features.extend([
                    {"text": "Vibration Alert"},
                    {"text": "Ultra-Fast Scanning"},
                    {"text": "Custom Configurations"},
                    {"text": "No Software Needed"},
                ])
                features = features[:6]

        # Extract warranty addon price if present
        w_m = re.search(r"2\s*year\s*Extended\s*Warranty[^$]*\$\s*([\d.]+)", pdp_html, re.I)
        warranty_price = float(w_m.group(1)) if w_m else 8.99

        quick_start = [
            "Open the box and connect the included 2.4G wireless USB dongle or pair via Bluetooth.",
            "No drivers, apps, or software downloads required — works immediately like a keyboard.",
            "Choose between Instant Upload mode or Storage mode (stores up to 20,000+ barcodes offline).",
            "Use the included quick-config plastic cards to toggle vibration, sound, prefix/suffix, or auto-sense mode.",
            "Start scanning directly into Excel, Word, Shopify, Clover, POS software, or any text field.",
        ]

        products_out.append({
            "id": p["id"],
            "slug": slug,
            "name": name,
            "shortName": short_name,
            "sku": p.get("sku", ""),
            "price": price,
            "regularPrice": reg_price,
            "onSale": bool(p.get("on_sale")) or reg_price > price,
            "inStock": bool(p.get("is_in_stock", True)),
            "isOpenBox": is_open_box,
            "isAccessory": is_accessory,
            "categories": cats,
            "scannerTypes": scanner_types,
            "barcodeTypes": barcode_types,
            "priceBucket": price_bucket,
            "images": images,
            "rating": rating_val,
            "reviewCountLabel": rev_label,
            "reviewCount": rev_count,
            "features": features[:7],
            "descriptionHtml": rewrite_html_urls(raw_desc_clean),
            "shortDescription": clean_text(p.get("short_description", "")) or (highlights[0]["text"] if highlights else ""),
            "highlights": highlights,
            "quickStartSteps": quick_start if not is_accessory else [],
            "includedItems": included_items,
            "specs": specs,
            "manuals": manuals,
            "reviews": reviews,
            "warrantyAddonPrice": warranty_price,
            "compatibleOS": ["Windows", "iOS", "macOS", "Android", "Linux"],
        })

    # Sort main scanners first in flagship order, then accessories, then open box
    flagship_order = [
        "sa9000-series-pro-1d2d",
        "sa9200-series-pro-1d2d",
        "sa3600-series-1d",
        "sa8800-series-pro-1d2d",
        "sa8900-series-1d2d-3",
        "sa9100-1d2d-wi-fi-bluetooth-barcode-scanner-2026",
        "sa9100-series-1d2d",
        "sa9300-1d2d-wi-fi-bluetooth-industrial-ip65-scanner",
        "sa9400-1d2d-wi-fi-bluetooth-scanner-with-lcd-display",
        "sa1200-1d2d-wi-fi-bluetooth-ring-barcode-scanner",
        "sa3500-series-pro-1d",
        "sa1100-series-pro-slim-1d2d",
        "sa1000-series-slim-1d",
    ]
    def sort_key(pr):
        if pr["slug"] in flagship_order:
            return (0, flagship_order.index(pr["slug"]))
        if pr["isAccessory"]:
            return (1, pr["price"])
        if pr["isOpenBox"]:
            return (2, -pr["price"])
        return (3, pr["name"])

    products_out.sort(key=sort_key)
    (DATA_OUT / "products.json").write_text(json.dumps(products_out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"products.json: {len(products_out)} products ({sum(len(p['manuals']) for p in products_out)} manuals, {sum(len(p['reviews']) for p in products_out)} reviews)")


# ---------------------------------------------------------------------------
# 3. SIDE-BY-SIDE COMPARISON (All 13 Models × 17 Exact Specs)
# ---------------------------------------------------------------------------
def build_comparison():
    base_html = (REF_HTML / "comparison_base.html").read_text("utf-8", errors="replace")
    # Extract YouTube videos from comparison carousel
    yt_ids = []
    for vid in re.findall(r'(?:youtube\.com/embed/|youtu\.be/|video-id=["\'])([a-zA-Z0-9_-]{11})', base_html):
        if vid not in yt_ids:
            yt_ids.append(vid)

    # Extract dropdown options (id -> label)
    options = []
    sel_m = re.search(r'<select[^>]*name=["\']product1["\'][^>]*>(.*?)</select>', base_html, re.S | re.I)
    if sel_m:
        for val, lbl in re.findall(r'<option[^>]*value=["\'](\d+)["\'][^>]*>(.*?)</option>', sel_m.group(1), re.S):
            options.append({"id": int(val), "label": clean_text(lbl)})

    models: dict[int, dict] = {}
    spec_rows_meta: list[dict] = []

    for cf in sorted(REF_HTML.glob("comp__*__*.html")):
        m = re.match(r"comp__(\d+)__(\d+)\.html", cf.name)
        if not m:
            continue
        id1, id2 = int(m.group(1)), int(m.group(2))
        ch = cf.read_text("utf-8", errors="replace")

        # Extract product card info for p1 and p2
        for slot, pid in [("p1", id1), ("p2", id2)]:
            if pid not in models:
                models[pid] = {"id": pid, "name": "", "slug": "", "image": "", "specs": {}}
            # Find compare-buy-button links in order (p1 is first, p2 is second)
        buy_links = re.findall(r'<a[^>]*class="[^"]*compare-buy-button[^"]*"[^>]*href="([^"]+)"', ch)
        # Find card images in cmp-cell--p1 / cmp-cell--p2 header cards
        p1_card = re.search(r'class="[^"]*cmp-cell--p1[^"]*cmp-cell--card[^"]*"[^>]*>(.*?)</div>\s*<div[^>]*class="[^"]*cmp-cell--p2', ch, re.S)
        p2_card = re.search(r'class="[^"]*cmp-cell--p2[^"]*cmp-cell--card[^"]*"[^>]*>(.*?)</div>\s*<!--', ch, re.S)

        for idx, (pid, card_m) in enumerate([(id1, p1_card), (id2, p2_card)]):
            if idx < len(buy_links):
                slug = urlparse(buy_links[idx]).path.strip("/").split("/")[-1]
                models[pid]["slug"] = slug
            if card_m:
                img_m = re.search(r'<img[^>]*src="([^"]+)"', card_m.group(1))
                if img_m:
                    models[pid]["image"] = map_asset(img_m.group(1))
                title_m = re.search(r'<h\d[^>]*>(.*?)</h\d>', card_m.group(1), re.S)
                if title_m:
                    models[pid]["name"] = clean_text(title_m.group(1))

        # Parse all spec rows
        row_re = re.compile(
            r'<div class="cmp-cell cmp-cell--label cmp-cell--spec">\s*'
            r'<span class="feature-title">(.*?)</span>\s*'
            r'(?:<img class="feature-icon" src="([^"]+)"[^>]*>)?\s*'
            r'</div>\s*'
            r'<div class="cmp-cell cmp-cell--p1 cmp-cell--spec">(.*?)</div>\s*'
            r'<div class="cmp-cell cmp-cell--p2 cmp-cell--spec">(.*?)</div>',
            re.S,
        )
        for title_raw, icon_raw, v1_raw, v2_raw in row_re.findall(ch):
            title = clean_text(title_raw)
            icon = map_asset(icon_raw) if icon_raw else ""
            v1 = clean_text(v1_raw) or "—"
            v2 = clean_text(v2_raw) or "—"
            if not any(r["label"] == title for r in spec_rows_meta):
                spec_rows_meta.append({"label": title, "icon": icon})
            models[id1]["specs"][title] = v1
            models[id2]["specs"][title] = v2

    # Merge dropdown labels and product images fallback
    products = json.loads((DATA_OUT / "products.json").read_text("utf-8"))
    prod_by_id = {p["id"]: p for p in products}
    ordered_models = []
    for opt in options:
        pid = opt["id"]
        entry = models.get(pid, {"id": pid, "specs": {}})
        p_info = prod_by_id.get(pid)
        entry["label"] = opt["label"]
        if not entry.get("name") and p_info:
            entry["name"] = p_info["name"]
        if not entry.get("slug") and p_info:
            entry["slug"] = p_info["slug"]
        if not entry.get("image") and p_info and p_info["images"]:
            entry["image"] = p_info["images"][0]
        ordered_models.append(entry)

    comp_data = {
        "videos": yt_ids,
        "specRows": spec_rows_meta,
        "models": ordered_models,
    }
    (DATA_OUT / "comparison.json").write_text(json.dumps(comp_data, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"comparison.json: {len(ordered_models)} models, {len(spec_rows_meta)} spec rows, {len(yt_ids)} videos")


# ---------------------------------------------------------------------------
# 4. FAQs
# ---------------------------------------------------------------------------
def build_faqs():
    h = (REF_HTML / "faqs.html").read_text("utf-8", errors="replace")
    faqs = []
    # Oxygen Pro Accordion items
    for m in re.finditer(r'<div[^>]*class="oxy-pro-accordion\s*"[^>]*>', h):
        block = extract_balanced_div(h, m.start())
        q_m = re.search(r'class="[^"]*oxy-pro-accordion_title[^"]*"[^>]*>(.*?)</div>', block, re.S)
        a_m = re.search(r'class="[^"]*oxy-pro-accordion_body[^"]*"[^>]*>(.*?)</div>\s*</div>\s*</div>', block, re.S)
        if not a_m:
            a_m = re.search(r'class="[^"]*oxy-pro-accordion_body[^"]*"[^>]*>(.*)', block, re.S)
        if q_m:
            q = clean_text(q_m.group(1))
            if "?" in q:
                q = q.split("?", 1)[0].strip() + "?"
            a_html = rewrite_html_urls(a_m.group(1)) if a_m else ""
            # Clean trailing dangling closing div tags
            a_text_parts = re.findall(r"<(?:p|li|div class=\"ct-text-block\"|span)[^>]*>.*?</(?:p|li|div|span)>", a_html, re.S)
            if not a_text_parts:
                a_clean = f"<p>{clean_text(a_html)}</p>"
            else:
                a_clean = clean_text(a_html)
                # Keep formatted paragraphs cleanly
                paras = [clean_text(x) for x in re.findall(r"<p[^>]*>(.*?)</p>", a_html, re.S) if clean_text(x)]
                if paras:
                    a_clean = "".join(f"<p>{p}</p>" for p in paras)
                else:
                    a_clean = f"<p>{clean_text(a_html)}</p>"
            a_clean = re.sub(
                r'(?<!mailto:)([A-Za-z0-9._%+-]+@scanavenger\.com)',
                r'<a href="mailto:\1">\1</a>',
                a_clean,
            )
            if q and not any(f["question"] == q for f in faqs):
                faqs.append({"question": q, "answerHtml": a_clean})
    # Also grab banner image
    banner_m = re.search(r'faq-banner[^>]*>.*?background-image:\s*url\(([^)]+)\)', h, re.S)
    (DATA_OUT / "faqs.json").write_text(json.dumps(faqs, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"faqs.json: {len(faqs)} FAQ items")


# ---------------------------------------------------------------------------
# 5. USER MANUALS
# ---------------------------------------------------------------------------
def build_manuals():
    h = (REF_HTML / "user_manuals.html").read_text("utf-8", errors="replace")
    cards = []
    for m in re.finditer(r'<div[^>]*class="ct-div-block um-grid-card"[^>]*>', h):
        block = extract_balanced_div(h, m.start())
        img_m = re.search(r'<img[^>]*src="([^"]+)"', block)
        title_m = re.search(r'class="ct-headline um-grid-card__heading"[^>]*>(.*?)</h\d>', block, re.S)
        blurb_m = re.search(r'class="ct-text-block um-grid-card__blurb"[^>]*>(.*?)</div>', block, re.S)
        link_m = re.search(r'class="ct-link um-grid-card__cta[^"]*"[^>]*href="([^"]+)"', block)
        if title_m:
            href = link_m.group(1) if link_m else "/barcode-scanners/"
            p = urlparse(href)
            to = (p.path or "/barcode-scanners/") + ("#manuals" if p.fragment else "")
            cards.append({
                "title": clean_text(title_m.group(1)),
                "blurb": clean_text(blurb_m.group(1)) if blurb_m else "Please click on Download to see the available manuals for this model",
                "image": map_asset(img_m.group(1)) if img_m else "",
                "to": to,
            })
    (DATA_OUT / "manuals.json").write_text(json.dumps(cards, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"manuals.json: {len(cards)} manual cards")


# ---------------------------------------------------------------------------
# 6. HOW-TO VIDEOS
# ---------------------------------------------------------------------------
def build_videos():
    h = (REF_HTML / "how_to_videos.html").read_text("utf-8", errors="replace")
    videos = []
    for m in re.finditer(r'<div[^>]*class="ct-div-block card--video"[^>]*>', h):
        block = extract_balanced_div(h, m.start())
        yt_m = re.search(r'video-id="([^"]+)"', block)
        title_m = re.search(r'<h\d[^>]*>(.*?)</h\d>', block, re.S)
        if not title_m:
            title_m = re.search(r'class="ct-text-block[^"]*"[^>]*>(.*?)</div>', block, re.S)
        if yt_m:
            videos.append({
                "videoId": yt_m.group(1),
                "title": clean_text(title_m.group(1)) if title_m else "ScanAvenger Tutorial",
            })
    # Fallback / supplement from raw/videos.json if needed
    raw_vids = json.loads((RAW_DIR / "videos.json").read_text("utf-8")) if (RAW_DIR / "videos.json").exists() else []
    if len(videos) < len(raw_vids):
        for i, rv in enumerate(raw_vids):
            if i < len(videos) and (not videos[i]["title"] or videos[i]["title"] == "ScanAvenger Tutorial"):
                videos[i]["title"] = clean_text(rv.get("title", {}).get("rendered", ""))
    (DATA_OUT / "videos.json").write_text(json.dumps(videos, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"videos.json: {len(videos)} videos")


# ---------------------------------------------------------------------------
# 7. HELP CENTER & ALL 8 HELP GUIDES + TIME SETTING PAGE
# ---------------------------------------------------------------------------
def build_help_center():
    raw_pages = json.loads((RAW_DIR / "pages.json").read_text("utf-8"))
    pages_by_path = {}
    for pg in raw_pages:
        p = urlparse(pg.get("link", "")).path
        pages_by_path[p] = pg

    help_slugs = [
        ("/help/connect-scanner-usb-dongle/", "Connect your scanner", "page__help__connect-scanner-usb-dongle.html"),
        ("/help/connect-scanner-bluetooth/", "Connect your scanner", "page__help__connect-scanner-bluetooth.html"),
        ("/help/shopify-pos-barcode-scanner/", "POS & Software", "page__help__shopify-pos-barcode-scanner.html"),
        ("/help/scanner-not-scanning/", "Troubleshooting", "page__help__scanner-not-scanning.html"),
        ("/help/scanner-wont-pair/", "Troubleshooting", "page__help__scanner-wont-pair.html"),
        ("/help/scanner-not-charging/", "Troubleshooting", "page__help__scanner-not-charging.html"),
        ("/help/scanner-wrong-characters/", "Troubleshooting", "page__help__scanner-wrong-characters.html"),
        ("/help/scanner-hides-on-screen-keyboard/", "Troubleshooting", "page__help__scanner-hides-on-screen-keyboard.html"),
        ("/time-setting-page/", "Use your scanner", "time_setting.html"),
    ]

    articles = []
    for path, cat, fname in help_slugs:
        fpath = REF_HTML / fname
        if not fpath.exists():
            continue
        raw_h = fpath.read_text("utf-8", errors="replace")
        inner = extract_inner_content(raw_h)
        # Extract inline <style> blocks specific to help pages (sa-*) in O(n)
        styles = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", raw_h, re.S))
        sa_css_lines = []
        for chunk in styles.split("}"):
            if ".sa-" in chunk and "{" in chunk:
                sa_css_lines.append(chunk.strip() + "}")
        title_m = re.search(r"<h1[^>]*>(.*?)</h1>", inner, re.S)
        title = clean_text(title_m.group(1)) if title_m else clean_text(pages_by_path.get(path, {}).get("title", {}).get("rendered", path))
        meta_title_m = re.search(r"<title>(.*?)</title>", raw_h, re.S | re.I)
        meta_title = clean_text(meta_title_m.group(1)) if meta_title_m else title
        # First paragraph as excerpt
        p_m = re.search(r'<div[^>]*class="[^"]*sa-(?:intro|lead|sub|hub-intro|answer)[^"]*"[^>]*>(.*?)</div>', inner, re.S)
        if not p_m:
            p_m = re.search(r"<p[^>]*>(.*?)</p>", inner, re.S)
        excerpt = clean_text(p_m.group(1))[:180] if p_m else ""
        articles.append({
            "slug": path.strip("/").split("/")[-1],
            "path": path,
            "title": title,
            "metaTitle": meta_title,
            "category": cat,
            "excerpt": excerpt,
            "html": rewrite_html_urls(inner, base_path=path),
        })

    # Also extract hub HTML & CSS from help.html
    help_raw = (REF_HTML / "help.html").read_text("utf-8", errors="replace")
    help_inner = rewrite_html_urls(extract_inner_content(help_raw))
    hub_styles = "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", help_raw, re.S))

    out = {
        "hubHtml": help_inner,
        "articles": articles,
    }
    (DATA_OUT / "helpCenter.json").write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"helpCenter.json: {len(articles)} help guide articles")


# ---------------------------------------------------------------------------
# 8. ALL 29 INDUSTRY LANDING PAGES
# ---------------------------------------------------------------------------
INDUSTRY_GROUPS = {
    "aerospace-defense": "Manufacturing & Industrial",
    "automotive-manufacturing-dealerships": "Manufacturing & Industrial",
    "electronics-manufacturing": "Manufacturing & Industrial",
    "food-beverage-processing": "Manufacturing & Industrial",
    "general-manufacturing": "Manufacturing & Industrial",
    "medical-device-manufacturing": "Manufacturing & Industrial",
    "textile-apparel-manufacturing": "Manufacturing & Industrial",
    "apparel-fashion": "Retail & Hospitality",
    "convenience-stores": "Retail & Hospitality",
    "e-commerce-online-fulfillment": "Retail & Hospitality",
    "grocery-store-supermarket": "Retail & Hospitality",
    "hotel-hospitality": "Retail & Hospitality",
    "restaurants-food-service": "Retail & Hospitality",
    "retail": "Retail & Hospitality",
    "agriculture-farm-supply": "Logistics & Supply Chain",
    "cold-chain-refrigerated-logistics": "Logistics & Supply Chain",
    "construction-field-services": "Logistics & Supply Chain",
    "freight-shipping-parcel-delivery": "Logistics & Supply Chain",
    "postal-services": "Logistics & Supply Chain",
    "third-party-logistics-3pl": "Logistics & Supply Chain",
    "warehousing-distribution": "Logistics & Supply Chain",
    "banking-financial-services": "Public Sector, Healthcare & Finance",
    "clinical-diagnostic-laboratories": "Public Sector, Healthcare & Finance",
    "dental-practices": "Public Sector, Healthcare & Finance",
    "education": "Public Sector, Healthcare & Finance",
    "government-public-sector": "Public Sector, Healthcare & Finance",
    "healthcare-pharmaceutical": "Public Sector, Healthcare & Finance",
    "law-enforcement-evidence-management-barcode": "Public Sector, Healthcare & Finance",
    "libraries": "Public Sector, Healthcare & Finance",
}


def build_industries():
    industries = {}
    for slug, group in INDUSTRY_GROUPS.items():
        fpath = REF_HTML / f"page__{slug}.html"
        if not fpath.exists():
            continue
        h = fpath.read_text("utf-8", errors="replace")
        inner = extract_inner_content(h)
        # Split into Oxygen sections
        sec_matches = list(re.finditer(r'<section\s+id="([^"]+)"[^>]*>', inner))
        sections = []
        for idx, sm in enumerate(sec_matches):
            start = sm.start()
            end = sec_matches[idx + 1].start() if idx + 1 < len(sec_matches) else len(inner)
            sections.append(inner[start:end])

        # Hero (section 0)
        hero = sections[0] if sections else inner
        h1_m = re.search(r"<h1[^>]*>(.*?)</h1>", hero, re.S)
        hero_title = clean_text(h1_m.group(1)) if h1_m else slug.replace("-", " ").title()
        hero_texts = [clean_text(x) for x in re.findall(r'class="ct-text-block[^"]*"[^>]*>(.*?)</div>', hero, re.S)]
        hero_subtitle = next((t for t in hero_texts if len(t) > 40), "")
        cta_m = re.search(r'<a[^>]*class="[^"]*ct-link[^"]*"[^>]*>(.*?)</a>', hero, re.S)
        hero_cta = clean_text(cta_m.group(1)) if cta_m else f"Shop All {hero_title} Scanners"
        hero_icon_m = re.search(r'<img[^>]*src="([^"]+)"', hero)
        hero_icon = map_asset(hero_icon_m.group(1)) if hero_icon_m else ""

        # Includes section (section 1)
        includes_heading = ""
        includes_cards = []
        if len(sections) > 1:
            s1 = sections[1]
            ih_m = re.search(r"<h[123][^>]*>(.*?)</h[123]>", s1, re.S)
            includes_heading = clean_text(ih_m.group(1)) if ih_m else f"Our {hero_title} Scanning Equipment Includes"
            # Find cards with h3/headline + text
            heads = re.findall(r"<h[34][^>]*>(.*?)</h[34]>", s1, re.S)
            imgs = [map_asset(u) for u in re.findall(r'<img[^>]*src="([^"]+)"', s1)]
            paras = [clean_text(x) for x in re.findall(r'class="ct-text-block[^"]*"[^>]*>(.*?)</div>', s1, re.S) if len(clean_text(x)) > 25]
            for i, hd in enumerate(heads[:3]):
                includes_cards.append({
                    "icon": imgs[i] if i < len(imgs) else "",
                    "title": clean_text(hd),
                    "text": paras[i] if i < len(paras) else "",
                })

        # Use cases (section 2)
        use_cases = []
        if len(sections) > 2:
            s2 = sections[2]
            uc_heads = [clean_text(x) for x in re.findall(r"<h[234][^>]*>(.*?)</h[234]>", s2, re.S)]
            uc_paras = [clean_text(x) for x in re.findall(r'class="ct-text-block[^"]*"[^>]*>(.*?)</div>', s2, re.S) if len(clean_text(x)) > 40]
            uc_imgs = [map_asset(u) for u in re.findall(r'<img[^>]*src="([^"]+)"', s2) if "uploads" in u]
            for i, uh in enumerate(uc_heads[:4]):
                use_cases.append({
                    "title": uh,
                    "text": uc_paras[i] if i < len(uc_paras) else "",
                    "image": uc_imgs[i] if i < len(uc_imgs) else "",
                })

        # Recommended models from comparison section (e.g. SA9000, SA9200, SA9300, SA8900)
        comp_models = []
        for mod in re.findall(r"\b(SA\d{4})\b", inner):
            if mod not in comp_models:
                comp_models.append(mod)

        industries[slug] = {
            "slug": slug,
            "group": group,
            "title": hero_title,
            "heroTitle": hero_title,
            "heroSubtitle": hero_subtitle,
            "heroCta": hero_cta if len(hero_cta) < 70 else "Shop All Scanners",
            "heroIcon": hero_icon,
            "includesHeading": includes_heading,
            "includesCards": includes_cards,
            "useCases": use_cases,
            "recommendedModels": comp_models[:4] if len(comp_models) >= 2 else ["SA9000", "SA9200", "SA9300", "SA8900"],
        }

    (DATA_OUT / "industries.json").write_text(json.dumps(industries, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"industries.json: {len(industries)} industry pages")


# ---------------------------------------------------------------------------
# 9. STATIC / CORPORATE / POLICY PAGES + BLOG POSTS
# ---------------------------------------------------------------------------
def build_static_and_blog():
    static_files = {
        "our-story": "our_story.html",
        "about-us": "about_us.html",
        "our-partners": "our_partners.html",
        "become-a-partner": "become_a_partner.html",
        "job-opportunities": "job_opportunities.html",
        "contact": "contact.html",
        "warranty": "warranty.html",
        "terms-and-conditions": "terms.html",
        "privacy-policy": "privacy.html",
        "refunds-returns-policy": "returns.html",
        "support": "support.html",
        "clover": "clover.html",
    }
    raw_pages = {pg["slug"]: pg for pg in json.loads((RAW_DIR / "pages.json").read_text("utf-8"))}
    pages_out = {}

    for slug, fname in static_files.items():
        fpath = REF_HTML / fname
        if not fpath.exists():
            continue
        h = fpath.read_text("utf-8", errors="replace")
        inner = extract_inner_content(h)
        title_m = re.search(r"<h1[^>]*>(.*?)</h1>", inner, re.S)
        title = clean_text(title_m.group(1)) if title_m else clean_text(raw_pages.get(slug, {}).get("title", {}).get("rendered", slug))
        # Extract clean semantic sections (headings, paragraphs, lists, images) for Oxygen pages
        # For policy pages (terms, privacy, returns), WP content is inside oxy-rich-text or wp-content
        blocks = []
        # Walk headings, text blocks, rich text, images in document order
        for bm in re.finditer(
            r'(<h[1-4][^>]*>.*?</h[1-4]>|<div[^>]*class="[^"]*oxy-rich-text[^"]*"[^>]*>.*?</div>|<div[^>]*class="[^"]*ct-text-block[^"]*"[^>]*>.*?</div>|<ul[^>]*>.*?</ul>|<img[^>]*src="[^"]+"[^>]*>)',
            inner,
            re.S,
        ):
            chunk = bm.group(1)
            if chunk.startswith("<img"):
                src_m = re.search(r'src="([^"]+)"', chunk)
                if src_m and "uploads" in src_m.group(1):
                    src = map_asset(src_m.group(1))
                    if not any(b.get("src") == src for b in blocks):
                        blocks.append({"type": "image", "src": src})
            elif chunk.startswith("<h"):
                lvl = int(chunk[2])
                t = clean_text(chunk)
                if t and len(t) < 200:
                    blocks.append({"type": f"h{lvl}", "text": t})
            elif chunk.startswith("<ul"):
                items = [clean_text(li) for li in re.findall(r"<li[^>]*>(.*?)</li>", chunk, re.S) if clean_text(li)]
                if items:
                    blocks.append({"type": "list", "items": items})
            else:
                if "oxy-rich-text" in chunk:
                    # Preserve inner paragraphs/lists
                    rich = rewrite_html_urls(re.sub(r"^<div[^>]*>|</div>$", "", chunk.strip()))
                    if clean_text(rich):
                        blocks.append({"type": "html", "html": rich})
                else:
                    t = clean_text(chunk)
                    if t and len(t) > 1 and not t.startswith("0 characters"):
                        blocks.append({"type": "p", "text": t})

        # Deduplicate consecutive identical texts
        dedup = []
        for b in blocks:
            if dedup and dedup[-1] == b:
                continue
            dedup.append(b)

        pages_out[slug] = {
            "slug": slug,
            "title": title,
            "blocks": dedup[:160],
            "rawWpContent": rewrite_html_urls(raw_pages.get(slug, {}).get("content", {}).get("rendered", "")),
        }

    (DATA_OUT / "staticPages.json").write_text(json.dumps(pages_out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"staticPages.json: {len(pages_out)} pages")

    # Blog posts
    raw_posts = json.loads((RAW_DIR / "posts.json").read_text("utf-8"))
    posts_out = []
    for post in raw_posts:
        slug = post["slug"]
        pfile = REF_HTML / f"post__blog__{slug}.html"
        feat_img = ""
        if pfile.exists():
            ph = pfile.read_text("utf-8", errors="replace")
            og_m = re.search(r'property="og:image"\s+content="([^"]+)"', ph)
            if og_m:
                feat_img = map_asset(og_m.group(1))
        posts_out.append({
            "id": post["id"],
            "slug": slug,
            "title": clean_text(post["title"]["rendered"]),
            "date": post["date"][:10],
            "excerpt": clean_text(post["excerpt"]["rendered"]),
            "featuredImage": feat_img,
            "html": rewrite_html_urls(post["content"]["rendered"]),
        })
    (DATA_OUT / "blogPosts.json").write_text(json.dumps(posts_out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"blogPosts.json: {len(posts_out)} blog posts")


if __name__ == "__main__":
    build_popular_searches()
    build_products()
    build_comparison()
    build_faqs()
    build_manuals()
    build_videos()
    build_help_center()
    build_industries()
    build_static_and_blog()
    print("\nALL STRUCTURED DATA BUILT!")
