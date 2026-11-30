import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Phone } from 'lucide-react';
import staticPages from '../data/staticPages.json';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

interface PageBlock {
  type: string;
  text?: string;
  html?: string;
  src?: string;
  items?: string[];
}

interface StaticPageEntry {
  slug: string;
  title: string;
  blocks: PageBlock[];
  rawWpContent: string;
}

const PAGES_MAP = staticPages as Record<string, StaticPageEntry>;

const STRAY_BOILERPLATE = [
  'free standard shipping and 90-day money-back guarantee',
  'order today! - limited offer',
  'expires in :',
  'for customer support, please call us at',
  'choose another country or region',
  'already have an account',
  'dont have an account',
  'or continue with',
];

function isCleanBodyText(text?: string): boolean {
  if (!text) return false;
  const low = text.toLowerCase().trim();
  if (low.length < 3) return false;
  return !STRAY_BOILERPLATE.some((s) => low.includes(s));
}

const STORY_TIMELINE_ITEMS = [
  {
    icon: '/media/us/2024/11/passion-1-1.png',
    underline: '/media/us/2024/11/Frame-1000005867.png',
    title: 'Everything started with passion',
    blurb:
      'Our mission is to provide reliable and simple scanning solutions that make your workflow smoother. We always put our customers first, so we gathered a group of passionate scanning enthusiasts, including hardware engineers, IT developers, and digital marketing experts, united by the aspiration to engineer the most user-friendly barcode scanner.',
  },
  {
    icon: '/media/us/2024/11/reliability-1.png',
    underline: '/media/us/2024/11/Frame-1000005867-1.png',
    title: 'Dependable Support',
    blurb:
      "We understand that even the best technology needs support, which is why we offer 24/7 customer service. Whether it's a quick question or an urgent need, our team of highly trained technicians are always here to help. With ScanAvenger, you’re never left waiting.",
  },
  {
    icon: '/media/us/2024/11/creativity-1.png',
    underline: '/media/us/2024/11/Frame-1000005867-2.png',
    title: 'Innovating for a Better Tomorrow',
    blurb:
      'While staying ahead of industry demands, our focus so create solutions that evolve with your business, helping you stay competitive while improving efficiency and reducing processing times. Each ScanAvenger barcode scanner is meticulously crafted from premium materials and rigorously tested before being carefully packed. Our engineers ensure that each scanner is expertly assembled, guaranteeing you reliable and efficient scanning.',
  },
  {
    icon: '/media/us/2024/11/easy-1.png',
    underline: '/media/us/2024/11/Frame-1000005867-3.png',
    title: 'Effortless Scanning, Elevated',
    blurb:
      'Today, ScanAvenger stands as one of the fastest-growing brands of Barcode Scanners in the US market, with hundreds of thousands of barcode scanners sold nationwide. At ScanAvenger, we’re not just selling scanners—we’re providing a solution you can count on. Experience the difference with our technology that we designed looking for simplicity, efficiency and where every interaction is a step towards a better experience.',
  },
];

