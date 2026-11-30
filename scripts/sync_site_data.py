#!/usr/bin/env python3
"""
Sync public read-only JSON, HTML snapshots, reference CSS, fonts, and media assets
from https://scanavenger.com/ for a 1:1 local frontend rebuild.
"""
import concurrent.futures
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BASE_URL = "https://scanavenger.com"
ROOT = Path(__file__).resolve().parent.parent
REF_HTML = ROOT / "scripts" / "ref_html"
REF_CSS = ROOT / "scripts" / "ref_css"
DATA_DIR = ROOT / "src" / "data" / "raw"
PUBLIC_MEDIA = ROOT / "public" / "media"
PUBLIC_FONTS = ROOT / "public" / "fonts" / "ProximaNova"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "*/*",
    "Accept-Language": "en-US,en;q=0.9",
}

for d in (REF_HTML, REF_CSS, DATA_DIR, PUBLIC_MEDIA, PUBLIC_FONTS):
    d.mkdir(parents=True, exist_ok=True)


def fetch_bytes(url: str, timeout: int = 25) -> bytes:
    if url.startswith("//"):
        url = "https:" + url
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def fetch_text(url: str, timeout: int = 25) -> str:
    return fetch_bytes(url, timeout=timeout).decode("utf-8", errors="replace")


def fetch_json(url: str):
    return json.loads(fetch_text(url))


def safe_slug(path: str) -> str:
    s = path.strip("/").replace("/", "__")
    s = re.sub(r"[^a-zA-Z0-9_\-.]", "_", s)
    return s or "index"


def save_html(path: str, name: str | None = None) -> tuple[str, str]:
    fname = (name or safe_slug(path)) + ".html"
    out = REF_HTML / fname
    if out.exists() and out.stat().st_size > 500:
        return fname, out.read_text("utf-8", errors="replace")
    url = path if path.startswith("http") else BASE_URL + path
    try:
        html = fetch_text(url)
        out.write_text(html, encoding="utf-8")
        return fname, html
    except Exception as exc:
        print(f"  [WARN] Failed HTML {url}: {exc}")
        return fname, ""


def url_to_local_media(url: str) -> tuple[str, Path] | None:
    if url.startswith("//"):
        url = "https:" + url
    parsed = urllib.parse.urlparse(url)
    if "scanavenger.com" not in parsed.netloc:
        return None
    p = urllib.parse.unquote(parsed.path)
    # Match /wp-content/uploads/... or /jp/wp-content/uploads/...
    m = re.match(r"^/(?:([a-z]{2})/)?wp-content/uploads/(.+)$", p)
    if not m:
        return None
    region = m.group(1) or "us"
    rel = m.group(2).lstrip("/")
    # Skip PDFs in media sync (we keep links or download small ones separately)
    ext = Path(rel).suffix.lower()
    if ext not in {".png", ".jpg", ".jpeg", ".webp", ".svg", ".gif", ".ico"}:
        return None
    local_rel = f"/media/{region}/{rel}"
    local_path = PUBLIC_MEDIA / region / Path(rel)
    return local_rel, local_path


def download_asset(url: str) -> tuple[str, str | None]:
    mapped = url_to_local_media(url)
    if not mapped:
        return url, None
    local_rel, local_path = mapped
    if local_path.exists() and local_path.stat().st_size > 0:
        return url, local_rel
    local_path.parent.mkdir(parents=True, exist_ok=True)
    # Encode path cleanly for request
    clean_url = "https:" + url if url.startswith("//") else url
    parts = urllib.parse.urlsplit(clean_url)
    encoded_url = urllib.parse.urlunsplit(
        (parts.scheme, parts.netloc, urllib.parse.quote(urllib.parse.unquote(parts.path)), parts.query, "")
    )
    try:
        data = fetch_bytes(encoded_url, timeout=20)
        local_path.write_bytes(data)
        return url, local_rel
    except Exception:
        return url, None


