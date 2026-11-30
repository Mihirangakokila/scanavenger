import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade, Pagination } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { ArrowRight, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import { BestSellersCarousel } from '../components/BestSellersCarousel';

const HERO_SLIDES = [
  {
    image: '/media/us/2023/10/001-no-icons-5.jpg',
    alt: 'SA9000 Wireless Barcode Scanner',
    to: '/product/sa9000-series-pro-1d2d/',
  },
  {
    image: '/media/us/2023/10/Frame-4-1.png',
    alt: 'SA8800 Wireless Barcode Scanner',
    to: '/product/sa8800-series-pro-1d2d/',
  },
  {
    image: '/media/us/2023/10/SA9200-Main.png',
    alt: 'SA9200 Wireless Barcode Scanner',
    to: '/product/sa9200-series-pro-1d2d/',
  },
  {
    image: '/media/us/2023/10/Frame-3-2.png',
    alt: 'SA1100 Wireless Barcode Scanner',
    to: '/product/sa1100-series-pro-slim-1d2d/',
  },
  {
    image: '/media/us/2023/10/001-no-icons_edit-1.png',
    alt: 'SA3600 Wireless Barcode Scanner',
    to: '/product/sa3600-series-1d/',
  },
];

const ENTERPRISE_LOGOS = [
  { src: '/media/jp/2024/10/citibank-4-1.png', alt: 'Citibank' },
  { src: '/media/jp/2024/10/ups-logo-1-1.png', alt: 'UPS' },
  { src: '/media/jp/2024/10/lg-electronics-1.png', alt: 'LG Electronics' },
  { src: '/media/jp/2024/10/united-states-postal-service-1.png', alt: 'USPS' },
  { src: '/media/jp/2024/10/honeywell-1-1.png', alt: 'Honeywell' },
  { src: '/media/jp/2024/10/logo-amazon-1-1.png', alt: 'Amazon' },
  { src: '/media/jp/2024/10/att-seeklogo-1.png', alt: 'AT&T' },
  { src: '/media/jp/2024/10/Group-1000005864.png', alt: 'CCL' },
  { src: '/media/jp/2024/10/Group-1000005865.png', alt: 'Clover' },
  { src: '/media/jp/2024/10/fiat-logo-1-1.png', alt: 'Fiat' },
  { src: '/media/jp/2024/10/Group-1000005866.png', alt: 'Hawaiian Airlines' },
  { src: '/media/jp/2024/10/Vector-3.png', alt: 'Johnson & Johnson' },
  { src: '/media/jp/2024/10/icon-plc-logo-1.png', alt: 'ICON' },
  { src: '/media/jp/2024/10/Group-1000005867.png', alt: 'U.S. Army' },
];

const BRAND_VALUES = [
  {
    icon: '/media/jp/2024/10/Group-1000005901.png',
    title: 'Innovative Barcode Scanning Technology',
    text: 'ScanAvenger offers advanced, easy-to-use barcode scanners focused on efficiency and accuracy. With wireless functionality and plug-and-play setup, ScanAvenger barcode scanners are designed for a wide range of industries, including inventory management, retail, logistics, and healthcare.',
  },
  {
    icon: '/media/jp/2024/10/Group-1000005903.png',
    title: 'Durable and Reliable Performance',
    text: 'ScanAvenger barcode scanners are built to endure tough conditions and daily use. With long-lasting batteries and sturdy construction, these scanners are ideal for high-demand environments like warehouses, healthcare facilities, and production lines.',
  },
  {
    icon: '/media/jp/2024/10/Group-1000005906.png',
    title: 'Wide Application for Barcode Scanning',
    text: 'ScanAvenger barcode scanners work with various software systems, making them suitable for e-commerce, retail, logistics, and healthcare. These scanners support businesses in managing inventory, processing transactions, and tracking shipments efficiently.',
  },
  {
    icon: '/media/jp/2024/10/Group-1000005905.png',
    title: 'Exceptional Customer Support and Guarantee',
    text: 'ScanAvenger provides a 1-year warranty and a 90-day money-back guarantee on its barcode scanners. The support team is available to help with product setup, troubleshooting, and providing solutions to optimize scanning technology.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Liana Carter',
    role: 'Stockroom Manager',
    quote:
      "GREAT VALUE FOR PRICE. Up there with one of the best scanners we've ever used and the price is friendly for your small business!",
    location: 'US - Texas',
    avatar: '/media/us/2024/11/Liana-Carter-819x1024-1.jpg',
  },
  {
    name: 'Noah Carter',
    role: 'IT Systems Analyst (Warehouse Management Systems)',
    quote:
      '"I tried using it with all 1D and 2D barcodes it\'s supposed to work with and it worked perfectly. No complaints so far. Would buy it again."',
    location: 'US - Texas',
    avatar: '/media/us/2024/11/6faf9a483580ab0f47e2c27d8b520fb2-1-scaled.jpeg',
  },
  {
    name: 'Emma Hayes',
    role: 'Pharmaceutical Quality Control Specialist',
    quote:
      '"Easy to use and program. Very efficient and accurate. It is worth every penny. They provide these easy to read cards that you use to program this device and makes it a pleasure to use."',
    location: 'US - Florida',
    avatar: '/media/us/2024/11/4bb1b6ad48d65405d9996182f339e8a3-1-scaled.jpeg',
  },
  {
    name: 'Liam Bennett',
    role: 'Supply Chain Manager',
    quote:
      '"Excellent scanner and support team! Still going strong after 2 years of almost non-stop daily use.”',
    location: 'US - California',
    avatar: '/media/us/2024/11/cb17172407fd0037af8a81ff72dabc81-2.jpeg',
  },
];

const CountUpStat: React.FC<{ target: number; suffix: string; decimals?: number }> = ({
  target,
  suffix,
  decimals = 0,
}) => {
  const [val, setVal] = useState(target);
  const ref = useRef<HTMLSpanElement | null>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !animatedRef.current) {
          animatedRef.current = true;
          const start = performance.now();
          const duration = 900;
          const tick = (now: number) => {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            setVal(target * eased);
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [target]);

  return (
    <span ref={ref}>
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val)}
      {suffix}
    </span>
  );
};

