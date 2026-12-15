import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/pagination';
import industriesData from '../data/industries.json';
import productsData from '../data/products.json';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface IndustryEntry {
  slug: string;
  group: string;
  pageTitle: string;
  title: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroImage: string;
  includesHeading: string;
  includesSubheading: string;
  includesSlides: { icon: string; title: string; text: string }[];
  useCasesImage: string;
  useCasesHeading: string;
  useCases: { title: string; text: string }[];
  useCasesCta: string;
  catalogHeading: string;
  shopHeading: string;
  reviewsAtBottom: boolean;
}

const INDUSTRY_TRUST_TAGS = [
  { icon: '/media/us/2024/03/badge-guarantee.svg', label: '90-Day Money-Back Guarantee' },
  { icon: '/media/us/2024/03/Shape-2.svg', label: 'Free Standard Shipping' },
  { icon: '/media/us/2024/03/Shape-3.svg', label: 'Certified CE, FCC, RoHS' },
];

const INDUSTRY_REVIEWS = [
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

const CATALOG_COLUMNS = [
  {
    name: 'Generic Barcode Scanner',
    image: '/media/jp/2026/07/cc6a878c-a3a8-4d30-a9fd-11f26bd15c66.png',
    slug: '',
    isGeneric: true,
    ctaLabel: 'Not Sold By Us',
  },
  {
    name: 'SA9000 Series Pro',
    image: '/media/jp/2023/10/001-no-icons-4.jpg',
    slug: 'sa9000-series-pro-1d2d',
    isGeneric: false,
    ctaLabel: 'Add to Cart',
  },
  {
    name: 'SA9200 Series Pro',
    image: '/media/us/2023/10/Main-1.jpg',
    slug: 'sa9200-series-pro-1d2d',
    isGeneric: false,
    ctaLabel: 'Add to Cart',
  },
  {
    name: 'SA9300 Series Pro',
    image: '/media/us/2026/03/SA9300-Off-The-Stand-V2.0.png',
    slug: 'sa9300-1d2d-wi-fi-bluetooth-industrial-ip65-scanner',
    isGeneric: false,
    ctaLabel: 'Add to Cart',
  },
  {
    name: 'SA8900 Series Pro',
    image: '/media/us/2026/09/01-no-Icons.jpg',
    slug: 'sa8900-series-1d2d-3',
    isGeneric: false,
    ctaLabel: 'Add to Cart',
  },
];

const CATALOG_RATINGS = [
  { score: 3.9, count: '(<50 reviews)' },
  { score: 4.8, count: '(+1400 reviews)' },
  { score: 4.8, count: '(+1200 reviews)' },
  { score: 4.9, count: '(+542 reviews)' },
  { score: 4.7, count: '(+976 reviews)' },
];

const CATALOG_TEXT_ROWS_BEFORE_RATING = [
  {
    label: 'Differenciator',
    values: [
      'Generic barcode scanner',
      "Our Best Seller. Capable of high volume scanning, and can cover most configurations that you'll ever need.",
      'Highly customizable configuration settings packed into a modern design, equipped with USB-C charging.',
      'A Rugged Industrial IP65 scanner, built with durable, shock-resistant material, and includes a battery indicator and ON/OFF switch.',
      'Built with durable, shock-resistant materials and an ergonomic design, capable of scanning both 1D and 2D codes',
    ],
  },
  {
    label: 'Price',
    values: ['$89', '$78.97', '$77.99', '$73.99', '$61.99'],
  },
];

const CATALOG_TEXT_ROWS_AFTER_RATING = [
  {
    label: 'Compatibility',
    values: [
      'Windows Only',
      'Windows / IOS / Mac / Android / Linux',
      'Windows / IOS / Mac / Android / Linux',
      'Windows / IOS / Mac / Android / Linux',
      'Windows / IOS / Mac / Android / Linux',
    ],
  },
  {
    label: 'Code Support',
    values: ['1D & 2D', '1D & 2D', '1D & 2D', '1D & 2D', '1D & 2D'],
  },
  {
    label: 'Configuration',
    values: [
      'Simple Configurations Only',
      'Advanced Configurations (Including CTRL/SHIFT/ALT)',
      'Advanced Configurations (Including CTRL/SHIFT/ALT)',
      'Advanced Configurations (Including CTRL/SHIFT/ALT)',
      'Advanced Configurations (Including CTRL/SHIFT/ALT)',
    ],
  },
  {
    label: 'Warranty',
    values: [
      '6 Months',
      '1 Year + Support for Life',
      '1 Year + Support for Life',
      '1 Year + Support for Life',
      '1 Year + Support for Life',
    ],
  },
];

const SHOP_CAROUSEL_SLUGS = [
  'sa9000-series-pro-1d2d',
  'sa9200-series-pro-1d2d',
  'sa3600-series-1d',
  'sa8800-series-pro-1d2d',
  'sa1100-series-pro-slim-1d2d',
  'sa9100-1d2d-wi-fi-bluetooth-barcode-scanner-2026',
  'sa9300-1d2d-wi-fi-bluetooth-industrial-ip65-scanner',
  'sa9400-1d2d-wi-fi-bluetooth-scanner-with-lcd-display',
  'sa1200-1d2d-wi-fi-bluetooth-ring-barcode-scanner',
  'sa1000-series-slim-1d',
  'sa3500-series-pro-1d',
  'sa8900-series-1d2d-3',
];

const SliderArrowSvg: React.FC = () => (
  <svg width="8" height="12" viewBox="0 0 9 16" fill="none" aria-hidden="true">
    <path
      d="M1.5 1.5L7.5 8L1.5 14.5"
      stroke="#ffffff"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IndustryPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { convertPriceText } = useStore();
  const map = industriesData as Record<string, IndustryEntry>;
  const data = map[slug] || Object.values(map)[0];
  const allProducts = productsData as Product[];

  const [includesIdx, setIncludesIdx] = useState(0);
  const reviewsSwiperRef = useRef<SwiperInstance | null>(null);
  const shopSwiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    document.title = data.pageTitle || `${data.title} - ScanAvenger`;
    setIncludesIdx(0);
  }, [data.pageTitle, data.title, slug]);

  const carouselProducts = SHOP_CAROUSEL_SLUGS.map((s) =>
    allProducts.find((p) => p.slug === s)
  ).filter(Boolean) as Product[];

  const slideCount = data.includesSlides.length;

  const reviewsSection = (
    <section className="sa-ind-s4" key="reviews">
      <div className="sa-ind-inner">
        <div className="sa-ind-reviews-wrap">
          <button
            type="button"
            className="sa-ind-rev-arrow prev"
            aria-label="Previous testimonial"
            onClick={() => reviewsSwiperRef.current?.slidePrev()}
          >
            <ChevronLeft size={20} />
          </button>

          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            onSwiper={(s) => {
              reviewsSwiperRef.current = s;
            }}
            loop
            autoplay={{ delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            pagination={{ clickable: true }}
            spaceBetween={30}
            slidesPerView={1}
            breakpoints={{
              768: { slidesPerView: 2 },
              1281: { slidesPerView: 3 },
            }}
            className="sa-ind-reviews-swiper"
          >
            {INDUSTRY_REVIEWS.map((rev) => (
              <SwiperSlide key={rev.name} style={{ height: 'auto' }}>
                <article className="sa-ind-review-card">
                  <img src={rev.avatar} alt={rev.name} className="sa-ind-review-avatar" />
                  <div className="sa-ind-review-name-wrap">
                    <div className="sa-ind-review-name">{rev.name}</div>
                    <div className="sa-ind-review-role">{rev.role}</div>
                  </div>
                  <div className="sa-ind-review-quote">{rev.quote}</div>
                  <div className="sa-ind-review-stars" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <img key={i} src="/media/jp/2024/10/Vector-6.svg" alt="" />
                    ))}
                  </div>
                  <div className="sa-ind-review-loc">
                    <img src="/media/jp/2024/10/Location.png" alt="" />
                    <span>{rev.location}</span>
                  </div>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            className="sa-ind-rev-arrow next"
            aria-label="Next testimonial"
            onClick={() => reviewsSwiperRef.current?.slideNext()}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );

  const tableSection = (
    <section className="sa-ind-s5" key="table">
      <div className="sa-ind-inner sa-ind-s5-inner">
        <h2 className="sa-ind-s5-h2">{data.catalogHeading}</h2>
        <div className="sa-ind-cmp-scroll">
          <div className="sa-ind-cmp-table">
            <div className="sa-ind-cmp-row sa-ind-cmp-head">
              <div className="sa-ind-cmp-label" />
              {CATALOG_COLUMNS.map((col) => (
                <div key={col.name} className="sa-ind-cmp-cell">
                  <img src={col.image} alt={col.name} />
                  <h4>{col.name}</h4>
                  {col.isGeneric ? (
                    <span className="sa-ind-cmp-btn-disabled">{col.ctaLabel}</span>
                  ) : (
                    <Link className="sa-ind-cmp-btn" to={`/product/${col.slug}/`}>
                      {col.ctaLabel}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {CATALOG_TEXT_ROWS_BEFORE_RATING.map((row) => (
              <div key={row.label} className="sa-ind-cmp-row">
                <div className="sa-ind-cmp-label">{row.label}</div>
                {row.values.map((val, idx) => (
                  <div key={idx} className="sa-ind-cmp-cell">
                    {row.label === 'Price' ? convertPriceText(val) : val}
                  </div>
                ))}
              </div>
            ))}

            <div className="sa-ind-cmp-row">
              <div className="sa-ind-cmp-label">Rating</div>
              {CATALOG_RATINGS.map((r, idx) => (
                <div key={idx} className="sa-ind-cmp-cell">
                  <span className="sa-ind-rating-number">{r.score.toFixed(1)}</span>
                  <div
                    className="sa-ind-stars"
                    style={{ ['--rating' as string]: r.score }}
                    aria-label={`${r.score} out of 5 stars`}
                  />
                  <span className="sa-ind-review-count">{r.count}</span>
                </div>
              ))}
            </div>

            {CATALOG_TEXT_ROWS_AFTER_RATING.map((row) => (
              <div key={row.label} className="sa-ind-cmp-row">
                <div className="sa-ind-cmp-label">{row.label}</div>
                {row.values.map((val, idx) => (
                  <div key={idx} className="sa-ind-cmp-cell">
                    {val}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  const shopCarouselSection = (
    <section className="sa-ind-s6" key="shop">
      <div className="sa-ind-inner sa-ind-s6-inner">
        <h2 id="shop-all-scanners" className="sa-ind-s6-h2">
          {data.shopHeading}
        </h2>

        <div className="sa-shop-tags-row">
          {INDUSTRY_TRUST_TAGS.map((tag) => (
            <div key={tag.label} className="sa-shop-tag">
              <img src={tag.icon} alt="" className="sa-shop-tag-icon" />
              <div className="sa-shop-tag-text">{tag.label}</div>
            </div>
          ))}
        </div>

        <div className="sa-ind-s6-carousel-row">
          <button
            type="button"
            className="sa-ind-shop-arrow prev"
            aria-label="Previous scanners"
            onClick={() => shopSwiperRef.current?.slidePrev()}
          >
            <ChevronLeft size={22} />
          </button>

          <div className="sa-ind-s6-swiper-wrap">
            <Swiper
              modules={[Navigation, Pagination]}
              onSwiper={(s) => {
                shopSwiperRef.current = s;
              }}
              loop
              pagination={{ clickable: true }}
              spaceBetween={16}
              slidesPerView={1}
              breakpoints={{
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="sa-ind-shop-swiper"
            >
              {carouselProducts.map((prod) => (
                <SwiperSlide key={prod.id} style={{ height: 'auto' }}>
                  <ProductCard product={prod} variant="shop" />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <button
            type="button"
            className="sa-ind-shop-arrow next"
            aria-label="Next scanners"
            onClick={() => shopSwiperRef.current?.slideNext()}
          >
            <ChevronRight size={22} />
          </button>
        </div>
      </div>
    </section>
  );

  return (
    <div className="sa-ind-page">
      {/* Section 1: Full-bleed Gradient Hero (#section-2) */}
      <section className="sa-ind-s1">
        <div className="sa-ind-inner sa-ind-s1-grid">
          <div className="sa-ind-s1-left">
            <h1 className="sa-ind-s1-h1">{data.heroTitle}</h1>
            <div className="sa-ind-s1-sub">{data.heroSubtitle}</div>
            <a href="#shop-all-scanners" className="sa-ind-s1-cta">
              {data.heroCta}
            </a>
          </div>
          <div className="sa-ind-s1-right">
            {data.heroImage && <img src={data.heroImage} alt={data.heroTitle} />}
          </div>
        </div>
      </section>

      {/* Section 2: Equipment Includes (#section-10) */}
      <section className="sa-ind-s2">
        <div className="sa-ind-inner sa-ind-s2-inner">
          <div className="sa-ind-s2-head">
            <h2 className="sa-ind-s2-h2">{data.includesHeading}</h2>
            <div className="sa-ind-s2-sub">{data.includesSubheading}</div>
          </div>

          <div className="sa-ind-s2-slider">
            <button
              type="button"
              className="sa-ind-s2-arrow prev"
              aria-label="Previous equipment highlight"
              onClick={() => setIncludesIdx((i) => (i - 1 + slideCount) % slideCount)}
            >
              <SliderArrowSvg />
            </button>

            <div className="sa-ind-s2-viewport">
              <div
                className="sa-ind-s2-track"
                style={{ ['--slide-idx' as string]: includesIdx }}
              >
                {data.includesSlides.map((slide, idx) => (
                  <div key={idx} className="sa-ind-s2-slide">
                    <img
                      src={slide.icon}
                      alt=""
                      className={`sa-ind-s2-icon ${idx === 2 ? 'is-third' : ''}`}
                    />
                    <h3 className="sa-ind-s2-title">{slide.title}</h3>
                    <div className="sa-ind-s2-text">{slide.text}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="sa-ind-s2-arrow next"
              aria-label="Next equipment highlight"
              onClick={() => setIncludesIdx((i) => (i + 1) % slideCount)}
            >
              <SliderArrowSvg />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Industry Environments / Use Cases (#section-32) */}
      <section className="sa-ind-s3">
        <div className="sa-ind-inner sa-ind-s3-grid">
          <div className="sa-ind-s3-left">
            {data.useCasesImage && (
              <img src={data.useCasesImage} alt={data.useCasesHeading} className="sa-ind-s3-img" />
            )}
          </div>
          <div className="sa-ind-s3-right">
            <h2 className="sa-ind-s3-h2">{data.useCasesHeading}</h2>
            {data.useCases.map((uc, idx) => (
              <React.Fragment key={idx}>
                <div className={`sa-ind-s3-item-title ${idx > 0 ? 'has-mt' : ''}`}>
                  {uc.title}
                </div>
                <div className="sa-ind-s3-item-text">{uc.text}</div>
              </React.Fragment>
            ))}
            <Link to="/barcode-scanners/" className="sa-ind-s3-cta">
              {data.useCasesCta || 'Explore more'}
            </Link>
          </div>
        </div>
      </section>

      {/* Sections 4, 5, 6 (28 pages: Reviews -> Table -> Shop; e-commerce: Table -> Shop -> Reviews) */}
      {data.reviewsAtBottom ? (
        <>
          {tableSection}
          {shopCarouselSection}
          {reviewsSection}
        </>
      ) : (
        <>
          {reviewsSection}
          {tableSection}
          {shopCarouselSection}
        </>
      )}
    </div>
  );
};