def main():
    print("1. Fetching WordPress & WooCommerce JSON endpoints...")
    endpoints = {
        "products.json": f"{BASE_URL}/wp-json/wc/store/v1/products?per_page=100",
        "categories.json": f"{BASE_URL}/wp-json/wc/store/v1/products/categories?per_page=100",
        "pages.json": f"{BASE_URL}/wp-json/wp/v2/pages?per_page=100",
        "posts.json": f"{BASE_URL}/wp-json/wp/v2/posts?per_page=100",
        "videos.json": f"{BASE_URL}/wp-json/wp/v2/videos?per_page=100",
        "reviews.json": f"{BASE_URL}/wp-json/wp/v2/review?per_page=100",
        "scanner_types.json": f"{BASE_URL}/wp-json/wp/v2/scanner-type?per_page=100",
        "barcode_types.json": f"{BASE_URL}/wp-json/wp/v2/barcode-type?per_page=100",
        "price_tags.json": f"{BASE_URL}/wp-json/wp/v2/price-tag?per_page=100",
    }
    raw_data = {}
    for fname, url in endpoints.items():
        try:
            data = fetch_json(url)
            (DATA_DIR / fname).write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
            raw_data[fname] = data
            count = len(data) if isinstance(data, list) else len(data.keys())
            print(f"  OK {fname}: {count} entries")
        except Exception as exc:
            print(f"  [SKIP] {fname}: {exc}")

    print("\n2. Fetching homepage & reference stylesheets + Proxima Nova fonts...")
    _, home_html = save_html("/", "home")
    css_urls = re.findall(r'href=["\'](https?://scanavenger\.com[^"\']+\.css[^"\']*)["\']', home_html)
    key_css_patterns = [
        "ma_customfonts.css",
        "automatic.css",
        "universal.css",
        "2877.css",
        "610.css",
        "3073-header.css",
        "automatic-oxygen.css",
    ]
    font_urls = set()
    for cu in css_urls:
        matched = [pat for pat in key_css_patterns if pat in cu]
        if matched:
            cname = matched[0]
            try:
                css_text = fetch_text(cu)
                (REF_CSS / cname).write_text(css_text, encoding="utf-8")
                print(f"  OK CSS {cname} ({len(css_text)} bytes)")
                if cname == "ma_customfonts.css":
                    for fu in re.findall(r'url\(["\']?([^"\')]+Proxima[^"\')]+\.(?:otf|woff2|ttf))["\']?\)', css_text):
                        font_urls.add(fu)
            except Exception as exc:
                print(f"  [WARN] CSS {cname}: {exc}")

    print(f"  Found {len(font_urls)} Proxima Nova font files. Downloading...")
    for fu in sorted(font_urls):
        clean_fu = "https:" + fu if fu.startswith("//") else fu
        fname = urllib.parse.unquote(Path(urllib.parse.urlparse(clean_fu).path).name)
        target = PUBLIC_FONTS / fname
        if not target.exists():
            try:
                parts = urllib.parse.urlsplit(clean_fu)
                enc = urllib.parse.urlunsplit(
                    (parts.scheme, parts.netloc, urllib.parse.quote(urllib.parse.unquote(parts.path)), parts.query, "")
                )
                target.write_bytes(fetch_bytes(enc))
                print(f"    Font OK: {fname}")
            except Exception as exc:
                print(f"    [WARN] Font {fname}: {exc}")

    print("\n3. Fetching key interior pages, all 27 products, comparison pairs & industry pages...")
    pages_to_fetch: list[tuple[str, str]] = [
        ("/barcode-scanners/", "shop"),
        ("/open-box-scanners/", "open_box"),
        ("/side-by-side-comparison/", "comparison_base"),
        ("/help/", "help"),
        ("/support/", "support"),
        ("/user-manuals/", "user_manuals"),
        ("/faqs/", "faqs"),
        ("/how-to-videos/", "how_to_videos"),
        ("/time-setting-page/", "time_setting"),
        ("/blog/", "blog"),
        ("/our-story/", "our_story"),
        ("/about-us/", "about_us"),
        ("/our-partners/", "our_partners"),
        ("/become-a-partner/", "become_a_partner"),
        ("/job-opportunities/", "job_opportunities"),
        ("/contact/", "contact"),
        ("/warranty/", "warranty"),
        ("/terms-and-conditions/", "terms"),
        ("/privacy-policy/", "privacy"),
        ("/refunds-returns-policy/", "returns"),
        ("/clover/", "clover"),
        ("/cart/", "cart"),
        ("/checkout/", "checkout"),
        ("/wishlist/", "wishlist"),
        ("/my-account/", "my_account"),
    ]

    # Add help guides & industry pages from raw pages.json
    skip_slugs = {"home-new", "home-old", "home-new-old", "newhome", "test-1", "sample-page", "new-cart", "test-cart", "checkout-2"}
    already_paths = {p for p, _ in pages_to_fetch}
    for pg in raw_data.get("pages.json", []):
        slug = pg.get("slug", "")
        link = pg.get("link", "")
        if not link or slug in skip_slugs:
            continue
        parsed_path = urllib.parse.urlparse(link).path
        if parsed_path not in already_paths and parsed_path != "/":
            pages_to_fetch.append((parsed_path, "page__" + safe_slug(parsed_path)))
            already_paths.add(parsed_path)

    # Add blog posts
    for post in raw_data.get("posts.json", []):
        parsed_path = urllib.parse.urlparse(post.get("link", "")).path
        if parsed_path:
            pages_to_fetch.append((parsed_path, "post__" + safe_slug(parsed_path)))

    # Add all 27 product pages
    for prod in raw_data.get("products.json", []):
        parsed_path = urllib.parse.urlparse(prod.get("permalink", "")).path
        if parsed_path:
            pages_to_fetch.append((parsed_path, "prod__" + prod["slug"]))

    # Fetch comparison base first to discover all product IDs in select dropdown
    _, comp_html = save_html("/side-by-side-comparison/", "comparison_base")
    comp_ids = []
    sel_match = re.search(r'<select[^>]*name=["\']product1["\'][^>]*>(.*?)</select>', comp_html, re.S | re.I)
    if sel_match:
        for opt_val in re.findall(r'<option[^>]*value=["\'](\d+)["\']', sel_match.group(1)):
            if opt_val not in comp_ids:
                comp_ids.append(opt_val)
    print(f"  Discovered {len(comp_ids)} comparison model IDs: {comp_ids}")
    for i in range(0, len(comp_ids), 2):
        p1 = comp_ids[i]
        p2 = comp_ids[i + 1] if i + 1 < len(comp_ids) else comp_ids[0]
        pages_to_fetch.append((f"/side-by-side-comparison/?product1={p1}&product2={p2}", f"comp__{p1}__{p2}"))

    print(f"  Fetching {len(pages_to_fetch)} HTML pages concurrently...")
    html_blobs = [home_html, comp_html]
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = [ex.submit(save_html, path, name) for path, name in pages_to_fetch]
        for fut in concurrent.futures.as_completed(futs):
            _, h = fut.result()
            if h:
                html_blobs.append(h)
    print(f"  Saved {len(list(REF_HTML.glob('*.html')))} HTML files.")

    print("\n4. Collecting & downloading site images/SVGs locally...")
    media_urls = set()
    # From products.json
    for prod in raw_data.get("products.json", []):
        for img in prod.get("images", []):
            src = img.get("src") if isinstance(img, dict) else img
            if src:
                media_urls.add(src)
    # From all fetched HTML pages (src, data-src, data-lazy-src, url(...))
    img_regex = re.compile(
        r'(?:https?:)?//scanavenger\.com/(?:[a-z]{2}/)?wp-content/uploads/[^\s"\'()<>]+?\.(?:png|jpg|jpeg|webp|svg|gif)',
        re.I,
    )
    for blob in html_blobs:
        for m in img_regex.findall(blob):
            # Exclude tiny WP resized duplicates when unneeded? Keep exact URLs referenced!
            u = "https:" + m if m.startswith("//") else m
            # Clean trailing punctuation
            u = u.rstrip(".,;")
            if "/mx/" in u:
                continue
            media_urls.add(u)

    # Also check CSS files for background images
    for css_file in REF_CSS.glob("*.css"):
        for m in img_regex.findall(css_file.read_text("utf-8", errors="replace")):
            u = "https:" + m if m.startswith("//") else m
            if "/mx/" not in u:
                media_urls.add(u)

    print(f"  Found {len(media_urls)} unique scanavenger.com image/SVG URLs. Downloading...")
    asset_map = {}
    ok_count = 0
    fail_count = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        for orig_url, local_rel in ex.map(download_asset, sorted(media_urls)):
            if local_rel:
                asset_map[orig_url] = local_rel
                ok_count += 1
            else:
                fail_count += 1

    (ROOT / "src" / "data" / "assetMap.json").write_text(
        json.dumps(asset_map, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(f"  Downloaded/verified {ok_count} media assets ({fail_count} skipped/404).")
    print("\nDONE!")


if __name__ == "__main__":
    main()