export const HomePage: React.FC = () => {
  const heroSwiperRef = useRef<SwiperInstance | null>(null);
  const reviewSwiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    document.title = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';
  }, []);

  return (
    <>
      {/* 1. HERO (#section-6399-610) */}
      <section id="section-6399-610" className="sa-hero">
        <img
          src="/media/us/2024/05/Frame-1-1.png"
          alt=""
          className="sa-hero-curve"
        />
        <div className="sa-container">
          <div className="sa-hero-grid">
            <div className="sa-hero-left">
              <div className="sa-hero-eyebrow">EASY TO USE</div>
              <h1 className="sa-hero-h1">
                Scan your inventory
                <br />
                <span className="sa-hero-h1-bold">in seconds</span>
              </h1>
              <div className="sa-hero-sub">
                A faster and easier scanning experience.{' '}
                <br />
                <span className="sa-hero-sub-bold">
                  No need for difficult software or apps. Just open the box, and start scanning.
                </span>
              </div>
              <div className="sa-hero-cta-group">
                <Link to="/barcode-scanners/" className="sa-btn sa-btn-primary sa-hero-cta">
                  <span>Shop All Scanners</span>
                  <ArrowRight size={20} strokeWidth={1.8} />
                </Link>
                <div className="sa-hero-proof-text">
                  Average rating of 4.7 from 20981 customers
                </div>
                <img
                  src="/media/jp/2024/11/Group-1000005939-1.png"
                  alt="1 Year Warranty 5-Star Rating"
                  className="sa-hero-shield"
                />
              </div>
            </div>

            <div className="sa-hero-right">
              <div className="sa-hero-carousel-wrap">
                <Swiper
                  modules={[EffectFade]}
                  effect="fade"
                  fadeEffect={{ crossFade: true }}
                  loop
                  onSwiper={(s) => {
                    heroSwiperRef.current = s;
                  }}
                  style={{ width: '100%' }}
                >
                  {HERO_SLIDES.map((slide) => (
                    <SwiperSlide key={slide.to}>
                      <Link to={slide.to} className="sa-hero-slide-link">
                        <img src={slide.image} alt={slide.alt} className="sa-hero-slide-img" />
                      </Link>
                    </SwiperSlide>
                  ))}
                </Swiper>

                <div className="sa-hero-arrows">
                  <button
                    type="button"
                    className="sa-slider-circle-btn"
                    aria-label="Previous featured scanner"
                    onClick={() => heroSwiperRef.current?.slidePrev()}
                  >
                    <ChevronLeft size={22} />
                  </button>
                  <button
                    type="button"
                    className="sa-slider-circle-btn"
                    aria-label="Next featured scanner"
                    onClick={() => heroSwiperRef.current?.slideNext()}
                  >
                    <ChevronRight size={22} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ENTERPRISE SOCIAL PROOF (#section-6536-610) */}
      <section id="section-6536-610" className="sa-logos-section">
        <div className="sa-container">
          <h2 className="sa-section-h2 sa-logos-h2">
            <span className="accent">202,000+</span> Businesses Across the US &amp; Worldwide
          </h2>

          <div className="sa-logos-grid">
            {ENTERPRISE_LOGOS.map((logo) => (
              <div key={logo.alt} className="sa-logo-cell">
                <img src={logo.src} alt={logo.alt} loading="lazy" />
              </div>
            ))}
          </div>

          <div className="sa-logos-mobile-swiper">
            <Swiper
              modules={[Autoplay]}
              autoplay={{ delay: 2200, disableOnInteraction: false }}
              loop
              spaceBetween={30}
              slidesPerView={1}
              breakpoints={{
                480: { slidesPerView: 2 },
              }}
            >
              {ENTERPRISE_LOGOS.map((logo) => (
                <SwiperSlide key={logo.alt}>
                  <div className="sa-logo-cell sa-logo-cell-mobile">
                    <img src={logo.src} alt={logo.alt} />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      {/* 3. BEST SELLERS CAROUSEL (#section-6603-610) */}
      <BestSellersCarousel />

      {/* 4. WHY CHOOSE SCANAVENGER (#section-6680-610) */}
      <section id="section-6680-610" className="sa-why-section">
        <div className="sa-container">
          <div className="sa-info-eyebrow">WHY CHOOSE SCANAVENGER</div>
          <h2 className="sa-section-h2" style={{ color: '#000', marginBottom: 10 }}>
            Great Customer Support is in our <strong>DNA</strong>
          </h2>
          <p className="sa-why-sub">
            We are proud to be setting the standard to great customer support for the whole barcode
            scanner industry
          </p>

          <div className="sa-why-grid">
            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Shape-4.svg" alt="" />
              <div className="sa-feature-counter-heading">
                <CountUpStat target={95} suffix="%" /> Customer Satisfaction
              </div>
              <div className="sa-feature-blurb">in the last 90 days</div>
            </div>

            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Shape-5.svg" alt="" />
              <div className="sa-feature-counter-heading">
                <CountUpStat target={0.3} suffix="h" decimals={1} /> of average response time
              </div>
              <div className="sa-feature-blurb">in the last 90 days</div>
            </div>

            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Shape-6.svg" alt="" />
              <div className="sa-feature-counter-heading">
                <CountUpStat target={84} suffix="%" /> resolution rate
              </div>
              <div className="sa-feature-blurb">in the last 90 days</div>
            </div>

            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Shape-8.svg" alt="" />
              <div className="sa-feature-guarantee-heading">90-Day Money Back Guarantee</div>
              <div className="sa-feature-blurb">
                All products come with a full year of ScanAvenger warranty as well as 90 day money
                back guarantee.
              </div>
            </div>

            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Shape-7.svg" alt="" />
              <div className="sa-feature-guarantee-heading">Free standard Shipping</div>
              <div className="sa-feature-blurb">
                1-6 days for all orders to US, Canada, UK, Germany, France, Spain, Italy, Austria,
                Australia, Japan.
              </div>
            </div>

            <div className="sa-feature-card">
              <img src="/media/us/2024/03/Group-44.svg" alt="" />
              <div className="sa-feature-guarantee-heading">Safety First</div>
              <div className="sa-feature-blurb">Our products are certified CE, FCC, RoHS</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. BARCODE SCANNER RESOURCES (#section-6719-610) */}
      <section id="section-6719-610" className="sa-resources-section">
        <div className="sa-container">
          <div className="sa-info-eyebrow">BARCODE SCANNER RESOURCES</div>
          <div className="sa-two-col">
            <div>
              <h2 className="sa-section-h2" style={{ color: '#000', marginBottom: 10 }}>
                All information about your Scanners in one place
              </h2>
              <p className="sa-body-16" style={{ marginBottom: 48 }}>
                We are here to help you solve any difficulty with your ScanAvenger products. From
                User Manuals to asking questions directly, here is all the information you need.
              </p>
              <Link to="/help/" className="sa-btn sa-btn-outline sa-outline-cta">
                <span>Check Our Resource Center</span>
                <Search size={20} />
              </Link>
            </div>

            <div>
              <Link to="/help/" className="sa-resources-arc-wrap">
                <img
                  src="/media/us/2026/11/A-·-Icon-arc@2x.png"
                  alt="Barcode Scanner Resources"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. TOP SELLER SPOTLIGHT (#section-6730-610) */}
      <section id="section-6730-610" className="sa-topseller-section">
        <img
          src="/media/us/2023/10/Group-3.png"
          alt=""
          className="sa-topseller-pattern"
        />
        <div className="sa-container" style={{ position: 'relative', zIndex: 2 }}>
          <div className="sa-two-col" style={{ marginTop: 25 }}>
            <div>
              <div className="sa-topseller-card">
                <img
                  src="/media/us/2024/03/001-no-icons-1-1.png"
                  alt="SA9000 Series Pro Barcode Scanner"
                  loading="lazy"
                />
              </div>
            </div>

            <div>
              <div className="sa-info-eyebrow">TOP SELLER</div>
              <h2 className="sa-section-h2 sa-topseller-h2">
                <strong>SA9000 Series Pro</strong>
                <br />
                Superlight and up to 493 ft of transmission range
              </h2>
              <p className="sa-body-16" style={{ marginBottom: 48 }}>
                ScanAvenger Wireless Barcode Scanner: A sleek 3-in-1 handheld device with no need
                for software downloads or installations, featuring smart charging functionality and
                multiple scan modes compatible with various devices and POS systems.
              </p>
              <Link
                to="/product/sa9000-series-pro-1d2d/"
                className="sa-btn sa-btn-outline sa-outline-cta sa-topseller-cta"
              >
                <span>Check the SA9000</span>
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. OUR BRAND VALUES (#section-6743-610) */}
      <section id="section-6743-610" className="sa-values-section">
        <div className="sa-container">
          <h2 className="sa-section-h2 sa-values-h2">Our Brand Values</h2>
          <div className="sa-values-grid">
            {BRAND_VALUES.map((v) => (
              <div key={v.title} className="sa-value-card">
                <img src={v.icon} alt="" loading="lazy" />
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CUSTOMER TESTIMONIALS (#section-6763-610) */}
      <section id="section-6763-610" className="sa-testimonials-section">
        <div className="sa-container">
          <h2 className="sa-section-h2 sa-reviews-h2">
            200,000+ Satisfied Customers Worldwide
          </h2>

          <div className="sa-reviews-slider-wrap">
            <button
              type="button"
              className="sa-review-arrow sa-review-arrow--prev"
              aria-label="Previous customer review"
              onClick={() => reviewSwiperRef.current?.slidePrev()}
            >
              <ChevronLeft size={20} />
            </button>

            <div className="sa-swiper-wrap sa-reviews-swiper-wrap">
              <Swiper
                modules={[Autoplay, Pagination]}
                onSwiper={(s) => {
                  reviewSwiperRef.current = s;
                }}
                autoplay={{ delay: 4000, disableOnInteraction: false }}
                loop
                pagination={{ clickable: true }}
                spaceBetween={30}
                slidesPerView={1}
                breakpoints={{
                  768: { slidesPerView: 2 },
                  1100: { slidesPerView: 3 },
                }}
              >
                {TESTIMONIALS.map((t) => (
                  <SwiperSlide key={t.name} style={{ height: 'auto' }}>
                    <Link
                      to="/product/sa9000-series-pro-1d2d/#reviews"
                      className="sa-review-card"
                    >
                      <img src={t.avatar} alt={t.name} className="sa-review-avatar" />
                      <div className="sa-review-name-wrapper">
                        <div className="sa-review-name">{t.name}</div>
                        <div className="sa-review-role">{t.role}</div>
                      </div>
                      <p className="sa-review-quote">{t.quote}</p>
                      <div className="sa-review-stars">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <img key={i} src="/media/jp/2024/10/Vector-6.svg" alt="" />
                        ))}
                      </div>
                      <div className="sa-review-loc">
                        <img src="/media/jp/2024/10/Location.png" alt="" />
                        <span>{t.location}</span>
                      </div>
                    </Link>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            <button
              type="button"
              className="sa-review-arrow sa-review-arrow--next"
              aria-label="Next customer review"
              onClick={() => reviewSwiperRef.current?.slideNext()}
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="sa-reviews-cta-bar">
            <div className="sa-reviews-cta-text">
              Click here to see real feedback from real customers
            </div>
            <Link
              to="/product/sa9000-series-pro-1d2d/#reviews"
              className="sa-btn sa-btn-outline sa-see-reviews-btn"
            >
              <span>See all reviews</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. HELP DESK LINKS (#section-6789-610) */}
      <section id="section-6789-610" className="sa-helpdesk-section">
        <div className="sa-container">
          <div className="sa-section-eyebrow-muted sa-helpdesk-eyebrow">HELP DESK</div>

          <div className="sa-helpdesk-stack">
            <div className="sa-helpdesk-intro">
              <h2 className="sa-section-h2" style={{ color: '#000' }}>
                Other resources you might need
              </h2>
              <p className="sa-helpdesk-desc">
                Need some help finding the User Manuals for your scanner? Here is all the
                information you need.
              </p>
            </div>

            <Link to="/support/" className="sa-helpdesk-row">
              <div>
                <h3>Support Page</h3>
                <p className="sa-helpdesk-desc">
                  User Manuals, warranty information, contact details, FAQ
                </p>
              </div>
              <span className="sa-helpdesk-link">
                <span>Go to support</span>
                <ArrowRight size={14} />
              </span>
            </Link>

            <Link to="/contact/" className="sa-helpdesk-row">
              <div>
                <h3>Contact Us</h3>
                <p className="sa-helpdesk-desc">
                  We are here to help you find the right product, and answer questions about with
                  your ScanAvenger scanner.
                </p>
              </div>
              <span className="sa-helpdesk-link">
                <span>Get help</span>
                <ArrowRight size={14} />
              </span>
            </Link>

            <Link to="/how-to-videos/" className="sa-helpdesk-row sa-helpdesk-row--last">
              <div>
                <h3>How to Videos</h3>
                <p className="sa-helpdesk-desc">
                  Quick videos showing how to connect your scanners and custom configuring it so you
                  get the most out of them.
                </p>
              </div>
              <span className="sa-helpdesk-link">
                <span>Check the videos</span>
                <ArrowRight size={14} />
              </span>
            </Link>
          </div>

          <div className="sa-warranty-footnote">
            * The warranty can be extended by emailing us with your order number
          </div>
        </div>
      </section>
    </>
  );
};