export const OurStoryPage: React.FC = () => {
  const statsRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const [counts, setCounts] = useState({ customers: 202000, years: 7, satisfaction: 99 });
  const [hasAnimatedStats, setHasAnimatedStats] = useState(false);
  const [lineProgress, setLineProgress] = useState(0);
  const [activeMarkers, setActiveMarkers] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    document.title = 'Our Story - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  // Animate 3 counters smoothly when scrolled into view (matches oxygen_init_counter)
  useEffect(() => {
    const el = statsRef.current;
    if (!el || hasAnimatedStats) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setHasAnimatedStats(true);
        const start = performance.now();
        const duration = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setCounts({
            customers: Math.round(202000 * eased),
            years: Math.round(7 * eased),
            satisfaction: Math.round(99 * eased),
          });
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasAnimatedStats]);

  // Scroll-linked timeline vertical blue progress line & active numbered markers
  useEffect(() => {
    const updateTimeline = () => {
      const container = timelineRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const mid = window.innerHeight * 0.5;
      const markers = Array.from(
        container.querySelectorAll<HTMLElement>('.sa-story-tl-marker-circle')
      );
      if (markers.length > 0) {
        const firstRect = markers[0].getBoundingClientRect();
        const lastRect = markers[markers.length - 1].getBoundingClientRect();
        const startY = firstRect.top + firstRect.height / 2;
        const endY = lastRect.top + lastRect.height / 2;
        const total = Math.max(1, endY - startY);
        const ratio = Math.max(0, Math.min(1, (mid - startY) / total));
        setLineProgress(ratio);
        setActiveMarkers(markers.map((m) => m.getBoundingClientRect().top + m.offsetHeight / 2 <= mid));
      } else {
        const ratio = Math.max(0, Math.min(1, (mid - rect.top) / Math.max(1, rect.height)));
        setLineProgress(ratio);
      }
    };
    updateTimeline();
    window.addEventListener('scroll', updateTimeline, { passive: true });
    window.addEventListener('resize', updateTimeline);
    return () => {
      window.removeEventListener('scroll', updateTimeline);
      window.removeEventListener('resize', updateTimeline);
    };
  }, []);

  return (
    <>
      {/* Section 1: Hero Banner (#section-2-3744) */}
      <section className="sa-story-hero">
        <div className="sa-container">
          <div className="sa-story-hero-inner">
            <img
              src="/media/us/2024/11/Vector-6.png"
              alt="ScanAvenger"
              className="sa-story-hero-logo"
            />
            <h1 className="sa-story-hero-h1">Efficiency at Your Fingertips</h1>
            <div className="sa-story-hero-sub">Unlock it with ScanAvenger</div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Story Split + Honeycomb Overlay (#section-7-3744) */}
      <section className="sa-story-intro-section">
        <img
          src="/media/us/2024/11/Mask-group-1.png"
          alt=""
          aria-hidden="true"
          className="sa-story-honeycomb"
        />
        <div className="sa-container">
          <div className="sa-story-intro-row">
            <div className="sa-story-intro-left">
              <h2 className="sa-story-intro-h2">Our Story</h2>
              <div className="sa-story-intro-body">
                ScanAvenger was founded in Australia in 2018 after years of challenging experiences
                with various barcode scanners. We encountered countless issues—either with the
                products themselves or with inexistent support from manufacturers. Motivated, we
                set out to create a solution that addresses the reliability of barcode scanners and
                the importance of premium customer service.&nbsp;
                <br />
                <br />
                We applied a data-driven approach and zero tolerance to any compromise in terms of
                the quality, safety and user experience, and created a new powerful device. Wanting
                to revolutionize the scanning industry, we called it ScanAvenger.
              </div>
              <div className="sa-story-intro-cmrt">
                ✓ Ethically sourced components – CMRT-compliant supply chain
              </div>
            </div>
            <div className="sa-story-intro-right">
              <img
                src="/media/us/2024/11/Group-1000005868.png"
                alt="ScanAvenger wireless barcode scanners"
                className="sa-story-intro-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: ScanAvenger Wordmark + 3 Counters (#section-15-3744) */}
      <section className="sa-story-stats-section">
        <div className="sa-container">
          <div className="sa-story-stats-inner" ref={statsRef}>
            <img
              src="/media/us/2025/06/Vector-2.png"
              alt="ScanAvenger"
              className="sa-story-stats-logo"
            />
            <div className="sa-story-stats-row">
              <div className="sa-story-stat-box sa-story-stat-first">
                <div className="sa-story-stat-counter sa-story-stat-counter-lg">
                  +{counts.customers.toLocaleString('en-US')}
                </div>
                <div className="sa-story-stat-label">Worldwide customers</div>
              </div>
              <div className="sa-story-stat-box sa-story-stat-mid">
                <div className="sa-story-stat-counter">0{counts.years}</div>
                <div className="sa-story-stat-label">Years in Business</div>
              </div>
              <div className="sa-story-stat-box sa-story-stat-last">
                <div className="sa-story-stat-counter">{counts.satisfaction}%</div>
                <div className="sa-story-stat-label">Customer Satisfaction</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: 4-Card Scroll Content Timeline (#section-29-3744) */}
      <section className="sa-story-timeline-section">
        <div className="sa-container">
          <div className="sa-story-timeline-wrap" ref={timelineRef}>
            <div className="sa-story-tl-track" aria-hidden="true">
              <div
                className="sa-story-tl-track-fill"
                style={{ transform: `scaleY(${lineProgress})` }}
              />
            </div>
            {STORY_TIMELINE_ITEMS.map((item, idx) => {
              const isActive = activeMarkers[idx];
              return (
                <div
                  key={item.title}
                  className={`sa-story-tl-row ${idx % 2 === 1 ? 'is-alt' : ''} ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <div className="sa-story-tl-content">
                    <div className="sa-story-tl-card">
                      <img src={item.icon} alt="" className="sa-story-tl-icon" />
                      <img src={item.underline} alt="" className="sa-story-tl-underline" />
                      <h2 className="sa-story-tl-heading">{item.title}</h2>
                      <div className="sa-story-tl-blurb">{item.blurb}</div>
                    </div>
                  </div>
                  <div className="sa-story-tl-marker">
                    <div className="sa-story-tl-marker-circle">{idx + 1}</div>
                  </div>
                  <div className="sa-story-tl-meta" aria-hidden="true" />
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

const PARTNERS_LIST = [
  {
    name: 'ShipHawk',
    href: 'https://www.shiphawk.com/',
    logo: '/media/us/2025/06/shiphawk-logo-navy-retina.png',
    imgWidth: 1000,
    objectFit: 'scale-down' as const,
    text: 'ShipHawk offers an all-in-one fulfillment platform designed for high-volume retail, wholesale, and e-commerce shippers using an ERP. Their solutions include WMS, advanced shipping, in-cart rating, freight auditing, and handheld dimensioning, supporting both parcel and LTL carriers. With deep industry expertise, they help businesses automate, cut costs, and boost efficiency. Customers often see 2x throughput, 50% lower shipping costs, and 35% better pick efficiency. Learn more at ',
    linkHref: 'http://shiphawk.com/',
    linkLabel: 'shiphawk.com',
  },
  {
    name: 'Tryon Solutions',
    href: 'http://www.tryonsolutions.com/',
    logo: '/media/us/2025/06/TS-logo-150ppi-01.png',
    imgWidth: 889,
    objectFit: 'contain' as const,
    text: 'Tryon Solutions collaborates with clients that are in the process of transforming their supply chain systems. This includes implementing a WMS, developing continuous improvement strategies, incorporating automation, or test automation services. Tryon is recognized for enhancing the efficiency of distribution operations, maintaining system integrity, and assuring the accuracy of process and product flows. Learn more at ',
    linkHref: 'http://www.tryonsolutions.com/',
    linkLabel: 'tryonsolutions.com',
  },
  {
    name: 'CSCS',
    href: 'https://cscs.io/',
    logo: '/media/us/2025/06/1-cscs-logo.png',
    imgWidth: 1000,
    objectFit: 'scale-down' as const,
    text: 'CSCS provides an integrated, AI-powered solution that consolidates transportation, warehousing, and order processing systems. It is tailored for growing businesses, optimizing logistics, and improving operational efficiency while reducing expenses. All these are achieved without significant investment in information technology. SCOTI, the AI agent, provides intelligent automation and predictive analytics, enabling CSCS customers to enhance supply chain outcomes. Learn more at ',
    linkHref: 'https://cscs.io/',
    linkLabel: 'cscs.io',
  },
  {
    name: 'Linfa Systems',
    href: 'https://linfasystems.com/',
    logo: '/media/us/2025/06/Linfa-GRGB-logo-draft-slogan-1000x1000-signature-definitive.png',
    imgWidth: 1000,
    objectFit: 'contain' as const,
    text: 'Linfa Systems focuses on the implementation of Warehouse Management Systems (WMS), which are compatible with Acumatica, SAP Business One, Sage 300, Odoo, and other ERPs. Their agnostic solutions and capture devices improve logistics through directed put-away, pallet management, and real-time data collection. After 16 years in the industry, Linfa Systems provides certified and effective solutions to improve the performance of the supply chain. Learn more at ',
    linkHref: 'https://linfasystems.com/',
    linkLabel: 'linfasystems.com',
  },
  {
    name: 'Hammerhead',
    href: 'https://hammerheadllc.com/',
    logo: '/media/us/2025/06/HHWS_Logo-2024-3-500x165-1.png',
    imgWidth: 872,
    objectFit: 'scale-down' as const,
    text: 'Hammerhead offers comprehensive warehouse storage systems, specializing in the design, installation, and maintenance of pallet racking. With over 45 years of experience, they support industries such as e-commerce, food, pharma, and government. Services include warehouse layout, permit handling, safety inspections, and relocations, ensuring efficient, compliant, and scalable storage. Learn more at ',
    linkHref: 'https://hammerheadllc.com/',
    linkLabel: 'hammerheadllc.com',
  },
  {
    name: 'ZDSCS',
    href: 'https://www.zdscs.com/',
    logo: '/media/us/2025/06/cropped-3930627a-bdb1-46fe-ba25-07f972e42b3e-768x158-1.png',
    imgWidth: 902,
    objectFit: 'scale-down' as const,
    text: 'ZDSCS helps businesses cut logistics costs with its all-in-one FreightOptics platform, offering freight auditing, contract negotiation, claims management, and real-time analytics. With 20+ years of experience, their solutions automate manual tasks, ensure billing accuracy, and deliver real-time insights to optimize supply chain operations, uncovering hidden savings, by operating\u00a0on a "savings or you don’t pay" model. Learn more at ',
    linkHref: 'https://www.zdscs.com/',
    linkLabel: 'zdscs.com',
  },
  {
    name: 'Seashore Solutions',
    href: 'https://seashore.solutions/',
    logo: '/media/us/2025/06/Seashore-Solutions-logo.png',
    imgWidth: 726,
    objectFit: 'scale-down' as const,
    text: 'Seashore Solutions delivers custom enterprise software, cloud, and IoT solutions for industries such as logistics and manufacturing. Their platform, Logitrac360, offers a supply chain ERP with real-time tracking and an inclusive Warehouse Management System. Using low-code tools, they enable fast, tailored deployments. Learn more at ',
    linkHref: 'https://seashore.solutions/',
    linkLabel: 'seashore.solutions',
  },
];

export const OurPartnersPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Our Partners - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const words = msg.trim() ? msg.trim().split(/\s+/).length : 0;

  return (
    <>
      {/* Section 1: Hero Banner (#section-12-4370) */}
      <section className="sa-story-hero sa-partners-hero">
        <div className="sa-container">
          <div className="sa-story-hero-inner">
            <img
              src="/media/us/2024/11/Vector-6.png"
              alt="ScanAvenger"
              className="sa-story-hero-logo"
            />
            <h1 className="sa-partners-hero-h1">Our Partners</h1>
            <div className="sa-partners-hero-sub">
              Partnerships help us bring greater value to our customers by expanding access to
              local support, streamlining procurement, and ensuring smooth integration across
              industries. Through our trusted network, customers benefit from faster service,
              tailored solutions, and a more responsive&nbsp;experience.
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 7 Partners List + Dot-Circle Dividers (#section-22-4370) */}
      <section className="sa-partners-list-section">
        <div className="sa-container">
          <div className="sa-partners-list-inner">
            {PARTNERS_LIST.map((p, idx) => (
              <React.Fragment key={p.name}>
                <div
                  className={`sa-partner-row ${idx === 0 ? 'is-first' : ''} ${
                    idx === PARTNERS_LIST.length - 1 ? 'is-last' : ''
                  }`}
                >
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="sa-partner-logo-link"
                  >
                    <img
                      src={p.logo}
                      alt={p.name}
                      className="sa-partner-logo-img"
                      style={{
                        '--sa-partner-img-w': `${p.imgWidth}px`,
                        objectFit: p.objectFit,
                      } as React.CSSProperties}
                    />
                  </a>
                  <div className="sa-partner-desc">
                    <p>
                      {p.text}
                      <a href={p.linkHref} target="_blank" rel="noreferrer noopener">
                        {p.linkLabel}
                      </a>
                    </p>
                  </div>
                </div>
                {idx < PARTNERS_LIST.length - 1 && (
                  <div className="sa-partner-divider" aria-hidden="true">
                    <div className="sa-partner-divider-line" />
                    <div className="sa-partner-divider-icon">
                      <svg viewBox="0 0 24 28" width="16" height="16" fill="currentColor">
                        <path d="M16 14c0 2.203-1.797 4-4 4s-4-1.797-4-4 1.797-4 4-4 4 1.797 4 4zM12 5.5c-4.688 0-8.5 3.813-8.5 8.5s3.813 8.5 8.5 8.5 8.5-3.813 8.5-8.5-3.813-8.5-8.5-8.5zM24 14c0 6.625-5.375 12-12 12s-12-5.375-12-12 5.375-12 12-12v0c6.625 0 12 5.375 12 12z" />
                      </svg>
                    </div>
                    <div className="sa-partner-divider-line" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Partner / Wholesale Contact Form (#section-117-4370) */}
      <section className="sa-partners-form-section">
        <div className="sa-container">
          <div className="sa-partners-form-inner">
            <div className="sa-contact-form-card">
              <h2 className="sa-contact-form-heading">Partner / Wholesale Contact Form</h2>
              {sent ? (
                <div
                  style={{
                    background: '#ecfdf3',
                    color: '#166534',
                    padding: 18,
                    borderRadius: 12,
                    fontWeight: 700,
                  }}
                >
                  Message sent! Thank you for contacting ScanAvenger. Our partnerships team will
                  reply shortly.
                </div>
              ) : (
                <form
                  className="sa-contact-wsform sa-partner-wsform"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <div className="sa-field">
                    <label htmlFor="op-name">
                      Name <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="op-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="op-email">
                      Email <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="op-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="op-msg">Message</label>
                    <textarea
                      id="op-msg"
                      rows={10}
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                    />
                    <div className="sa-contact-char-counter">
                      {msg.length} {msg.length === 1 ? 'character' : 'characters'} / {words}{' '}
                      {words === 1 ? 'word' : 'words'}
                    </div>
                  </div>
                  <div className="sa-contact-form-submit-row">
                    <button type="submit" className="sa-contact-submit-btn">
                      Send
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const AboutUsPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Company Overview - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  return (
    <>
      {/* Main Split-Background About Us Section (#section-3-91) */}
      <section className="sa-about-main-section">
        <div className="sa-container">
          <div className="sa-about-inner">
            <div className="sa-about-hero-stack">
              <h1 className="sa-about-h1">About Us</h1>
              <Link to="/contact/" className="sa-warranty-contact-btn">
                <span>Contact us</span>
                <svg
                  className="sa-warranty-btn-icon"
                  viewBox="0 0 35 32"
                  width="20"
                  height="20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19.22 32h-3.21c-6.359 0-9.549 0-12.048-1.829-0.813-0.589-1.524-1.3-2.113-2.113-1.829-2.519-1.829-5.709-1.829-12.048-0.020-5.486-0.020-8.493 1.097-10.87 0.203-0.427 0.427-0.813 0.711-1.199 0.589-0.813 1.3-1.524 2.113-2.113 2.519-1.829 5.709-1.829 12.048-1.829h3.21c6.359 0 9.549 0 12.048 1.829 0.813 0.589 1.524 1.3 2.113 2.113 0.264 0.366 0.488 0.731 0.67 1.138 1.158 2.377 1.158 5.425 1.158 10.91 0 6.359 0 9.549-1.829 12.048-0.589 0.813-1.3 1.524-2.113 2.113-2.519 1.829-5.709 1.829-12.048 1.829zM3.291 8.655c-0.244 1.747-0.244 4.124-0.244 7.335 0 5.689 0 8.554 1.239 10.26 0.406 0.549 0.894 1.036 1.443 1.443 1.707 1.239 4.571 1.239 10.26 1.239h3.21c5.689 0 8.554 0 10.26-1.239 0.549-0.406 1.036-0.894 1.443-1.443 1.239-1.707 1.239-4.571 1.239-10.26 0-3.21 0-5.587-0.244-7.335l-1.869 1.869c-5.648 5.648-8.493 8.493-12.455 8.493s-6.806-2.844-12.455-8.493l-1.869-1.869zM4.45 5.526l2.865 2.844c10.118 10.118 10.484 10.118 20.602 0l2.865-2.865c-0.366-0.467-0.792-0.874-1.28-1.219-1.707-1.239-4.571-1.239-10.26-1.239h-3.21c-5.689 0-8.554 0-10.26 1.239-0.488 0.345-0.914 0.772-1.28 1.219zM2.499 5.79v0s0 0 0 0z" />
                </svg>
              </Link>
            </div>

            <img
              src="/media/us/2023/09/Rectangle-51.png"
              alt=""
              className="sa-about-banner-img"
            />

            <h2 className="sa-about-vision-h2">Our vision</h2>
            <div className="sa-about-vision-text">
              ScanAvenger was founded with the sole goal of giving a boost of productivity and
              efficiency to those on the front line of retail, manufacturing, logistics, transport,
              healthcare and other businesses. We work hard so that you can focus more on growing
              your business and outgrowing your competition!
              <br />
              <br />
              We strive to offer a combination of some of the most reliable, built to endure
              products on the market along with some of the best support teams a business can have.
              Our helpdesk operates 24/7 - 365 days/year and is one of the most well phrased in the
              industry. With partners in over 62 countries, we strive to deliver both standard and
              simple solutions as well as industry tailored products that can give your business
              the boost it needs!
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Reusable Partner With Us Section (#section-205-68) */}
      <section className="sa-warranty-partner-section">
        <div className="sa-container">
          <div className="sa-warranty-partner-inner">
            <h2 className="sa-warranty-partner-heading">Partner with us</h2>
            {sent ? (
              <div
                style={{
                  background: '#ecfdf3',
                  color: '#166534',
                  padding: 18,
                  borderRadius: 12,
                  fontWeight: 700,
                  width: '100%',
                }}
              >
                Thank you! Our partnerships team will be in touch soon.
              </div>
            ) : (
              <form
                className="sa-warranty-partner-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="sa-warranty-partner-field">
                  <label htmlFor="ab-name">
                    Name <span className="sa-req-star">*</span>
                  </label>
                  <input
                    id="ab-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="sa-warranty-partner-field">
                  <label htmlFor="ab-email">
                    Email <span className="sa-req-star">*</span>
                  </label>
                  <input
                    id="ab-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="sa-warranty-partner-submit-wrap">
                  <button type="submit" className="sa-warranty-partner-submit">
                    Send
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export const JobOpportunitiesPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sent, setSent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.title = 'Job Opportunities - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const words = msg.trim() ? msg.trim().split(/\s+/).length : 0;

  const handleFilePick = (files: FileList | null) => {
    if (files && files[0]) {
      setCvFile(files[0]);
    }
  };

  return (
    <>
      {/* Top Full-Width Photo Strip (#section-3-95) */}
      <section className="sa-contact-top-strip sa-jobs-top-strip" aria-hidden="true" />

      {/* Main Job Opportunities Section (#section-4-95) */}
      <section className="sa-contact-main-section">
        <div className="sa-container">
          <div className="sa-contact-stack">
            {/* Overlapping Geometric Blue Hero Card (#div_block-5-95) */}
            <div className="sa-contact-hero-card">
              <h1>Job Opportunities</h1>
              <p>
                We are always looking for new talent! Send us your resume along with what you are
                interested in
              </p>
            </div>

            {/* Bottom Job Application Form Card (#div_block-37-95) */}
            <div className="sa-contact-form-card sa-jobs-form-card">
              <h2 className="sa-contact-form-heading">Job Application</h2>
              {sent ? (
                <div
                  style={{
                    background: '#ecfdf3',
                    color: '#166534',
                    padding: 18,
                    borderRadius: 12,
                    fontWeight: 700,
                  }}
                >
                  Application sent! Thank you for applying to ScanAvenger. Our hiring team will
                  review your resume and get in touch.
                </div>
              ) : (
                <form
                  className="sa-contact-wsform sa-jobs-wsform"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <div className="sa-field">
                    <label htmlFor="j-name">
                      Name <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="j-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="j-email">
                      Email <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="j-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="j-msg">
                      Message <span className="sa-req-star">*</span>
                    </label>
                    <textarea
                      id="j-msg"
                      rows={12}
                      required
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                    />
                    <div className="sa-contact-char-counter">
                      {msg.length} {msg.length === 1 ? 'character' : 'characters'} / {words}{' '}
                      {words === 1 ? 'word' : 'words'}
                    </div>
                  </div>

                  {/* Upload CV Dropzone + Send Row (WS Form 4 fields 64 & 18) */}
                  <div className="sa-jobs-bottom-row">
                    <div className="sa-cv-up-wrapper">
                      <input
                        ref={fileInputRef}
                        type="file"
                        id="j-cv"
                        className="sa-cv-file-input"
                        accept="application/pdf,application/msword,image/png,image/jpeg,.pdf,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={(e) => handleFilePick(e.target.files)}
                      />
                      <div
                        role="button"
                        tabIndex={0}
                        className={`sa-cv-dropzone ${isDragging ? 'is-dragging' : ''}`}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          handleFilePick(e.dataTransfer.files);
                        }}
                      >
                        <div className="sa-cv-dz-message">Upload CV</div>
                      </div>
                      {cvFile && (
                        <div className="sa-cv-preview">
                          <span className="sa-cv-filename">{cvFile.name}</span>
                          <button
                            type="button"
                            className="sa-cv-remove"
                            onClick={() => {
                              setCvFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = '';
                            }}
                            aria-label="Remove uploaded CV"
                          >
                            ×
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="sa-jobs-submit-wrap">
                      <button type="submit" className="sa-contact-submit-btn sa-jobs-submit-btn">
                        Send
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Contact - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const words = msg.trim() ? msg.trim().split(/\s+/).length : 0;

  const channels = [
    {
      title: 'Tech support',
      email: 'helpdesk@scanavenger.com',
      hours: '24/7-365 days/year',
    },
    {
      title: 'Bulk Purchases',
      email: 'contact@scanavenger.com',
      hours: '7:30AM-6:30PM PST Time',
    },
    {
      title: 'Wholesaling',
      email: 'accounts@scanavenger.com',
      hours: '7:30AM-6:30PM PST Time',
    },
    {
      title: 'Partner Inquiry',
      email: 'accounts@scanavenger.com',
      hours: '7:30AM-6:30PM PST Time',
    },
  ];

  return (
    <>
      {/* Top Full-Width Photo Strip (#section-3-81) */}
      <section className="sa-contact-top-strip" aria-hidden="true" />

      {/* Main Contact Section (#section-6-81) */}
      <section className="sa-contact-main-section">
        <div className="sa-container">
          <div className="sa-contact-stack">
            {/* Overlapping Geometric Blue Hero Card (#div_block-50-81) */}
            <div className="sa-contact-hero-card">
              <h1>Contact Options</h1>
              <p>We offer premium support for bulk purchases with unrivaled SLA responses.</p>
            </div>

            {/* 4-Column Contact Channels (#div_block-9-81) */}
            <div className="sa-contact-channels-grid">
              {channels.map((c) => (
                <div key={c.title} className="sa-contact-item">
                  <h2 className="sa-contact-item-heading">{c.title}</h2>
                  <div className="sa-contact-item-info">
                    <a href={`mailto:${c.email}`} className="sa-contact-item-link">
                      <svg
                        className="sa-contact-item-icon"
                        viewBox="0 0 35 32"
                        width="18"
                        height="18"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M19.22 32h-3.21c-6.359 0-9.549 0-12.048-1.829-0.813-0.589-1.524-1.3-2.113-2.113-1.829-2.519-1.829-5.709-1.829-12.048-0.020-5.486-0.020-8.493 1.097-10.87 0.203-0.427 0.427-0.813 0.711-1.199 0.589-0.813 1.3-1.524 2.113-2.113 2.519-1.829 5.709-1.829 12.048-1.829h3.21c6.359 0 9.549 0 12.048 1.829 0.813 0.589 1.524 1.3 2.113 2.113 0.264 0.366 0.488 0.731 0.67 1.138 1.158 2.377 1.158 5.425 1.158 10.91 0 6.359 0 9.549-1.829 12.048-0.589 0.813-1.3 1.524-2.113 2.113-2.519 1.829-5.709 1.829-12.048 1.829zM3.291 8.655c-0.244 1.747-0.244 4.124-0.244 7.335 0 5.689 0 8.554 1.239 10.26 0.406 0.549 0.894 1.036 1.443 1.443 1.707 1.239 4.571 1.239 10.26 1.239h3.21c5.689 0 8.554 0 10.26-1.239 0.549-0.406 1.036-0.894 1.443-1.443 1.239-1.707 1.239-4.571 1.239-10.26 0-3.21 0-5.587-0.244-7.335l-1.869 1.869c-5.648 5.648-8.493 8.493-12.455 8.493s-6.806-2.844-12.455-8.493l-1.869-1.869zM4.45 5.526l2.865 2.844c10.118 10.118 10.484 10.118 20.602 0l2.865-2.865c-0.366-0.467-0.792-0.874-1.28-1.219-1.707-1.239-4.571-1.239-10.26-1.239h-3.21c-5.689 0-8.554 0-10.26 1.239-0.488 0.345-0.914 0.772-1.28 1.219zM2.499 5.79v0s0 0 0 0z" />
                      </svg>
                      <span>{c.email}</span>
                    </a>
                    <div className="sa-contact-item-hours">{c.hours}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Write Us a Message Card (#div_block-94-81) */}
            <div className="sa-contact-form-card">
              <h2 className="sa-contact-form-heading">Write us a message</h2>
              {sent ? (
                <div
                  style={{
                    background: '#ecfdf3',
                    color: '#166534',
                    padding: 18,
                    borderRadius: 12,
                    fontWeight: 700,
                  }}
                >
                  Message sent! Thank you for contacting ScanAvenger. We&apos;ll reply shortly.
                </div>
              ) : (
                <form
                  className="sa-contact-wsform"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <div className="sa-field">
                    <label htmlFor="c-name">
                      Name <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="c-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="c-email">
                      Email <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="c-msg">
                      Message <span className="sa-req-star">*</span>
                    </label>
                    <textarea
                      id="c-msg"
                      rows={13}
                      required
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                    />
                    <div className="sa-contact-char-counter">
                      {msg.length} {msg.length === 1 ? 'character' : 'characters'} / {words}{' '}
                      {words === 1 ? 'word' : 'words'}
                    </div>
                  </div>
                  <div className="sa-contact-form-submit-row">
                    <button type="submit" className="sa-contact-submit-btn">
                      Send
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const BecomePartnerPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Become a Partner - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const words = msg.trim() ? msg.trim().split(/\s+/).length : 0;

  return (
    <>
      {/* Top Full-Width Photo Strip (#section-3-88) */}
      <section className="sa-contact-top-strip sa-partner-top-strip" aria-hidden="true" />

      {/* Main Partner Section (#section-4-88) */}
      <section className="sa-contact-main-section">
        <div className="sa-container">
          <div className="sa-contact-stack">
            {/* Overlapping Geometric Blue Hero Card (#div_block-5-88) */}
            <div className="sa-contact-hero-card sa-partner-hero-card">
              <h1 className="sa-partner-hero-h1">Become a Partner / Wholesaler</h1>
              <h2 className="sa-partner-hero-h2">
                Take advantage of all business opportunities that come your way!
              </h2>
              <div className="sa-partner-hero-text">
                If you believe our products might work well with yours, let us know! We believe
                partnerships are the key to outgrowing your competition!
              </div>
              <div className="sa-partner-hero-cmrt">
                ✓ Ethically sourced components – CMRT-compliant supply chain
              </div>
            </div>

            {/* Bottom Partner / Wholesale Contact Form Card (#div_block-37-88) */}
            <div className="sa-contact-form-card">
              <h2 className="sa-contact-form-heading">Partner / Wholesale Contact Form</h2>
              {sent ? (
                <div
                  style={{
                    background: '#ecfdf3',
                    color: '#166534',
                    padding: 18,
                    borderRadius: 12,
                    fontWeight: 700,
                  }}
                >
                  Message sent! Thank you for contacting ScanAvenger. Our partnerships team will
                  reply shortly.
                </div>
              ) : (
                <form
                  className="sa-contact-wsform sa-partner-wsform"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                >
                  <div className="sa-field">
                    <label htmlFor="p-name">
                      Name <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="p-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="p-email">
                      Email <span className="sa-req-star">*</span>
                    </label>
                    <input
                      id="p-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="p-msg">Message</label>
                    <textarea
                      id="p-msg"
                      rows={10}
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                    />
                    <div className="sa-contact-char-counter">
                      {msg.length} {msg.length === 1 ? 'character' : 'characters'} / {words}{' '}
                      {words === 1 ? 'word' : 'words'}
                    </div>
                  </div>
                  <div className="sa-contact-form-submit-row">
                    <button type="submit" className="sa-contact-submit-btn">
                      Send
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const WarrantyPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Warranty - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  return (
    <>
      {/* Main Split-Background Warranty Section (#section-3-98) */}
      <section className="sa-warranty-main-section">
        <div className="sa-container">
          <div className="sa-warranty-inner">
            {/* Hero + Warehouse Image (#div_block-4-98) */}
            <div className="sa-warranty-hero-block">
              <div className="sa-warranty-hero-text-stack">
                <h1 className="sa-warranty-h1">Warranty</h1>
                <div className="sa-warranty-subtitle">
                  If you still have questions about our warranty details feel free to contact us.
                </div>
                <Link to="/contact/" className="sa-warranty-contact-btn">
                  <span>Contact us</span>
                  <svg
                    className="sa-warranty-btn-icon"
                    viewBox="0 0 35 32"
                    width="20"
                    height="20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M19.22 32h-3.21c-6.359 0-9.549 0-12.048-1.829-0.813-0.589-1.524-1.3-2.113-2.113-1.829-2.519-1.829-5.709-1.829-12.048-0.020-5.486-0.020-8.493 1.097-10.87 0.203-0.427 0.427-0.813 0.711-1.199 0.589-0.813 1.3-1.524 2.113-2.113 2.519-1.829 5.709-1.829 12.048-1.829h3.21c6.359 0 9.549 0 12.048 1.829 0.813 0.589 1.524 1.3 2.113 2.113 0.264 0.366 0.488 0.731 0.67 1.138 1.158 2.377 1.158 5.425 1.158 10.91 0 6.359 0 9.549-1.829 12.048-0.589 0.813-1.3 1.524-2.113 2.113-2.519 1.829-5.709 1.829-12.048 1.829zM3.291 8.655c-0.244 1.747-0.244 4.124-0.244 7.335 0 5.689 0 8.554 1.239 10.26 0.406 0.549 0.894 1.036 1.443 1.443 1.707 1.239 4.571 1.239 10.26 1.239h3.21c5.689 0 8.554 0 10.26-1.239 0.549-0.406 1.036-0.894 1.443-1.443 1.239-1.707 1.239-4.571 1.239-10.26 0-3.21 0-5.587-0.244-7.335l-1.869 1.869c-5.648 5.648-8.493 8.493-12.455 8.493s-6.806-2.844-12.455-8.493l-1.869-1.869zM4.45 5.526l2.865 2.844c10.118 10.118 10.484 10.118 20.602 0l2.865-2.865c-0.366-0.467-0.792-0.874-1.28-1.219-1.707-1.239-4.571-1.239-10.26-1.239h-3.21c-5.689 0-8.554 0-10.26 1.239-0.488 0.345-0.914 0.772-1.28 1.219zM2.499 5.79v0s0 0 0 0z" />
                  </svg>
                </Link>
              </div>
              <img
                src="/media/us/2023/09/Rectangle-51.png"
                alt=""
                className="sa-warranty-banner-img"
              />
            </div>

            {/* 2-Column Warranty & Return Policy Row (#div_block-15-98) */}
            <div className="sa-warranty-cols">
              <div className="sa-warranty-col">
                <h2 className="sa-warranty-col-h2">Warranty</h2>
                <div className="sa-warranty-list">
                  <ul>
                    <li>90-day money-back guarantee</li>
                    <li>
                      1-year manufacturers warranty. Warranty time starts from the day you receive
                      the parcel.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="sa-warranty-col">
                <h2 className="sa-warranty-col-h2">Return Policy</h2>
                <div className="sa-warranty-list">
                  <ul>
                    <li>
                      0-90 days after the date of purchase: 90-day money-back guarantee. Just
                      return your intact and undamaged ScanAvenger product package and receive a
                      full product refund for ANY reason.
                    </li>
                    <li>
                      31 days-12 months: We provide a new item with free shipping (US, Canada,
                      Australia, Singapore) or partial refund.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Secondary Outline CTA (#link-25-98) */}
            <Link to="/refund_returns/" className="sa-warranty-secondary-btn">
              <span>SEE ALL RETURN POLICY</span>
              <svg
                className="sa-warranty-secondary-icon"
                viewBox="0 0 31 32"
                width="20"
                height="20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M23.59 2.12c1.425 0 2.405 0 3.136 0.071 0.249 0.018 0.445 0.053 0.624 0.107l-15.002 14.984c-0.41 0.41-0.41 1.087 0 1.497s1.087 0.41 1.497 0l15.002-14.984c0.036 0.178 0.071 0.374 0.107 0.624 0.089 0.748 0.071 1.728 0.071 3.136v3.51c-0.018 0.588 0.445 1.051 1.033 1.069 0.588 0 1.051-0.463 1.069-1.051v-3.563c0.018-1.336 0.036-2.441-0.071-3.314-0.107-0.909-0.321-1.728-0.855-2.423-0.125-0.143-0.249-0.285-0.374-0.428-0.143-0.143-0.285-0.267-0.445-0.392-0.695-0.535-1.497-0.766-2.423-0.855-0.873-0.107-1.978-0.107-3.314-0.107h-3.563c-0.588 0.018-1.051 0.499-1.051 1.087s0.481 1.051 1.069 1.051h3.51z" />
                <path d="M16.588 4.508c-0.855 0-1.8 0-2.833 0h-0.071c-2.584 0-4.615 0-6.236 0.178-1.639 0.178-2.976 0.552-4.116 1.372-0.695 0.499-1.301 1.105-1.8 1.8-0.82 1.14-1.194 2.477-1.372 4.116-0.16 1.586-0.16 3.617-0.16 6.2v0.125c0 2.584 0 4.615 0.178 6.236 0.178 1.639 0.552 2.976 1.372 4.116 0.499 0.695 1.105 1.301 1.8 1.8 1.14 0.82 2.477 1.194 4.116 1.372 1.604 0.178 3.635 0.178 6.236 0.178h0.125c2.584 0 4.615 0 6.236-0.178 1.639-0.178 2.976-0.552 4.116-1.372 0.695-0.499 1.301-1.105 1.8-1.8 0.82-1.14 1.194-2.477 1.372-4.116 0.178-1.604 0.178-3.635 0.178-6.236v-0.071c0-1.033 0-1.978 0-2.833 0-0.588-0.481-1.051-1.069-1.051s-1.051 0.481-1.051 1.069c0 0.837 0 1.764 0 2.815 0 2.673 0 4.579-0.16 6.076-0.16 1.461-0.463 2.388-0.98 3.1-0.374 0.517-0.82 0.962-1.319 1.319-0.713 0.517-1.639 0.82-3.1 0.98-1.479 0.16-3.403 0.16-6.076 0.16s-4.579 0-6.076-0.16c-1.461-0.16-2.388-0.463-3.1-0.98-0.517-0.374-0.962-0.82-1.319-1.319-0.517-0.713-0.82-1.639-0.98-3.1-0.16-1.479-0.16-3.403-0.16-6.076s0-4.579 0.16-6.076c0.16-1.461 0.463-2.388 0.98-3.1 0.374-0.517 0.82-0.962 1.319-1.319 0.713-0.517 1.639-0.82 3.1-0.98 1.479-0.16 3.403-0.16 6.076-0.16 1.033 0 1.96 0 2.815 0 0.588 0 1.069-0.463 1.069-1.051s-0.463-1.069-1.051-1.069z" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Reusable Partner With Us Section (#section-205-68) */}
      <section className="sa-warranty-partner-section">
        <div className="sa-container">
          <div className="sa-warranty-partner-inner">
            <h2 className="sa-warranty-partner-heading">Partner with us</h2>
            {sent ? (
              <div
                style={{
                  background: '#ecfdf3',
                  color: '#166534',
                  padding: 18,
                  borderRadius: 12,
                  fontWeight: 700,
                  width: '100%',
                }}
              >
                Thank you! Our partnerships team will be in touch soon.
              </div>
            ) : (
              <form
                className="sa-warranty-partner-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <div className="sa-warranty-partner-field">
                  <label htmlFor="w-name">
                    Name <span className="sa-req-star">*</span>
                  </label>
                  <input
                    id="w-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="sa-warranty-partner-field">
                  <label htmlFor="w-email">
                    Email <span className="sa-req-star">*</span>
                  </label>
                  <input
                    id="w-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="sa-warranty-partner-submit-wrap">
                  <button type="submit" className="sa-warranty-partner-submit">
                    Send
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export const ReturnPolicyPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Return and Refund Policy - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  return (
    <section className="sa-policy-section">
      <div className="sa-container">
        <div className="sa-policy-inner">
          <h1 className="sa-policy-h1">Return and Refund Policy</h1>
          <div className="sa-policy-texts">
            <p>Last updated: April 30, 2024</p>
            <p>Thank you for shopping at ScanAvenger operated by MG Brands LLC.</p>
            <p>
              If, for any reason, You are not completely satisfied with a purchase We invite You to
              review our policy on refunds and returns.
            </p>
            <p>The following terms are applicable for any products that You purchased with Us.</p>

            <h2>Interpretation and Definitions</h2>
            <h3>Interpretation</h3>
            <p>
              The words of which the initial letter is capitalized have meanings defined under the
              following conditions.
            </p>
            <p>
              The following definitions shall have the same meaning regardless of whether they
              appear in singular or in plural.
            </p>

            <h3>Definitions</h3>
            <p>For the purposes of this Return and Refund Policy:</p>
            <ul>
              <li>
                You means the individual accessing or using the Service, or the company, or other
                legal entity on behalf of which such individual is accessing or using the Service,
                as applicable.
              </li>
              <li>
                Company (referred to as either &ldquo;the Company&rdquo;, &ldquo;We&rdquo;,
                &ldquo;Us&rdquo; or &ldquo;Our&rdquo; in this Agreement) refers to MG Brands LLC,
                MG Brands LLC C/O PREPIT LOGISTICS &ndash; TTL 401 570 W Birch Ct, Unit 2 Colton,
                CA 92324
              </li>
              <li>Service refers to the Website.</li>
              <li>Website refers to ScanAvenger, accessible from https://scanavenger.com/</li>
              <li>Goods refer to the items offered for sale on the Service.</li>
              <li>Orders mean a request by You to purchase Goods from Us.</li>
            </ul>

            <h2>Your Order Cancellation Rights</h2>
            <p>
              You are entitled to cancel Your Order within 90 days without giving any reason for
              doing so.
            </p>
            <p>
              The deadline for canceling an Order is 90 days from the date on which You received
              the Goods or on which a third party you have appointed, who is not the carrier, takes
              possession of the product delivered.
            </p>
            <p>
              In order to exercise Your right of cancellation, You must inform Us of your decision
              by means of a clear statement. You can inform us of your decision by:
            </p>
            <ul>
              <li>
                The words of which the initial letter is capitalized have meanings defined under
                the following conditions.
              </li>
              <li>
                The following definitions shall have the same meaning regardless of whether they
                appear in singular or in plural.
              </li>
            </ul>
            <p>
              We will reimburse You no later than 14 days from the day on which We receive the
              returned Goods. We will use the same means of payment as You used for the Order, and
              You will not incur any fees for such reimbursement.
            </p>

            <h2>Conditions for Returns</h2>
            <p>
              In order for the Goods to be eligible for a return, please make sure that:
            </p>
            <ul>
              <li>The Goods were purchased in the last 90 days</li>
              <li>The Goods are in the original packaging</li>
            </ul>
            <p>The following Goods cannot be returned:</p>
            <ul>
              <li>The supply of Goods made to Your specifications or clearly personalized.</li>
              <li>
                The supply of Goods which according to their nature are not suitable to be
                returned, deteriorate rapidly, or where the date of expiry is over.
              </li>
              <li>
                The supply of Goods which are not suitable for return due to health protection or
                hygiene reasons and were unsealed after delivery.
              </li>
              <li>
                The supply of Goods which are, after delivery, according to their nature,
                inseparably mixed with other items.
              </li>
            </ul>
            <p>
              We reserve the right to refuse returns of any merchandise that does not meet the
              above return conditions in our sole discretion.
            </p>
            <p>
              Only regular-priced Goods may be refunded. Unfortunately, Goods on sale cannot be
              refunded. This exclusion may not apply to You if it is not permitted by applicable
              law.
            </p>

            <h2>Gifts</h2>
            <p>
              If the Goods were marked as a gift when purchased and then shipped directly to you,
              You&rsquo;ll receive a gift credit for the value of your return. Once the returned
              product is received, a gift certificate will be mailed to You.
            </p>
            <p>
              If the Goods weren&rsquo;t marked as a gift when purchased, or the gift giver had the
              Order shipped to themselves to give it to You later, We will send the refund to the
              gift giver.
            </p>

            <h2>Contact us</h2>
            <p>
              If you have any questions about our Returns and Refunds Policy, please contact us:
            </p>
            <ul>
              <li>
                By email:{' '}
                <a
                  href="mailto:helpdesk@scanavenger.com"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  helpdesk@scanavenger.com
                </a>
              </li>
              <li>
                By visiting this page on our website:&nbsp;
                <Link to="/contact/">https://scanavenger.com/contact/</Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export const TermsPage: React.FC = () => {
  const navigate = useNavigate();
  const rawHtml = PAGES_MAP['terms-and-conditions']?.rawWpContent || '';

  useEffect(() => {
    document.title = 'Terms and Conditions - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <section className="sa-policy-section">
      <div className="sa-container">
        <div className="sa-policy-inner">
          <div
            className="sa-policy-texts"
            onClick={handleClick}
            dangerouslySetInnerHTML={{ __html: rawHtml }}
          />
        </div>
      </div>
    </section>
  );
};

export const PrivacyPolicyPage: React.FC = () => {
  const navigate = useNavigate();
  const rawHtml = PAGES_MAP['privacy-policy']?.rawWpContent || '';

  useEffect(() => {
    document.title = 'Privacy Policy - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const anchor = (e.target as HTMLElement).closest('a');
    if (!anchor) return;
    const href = anchor.getAttribute('href') || '';
    if (href.startsWith('/')) {
      e.preventDefault();
      navigate(href);
    }
  };

  return (
    <section className="sa-policy-section">
      <div className="sa-container">
        <div className="sa-policy-inner">
          <h1 className="sa-policy-h1">Privacy Policy</h1>
          <div
            className="sa-policy-texts"
            onClick={handleClick}
            dangerouslySetInnerHTML={{ __html: rawHtml }}
          />
        </div>
      </div>
    </section>
  );
};

export const GenericContentPage: React.FC<{ slug: string }> = ({ slug }) => {
  const data = PAGES_MAP[slug];
  const title =
    data?.title ||
    slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  useEffect(() => {
    document.title = `${title} - ScanAvenger`;
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);

  return (
    <>
      <section style={{ background: '#f4f5ff', padding: '48px 0 36px', borderBottom: '1px solid #e4e6f4' }}>
        <div className="sa-container" style={{ maxWidth: 960 }}>
          <div className="sa-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>{title}</span>
          </div>
          <h1 className="sa-section-h2">{title}</h1>
        </div>
      </section>

      <section style={{ padding: '48px 0 80px', background: '#fff' }}>
        <div className="sa-container" style={{ maxWidth: 960 }}>
          <div className="sa-article-prose">
            {data?.rawWpContent && data.rawWpContent.trim().length > 100 ? (
              <div dangerouslySetInnerHTML={{ __html: data.rawWpContent }} />
            ) : (
              (data?.blocks || []).map((b, i) => {
                if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>;
                if (b.type === 'h3' || b.type === 'h4') return <h3 key={i}>{b.text}</h3>;
                if (b.type === 'html' && b.html)
                  return <div key={i} dangerouslySetInnerHTML={{ __html: b.html }} />;
                if (b.type === 'list' && b.items)
                  return (
                    <ul key={i}>
                      {b.items.map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  );
                if (b.type === 'p' && isCleanBodyText(b.text)) return <p key={i}>{b.text}</p>;
                return null;
              })
            )}
          </div>

          <div
            style={{
              marginTop: 48,
              padding: 24,
              borderRadius: 14,
              background: '#f4f5ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Phone size={20} color="#0602c1" />
              <span>
                Questions? Call <strong>+1 (424) 444-6929</strong> or email{' '}
                <a href="mailto:helpdesk@scanavenger.com" style={{ color: '#0602c1', fontWeight: 700 }}>
                  helpdesk@scanavenger.com
                </a>
              </span>
            </div>
            <Link to="/barcode-scanners/" className="sa-btn sa-btn-primary">
              Shop Scanners
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
