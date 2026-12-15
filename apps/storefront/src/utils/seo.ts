const SITE_ORIGIN = 'https://scanavenger.com';
const DEFAULT_DESC =
  'Shop ScanAvenger wireless Bluetooth 1D & 2D barcode and QR scanners. Plug-and-play setup with Windows, Mac, iOS, Android & POS systems. Free standard shipping & 90-day money-back guarantee.';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/media/us/2023/10/SA9000-Sale-photo.png`;

export interface SeoConfig {
  title?: string;
  description?: string;
  pathname: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function setPageJsonLd(data: Record<string, unknown> | null) {
  const existing = document.getElementById('sa-page-jsonld');
  if (!data) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'sa-page-jsonld';
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(script);
}

const NOINDEX_PREFIXES = ['/cart', '/new-cart', '/checkout', '/my-account', '/wishlist'];

const ROUTE_DESCRIPTIONS: Record<string, string> = {
  '/': DEFAULT_DESC,
  '/barcode-scanners/':
    'Browse all ScanAvenger wireless, Bluetooth, 1D, 2D, mini, and industrial barcode scanners with free standard shipping and 90-day money-back guarantee.',
  '/open-box-scanners/':
    'Save on certified Open Box – Like New ScanAvenger wireless barcode scanners, fully tested and backed by our warranty and 24/7 support.',
  '/side-by-side-comparison/':
    'Compare ScanAvenger wireless 1D and 2D barcode scanner models side by side across battery life, range, charging stand, vibration, and durability.',
  '/help/':
    'ScanAvenger Help Center: setup guides, USB dongle & Bluetooth pairing instructions, Shopify POS setup, date/time sync, and troubleshooting.',
  '/support/':
    'ScanAvenger Support: access user manuals, warranty info, FAQs, how-to videos, contact options, and partner inquiries.',
  '/clover/':
    'Exclusive Clover & ScanAvenger partnership: get the plug-and-play SA9000 Series Pro barcode scanner with 7% discount using code Clover07.',
  '/blog/':
    'Read ScanAvenger articles on wireless barcode scanning, healthcare patient safety, e-commerce order fulfillment, and inventory management.',
  '/user-manuals/':
    'Download official PDF user manuals and quick-start configuration guides for every ScanAvenger barcode scanner model.',
  '/faqs/':
    'Frequently asked questions about ScanAvenger barcode scanners, shipping, returns, warranty extensions, and bulk orders.',
  '/how-to-videos/':
    'Watch ScanAvenger how-to setup and troubleshooting videos for Bluetooth pairing, USB dongle connection, and scanner configuration.',
  '/contact/':
    'Contact ScanAvenger 24/7 customer support by phone, email, or message form. Average response time under 20 minutes.',
  '/warranty/':
    'Learn about ScanAvenger’s 1-year standard warranty, free 6-month extension, and 2-year extended warranty coverage.',
};

export function applyRouteSeo(cfg: SeoConfig) {
  const normalizedPath = cfg.pathname === '/' ? '/' : `${cfg.pathname.replace(/\/+$/, '')}/`;
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
  const isNoindex =
    cfg.noindex ?? NOINDEX_PREFIXES.some((p) => normalizedPath.startsWith(p));
  const desc = cfg.description || ROUTE_DESCRIPTIONS[normalizedPath] || DEFAULT_DESC;
  const title = cfg.title || document.title;
  const img = cfg.ogImage
    ? cfg.ogImage.startsWith('http')
      ? cfg.ogImage
      : `${SITE_ORIGIN}${cfg.ogImage}`
    : DEFAULT_IMAGE;

  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', desc);
  upsertMeta('name', 'robots', isNoindex ? 'noindex, follow' : 'index, follow');

  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', desc);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', cfg.ogType || 'website');
  upsertMeta('property', 'og:image', img);

  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', desc);
  upsertMeta('name', 'twitter:image', img);

  if (cfg.jsonLd !== undefined) {
    setPageJsonLd(cfg.jsonLd);
  }
}
