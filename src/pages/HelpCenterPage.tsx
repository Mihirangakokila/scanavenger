import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface GuideLink {
  label: string;
  to?: string;
  soon?: boolean;
  slug: string;
}

interface HelpCategoryCard {
  id: string;
  title: string;
  desc: string;
  guides: GuideLink[];
}

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';
const HELP_TITLE = 'ScanAvenger Help Center: Setup & Troubleshooting';

const SA_KEYWORDS: Record<string, string> = {
  'connect-scanner-usb-dongle':
    'usb dongle receiver 2.4g wireless pair pairing computer laptop pc mac',
  'connect-scanner-bluetooth':
    'bluetooth pair pairing iphone ipad android phone tablet wireless hid',
  'connect-scanner-usb-cable': 'usb cable wired plug',
  'find-scanner-model-number': 'model number label sticker which model series',
  'time-setting-page': 'date time clock timestamp',
  'storage-mode-inventory-scanning': 'storage mode inventory offline batch memory upload',
  'shopify-pos-barcode-scanner': 'shopify pos admin hid mode point of sale ipad iphone',
  'clover-barcode-scanner': 'clover pos point of sale',
  'scanner-not-scanning': 'not scanning not reading no beep beeps laser light barcode',
  'scanner-wont-pair': 'pair pairing disconnect disconnecting connection lost bluetooth dongle',
  'scanner-not-charging': 'charge charging battery power turn on dead cable base switch',
  'scanner-wrong-characters':
    'wrong characters symbols letters keyboard language azerty usps extra digits',
  'scanner-hides-on-screen-keyboard':
    'keyboard on-screen disappears hidden iphone ipad android tablet phone',
  'reset-scanner-factory-settings': 'reset factory default settings restore',
};

const HELP_CATEGORIES: HelpCategoryCard[] = [
  {
    id: 'connect',
    title: 'Connect your scanner',
    desc: 'Pair your scanner with a computer, phone, tablet or POS.',
    guides: [
      {
        label: 'Connect with the USB Dongle',
        to: '/help/connect-scanner-usb-dongle/',
        slug: 'connect-scanner-usb-dongle',
      },
      {
        label: 'Connect via Bluetooth',
        to: '/help/connect-scanner-bluetooth/',
        slug: 'connect-scanner-bluetooth',
      },
      {
        label: 'Connect with a USB cable',
        soon: true,
        slug: 'connect-scanner-usb-cable',
      },
    ],
  },
  {
    id: 'use',
    title: 'Use your scanner',
    desc: 'Settings, features and everyday use.',
    guides: [
      {
        label: "Find your scanner's model number",
        soon: true,
        slug: 'find-scanner-model-number',
      },
      {
        label: "Set your scanner's date and time",
        to: '/time-setting-page/',
        slug: 'time-setting-page',
      },
      {
        label: 'Use Storage Mode (inventory scanning)',
        soon: true,
        slug: 'storage-mode-inventory-scanning',
      },
    ],
  },
  {
    id: 'pos',
    title: 'POS & Software',
    desc: 'Set up your scanner with your point of sale or software.',
    guides: [
      {
        label: 'Shopify POS and Shopify Admin',
        to: '/help/shopify-pos-barcode-scanner/',
        slug: 'shopify-pos-barcode-scanner',
      },
      {
        label: 'Clover',
        soon: true,
        slug: 'clover-barcode-scanner',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    desc: 'Most common solutions in a few steps.',
    guides: [
      {
        label: 'Scanner not scanning',
        to: '/help/scanner-not-scanning/',
        slug: 'scanner-not-scanning',
      },
      {
        label: "Scanner won't pair or is disconnecting",
        to: '/help/scanner-wont-pair/',
        slug: 'scanner-wont-pair',
      },
      {
        label: "Scanner not charging or won't turn on",
        to: '/help/scanner-not-charging/',
        slug: 'scanner-not-charging',
      },
      {
        label: 'Scanner types wrong characters',
        to: '/help/scanner-wrong-characters/',
        slug: 'scanner-wrong-characters',
      },
      {
        label: 'On-screen keyboard disappears',
        to: '/help/scanner-hides-on-screen-keyboard/',
        slug: 'scanner-hides-on-screen-keyboard',
      },
      {
        label: 'Reset your scanner to factory settings',
        soon: true,
        slug: 'reset-scanner-factory-settings',
      },
    ],
  },
];

const RESOURCE_LINKS = [
  {
    title: 'User manuals',
    sub: 'Full manuals for every model',
    to: '/user-manuals/',
  },
  {
    title: 'How-to videos',
    sub: 'Connection and troubleshooting videos',
    to: '/how-to-videos/',
  },
  {
    title: 'Set the date and time',
    sub: "Sync the scanner's clock",
    to: '/time-setting-page/',
  },
  {
    title: 'Orders, shipping and returns',
    sub: 'Answers about your order',
    to: '/faqs/',
  },
];

export const HelpCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [resultsOpen, setResultsOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = HELP_TITLE;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  useEffect(() => {
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      const el = document.getElementById(id);
      if (el) {
        window.requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    }
  }, [location.hash]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setResultsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const searchableGuides = useMemo(
    () =>
      HELP_CATEGORIES.flatMap((cat) =>
        cat.guides
          .filter((g) => !g.soon && g.to)
          .map((g) => ({
            title: g.label,
            to: g.to as string,
            cat: cat.title,
            text: `${g.label} ${cat.title} ${SA_KEYWORDS[g.slug] || ''}`.toLowerCase(),
          }))
      ),
    []
  );

  const hits = useMemo(() => {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return searchableGuides
      .filter((g) => words.every((w) => g.text.includes(w)))
      .sort(
        (a, b) =>
          Number(b.title.toLowerCase().includes(words[0])) -
          Number(a.title.toLowerCase().includes(words[0]))
      )
      .slice(0, 8);
  }, [query, searchableGuides]);

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && hits.length > 0) {
      e.preventDefault();
      setResultsOpen(true);
      setActiveIdx((prev) => (prev + 1 + hits.length) % hits.length);
    } else if (e.key === 'ArrowUp' && hits.length > 0) {
      e.preventDefault();
      setResultsOpen(true);
      setActiveIdx((prev) => (prev - 1 + hits.length) % hits.length);
    } else if (e.key === 'Enter' && resultsOpen && hits.length > 0) {
      e.preventDefault();
      const target = hits[activeIdx >= 0 ? activeIdx : 0];
      if (target) navigate(target.to);
    } else if (e.key === 'Escape') {
      setQuery('');
      setResultsOpen(false);
      setActiveIdx(-1);
    }
  };

  const scrollToAnchor = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showDropdown = resultsOpen && query.trim().length > 0;

  return (
    <section id="section-2-9109" className="ct-section sa-page sa-hub">
      <div className="ct-section-inner-wrap">
        {/* 1. HERO: TITLE, INTRO, SEARCH, POPULAR PILLS (#div_block-3-9109) */}
        <div id="div_block-3-9109" className="ct-div-block sa-hub-hero">
          <h1 id="headline-4-9109" className="ct-headline sa-title">
            How can we help?
          </h1>
          <div id="text_block-5-9109" className="ct-text-block sa-hub-intro">
            Setup guides, troubleshooting and answers for your ScanAvenger barcode scanner.
          </div>

          <div id="div_block-6-9109" className="ct-div-block sa-search" ref={searchBoxRef}>
            <input
              type="search"
              className="sa-search-input"
              placeholder='Search guides, e.g. "Bluetooth"'
              aria-label="Search the Help Center"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setResultsOpen(true);
                setActiveIdx(-1);
              }}
              onFocus={() => {
                if (query.trim()) setResultsOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
            />
            <ul className="sa-search-results" hidden={!showDropdown}>
              {hits.length === 0 ? (
                <li className="sa-search-empty">
                  No guides found yet.{' '}
                  <Link
                    to="/contact/"
                    style={{ display: 'inline', padding: 0 }}
                    onClick={() => setResultsOpen(false)}
                  >
                    Contact our team
                  </Link>
                </li>
              ) : (
                hits.map((g, idx) => (
                  <li key={g.to}>
                    <Link
                      to={g.to}
                      className={idx === activeIdx ? 'is-active' : undefined}
                      onClick={() => setResultsOpen(false)}
                    >
                      {g.title}
                      <span>{g.cat}</span>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div id="_rich_text-7-9109" className="oxy-rich-text sa-quick">
            <p>
              Popular:{' '}
              <Link to="/help/connect-scanner-bluetooth/">Bluetooth pairing</Link>{' '}
              <Link to="/help/scanner-not-scanning/">Scanner not scanning</Link>{' '}
              <a href="#find-your-model" onClick={(e) => scrollToAnchor(e, 'find-your-model')}>
                Find my model
              </a>{' '}
              <Link to="/help/shopify-pos-barcode-scanner/">Shopify</Link>
            </p>
          </div>
        </div>

        {/* 2. NO-DRIVERS BANNER (#div_block-8-9109) */}
        <div id="div_block-8-9109" className="ct-div-block">
          <div id="_rich_text-9-9109" className="oxy-rich-text sa-nodriver">
            <p>
              <strong>No drivers or software required.</strong> ScanAvenger scanners work like
              keyboards, entering scanned barcode data wherever text input is supported.
            </p>
          </div>
        </div>

        {/* 3. CATEGORY CARDS 2x2 GRID (#div_block-10-9109) */}
        <div id="div_block-10-9109" className="ct-div-block sa-cats">
          {HELP_CATEGORIES.map((cat) => (
            <div key={cat.id} className={`ct-div-block sa-card sa-id-${cat.id}`}>
              <span id={cat.id} className="sa-anchor" />
              <h2 className="ct-headline sa-card-title">{cat.title}</h2>
              <div className="ct-text-block sa-card-desc">{cat.desc}</div>
              <div className="ct-div-block sa-guides">
                {cat.guides.map((g) =>
                  g.soon || !g.to ? (
                    <a
                      key={g.slug}
                      className="ct-link-text sa-guide sa-soon"
                      href=""
                      onClick={(e) => e.preventDefault()}
                      aria-disabled="true"
                      tabIndex={-1}
                    >
                      {g.label}
                    </a>
                  ) : (
                    <Link key={g.slug} className="ct-link-text sa-guide" to={g.to}>
                      {g.label}
                    </Link>
                  )
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 4. NEW TO YOUR SCANNER? (#div_block-41-9109) */}
        <div id="div_block-41-9109" className="ct-div-block sa-new-scanner">
          <h2 id="headline-42-9109" className="ct-headline">
            New to your scanner?
          </h2>
          <div id="_rich_text-43-9109" className="oxy-rich-text">
            <p>Most customers are scanning within a couple of minutes:</p>
            <ol>
              <li>Charge the scanner.</li>
              <li>
                Plug the USB Dongle into your computer and wait about 30 seconds. The scanner pairs
                automatically.
              </li>
              <li>Open a text editor such as Notepad or Word and scan a barcode.</li>
            </ol>
            <p>
              Using a phone or tablet? See{' '}
              <Link to="/help/connect-scanner-bluetooth/">Connect via Bluetooth</Link>.
            </p>
          </div>
        </div>

        {/* 5. FIND YOUR MODEL 2-COLUMN SPLIT + SCANNER LABEL PHOTO (#div_block-44-9109) */}
        <div id="div_block-44-9109" className="ct-div-block sa-split">
          <div id="div_block-45-9109" className="ct-div-block sa-id-find-your-model">
            <span id="find-your-model" className="sa-anchor" />
            <h2 id="headline-46-9109" className="ct-headline">
              Find your model
            </h2>
            <div id="_rich_text-47-9109" className="oxy-rich-text">
              <p>
                Your scanner’s model number is printed on the label, usually next to the trigger.
                The last two digits can vary by production batch: for example, an SA9213 is an
                SA9200 Series scanner.
              </p>
              <p>Knowing your model helps you find the right manual and guide.</p>
            </div>
          </div>
          <img
            id="image-48-9109"
            alt="ScanAvenger Barcode Scanner Label with Model Number and Serial Number"
            src="/media/us/2026/10/Image_20260901030327_1118_9.png"
            className="ct-image"
          />
        </div>

        {/* 6. MANUALS AND RESOURCES 2x2 GRID (#div_block-49-9109) */}
        <div id="div_block-49-9109" className="ct-div-block">
          <h2 id="headline-50-9109" className="ct-headline">
            Manuals and resources
          </h2>
          <div id="_rich_text-51-9109" className="oxy-rich-text">
            <ul className="sa-links">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.title}>
                  <Link to={item.to}>
                    {item.title}
                    <span>{item.sub}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 7. STILL NEED HELP? SOFT-BLUE SUPPORT BOX (#div_block-52-9109) */}
        <div id="div_block-52-9109" className="ct-div-block sa-help">
          <h2 id="headline-53-9109" className="ct-headline">
            Still need help?
          </h2>
          <div id="_rich_text-54-9109" className="oxy-rich-text sa-help-links">
            <p>Our support team is available 24/7.</p>
            <p>
              <Link to="/contact/">Contact form</Link> |{' '}
              <a href="mailto:helpdesk@scanavenger.com">helpdesk@scanavenger.com</a> |{' '}
              <a href="tel:+14244446929">+1 (424) 444-6929</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
