import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { X } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/pagination';
import productsData from '../data/products.json';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { applyRouteSeo } from '../utils/seo';

const OS_ICONS = [
  { src: '/media/us/2024/03/Vector.svg', alt: 'Windows', compact: false },
  { src: '/media/us/2024/03/Vector-1.svg', alt: 'iOS', compact: false },
  { src: '/media/us/2024/03/Vector-2.svg', alt: 'macOS', compact: true },
  { src: '/media/us/2024/03/OS-Logos.svg', alt: 'Android', compact: true },
  { src: '/media/us/2024/03/OS-Logos-1.svg', alt: 'Linux', compact: false },
];

const PARTNER_LOGOS = [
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

const CERT_BADGES = [
  { src: '/media/us/2025/06/rmi-logo-100x100.webp', alt: 'RMI', width: 40 },
  { src: '/media/us/2025/06/FCC-ICON.png', alt: 'FCC', width: 32 },
  { src: '/media/us/2025/06/CE-ICON.png', alt: 'CE', width: 32 },
  { src: '/media/us/2025/06/ROHS-ICON-no-border-100x100.png', alt: 'RoHS', width: 50 },
];

const PDP_BEST_SELLER_SLUGS = [
  'sa9000-series-pro-1d2d',
  'sa9200-series-pro-1d2d',
  'sa8800-series-pro-1d2d',
  'sa3600-series-1d',
  'sa1100-series-pro-slim-1d2d',
];

function formatFullShippingDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toLocaleDateString('en-US', { month: 'long', day: '2-digit' });
}

function parseMinQty(qtyLabel: string): number {
  const m = qtyLabel.match(/\d+/);
  return m ? parseInt(m[0], 10) : 1;
}

const BagIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 28 32" fill="currentColor" aria-hidden="true">
    <path d="M14.086 0c3.737 0 6.756 3.019 6.756 6.756v0.611c0.539 0.108 1.042 0.269 1.527 0.485 1.437 0.665 2.641 1.707 3.486 3.037 0.521 0.809 0.826 1.707 1.060 2.803 0.234 1.078 0.413 2.408 0.665 4.115v0.090c0.305 2.192 0.539 3.899 0.611 5.282 0.072 1.401-0.018 2.569-0.431 3.647-0.683 1.743-1.958 3.216-3.593 4.133-1.006 0.557-2.138 0.809-3.54 0.934-1.384 0.126-3.108 0.126-5.318 0.126h-2.408c-2.21 0-3.935 0-5.318-0.126s-2.533-0.377-3.54-0.934c-1.635-0.916-2.911-2.39-3.594-4.133-0.431-1.078-0.503-2.246-0.431-3.647 0.072-1.384 0.323-3.090 0.611-5.282v-0.090c0.252-1.707 0.431-3.037 0.665-4.115 0.252-1.096 0.539-1.994 1.060-2.803 0.844-1.33 2.048-2.39 3.486-3.037 0.485-0.234 0.988-0.377 1.527-0.485v-0.611c0-3.737 3.019-6.756 6.756-6.756zM8.427 14.931c-0.593 0-1.060-0.485-1.060-1.060v-4.294c-0.234 0.072-0.431 0.144-0.629 0.234-1.060 0.485-1.958 1.258-2.569 2.246-0.323 0.503-0.557 1.132-0.773 2.102-0.216 0.988-0.395 2.246-0.629 3.989-0.305 2.246-0.539 3.881-0.611 5.157-0.072 1.258 0.036 2.084 0.287 2.749 0.503 1.294 1.455 2.372 2.659 3.054 0.629 0.341 1.419 0.557 2.677 0.665 1.276 0.108 2.911 0.108 5.193 0.108h2.318c2.282 0 3.917 0 5.193-0.108 1.258-0.108 2.066-0.323 2.677-0.665 1.204-0.683 2.156-1.761 2.659-3.054 0.27-0.665 0.359-1.473 0.287-2.749s-0.287-2.893-0.611-5.157c-0.252-1.761-0.413-3.019-0.629-3.989s-0.449-1.599-0.773-2.102c-0.629-0.988-1.527-1.761-2.569-2.246-0.198-0.090-0.395-0.162-0.629-0.234v4.294c0 0.593-0.485 1.060-1.060 1.060s-1.060-0.485-1.060-1.060v-4.582c-0.898-0.036-2.012-0.036-3.468-0.036h-2.318c-1.455 0-2.569 0-3.468 0.036v4.582c0 0.593-0.485 1.060-1.060 1.060zM15.344 7.115c1.33 0 2.462 0 3.396 0.036v-0.395c0-2.551-2.066-4.618-4.618-4.618s-4.618 2.066-4.618 4.618v0.395c0.952-0.036 2.066-0.036 3.396-0.036h2.444z" />
  </svg>
);

const PrevArrowIcon: React.FC = () => (
  <svg viewBox="0 0 16 32" fill="currentColor" aria-hidden="true">
    <path d="M13.268 32c-0.593 0-1.186-0.219-1.655-0.671l-4.808-4.777c-4.090-4.059-6.338-6.275-6.728-9.397-0.094-0.765-0.094-1.545 0-2.31 0.39-3.122 2.654-5.339 6.728-9.397l4.808-4.777c0.921-0.905 2.404-0.905 3.309 0 0.905 0.921 0.905 2.404 0 3.309l-4.808 4.777c-3.341 3.309-5.182 5.136-5.385 6.665-0.047 0.375-0.047 0.749 0 1.124 0.187 1.53 2.045 3.356 5.385 6.665l4.808 4.777c0.921 0.905 0.921 2.388 0 3.309-0.453 0.468-1.061 0.687-1.67 0.687z" />
  </svg>
);

const NextArrowIcon: React.FC = () => (
  <svg viewBox="0 0 16 32" fill="currentColor" aria-hidden="true">
    <path d="M2.341 32c-0.609 0-1.202-0.234-1.67-0.687-0.905-0.921-0.905-2.404 0-3.309l4.808-4.777c3.341-3.309 5.182-5.136 5.385-6.665 0.047-0.375 0.047-0.749 0-1.124-0.187-1.514-2.029-3.341-5.385-6.665l-4.792-4.761c-0.905-0.921-0.921-2.404-0.016-3.325s2.388-0.921 3.309 0l4.808 4.777c4.090 4.043 6.338 6.275 6.728 9.397 0.094 0.765 0.094 1.545 0 2.295-0.39 3.122-2.654 5.354-6.728 9.397l-4.808 4.777c-0.453 0.453-1.046 0.671-1.655 0.671z" />
  </svg>
);

const ChevronDownThin: React.FC<{ rotated?: boolean }> = ({ rotated }) => (
  <svg
    className={`sa-pdp-acc-chev ${rotated ? 'is-open' : ''}`}
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M0 6c0-0.128 0.049-0.256 0.146-0.354 0.195-0.195 0.512-0.195 0.707 0l8.646 8.646 8.646-8.646c0.195-0.195 0.512-0.195 0.707 0s0.195 0.512 0 0.707l-9 9c-0.195 0.195-0.512 0.195-0.707 0l-9-9c-0.098-0.098-0.146-0.226-0.146-0.354z" />
  </svg>
);

const InfoMiniIcon: React.FC = () => (
  <span className="sa-pdp-info-badge" title="Scanner barcode reading capability" aria-hidden="true">
    <svg viewBox="0 0 10 28" fill="currentColor">
      <path d="M10 21v2c0 0.547-0.453 1-1 1h-8c-0.547 0-1-0.453-1-1v-2c0-0.547 0.453-1 1-1h1v-6h-1c-0.547 0-1-0.453-1-1v-2c0-0.547 0.453-1 1-1h6c0.547 0 1 0.453 1 1v9h1c0.547 0 1 0.453 1 1zM8 3v3c0 0.547-0.453 1-1 1h-4c-0.547 0-1-0.453-1-1v-3c0-0.547 0.453-1 1-1h4c0.547 0 1 0.453 1 1z" />
    </svg>
  </span>
);

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart, currency, formatPrice, convertPriceText } = useStore();
  const allProducts = productsData as Product[];
  const product = useMemo(
    () => allProducts.find((p) => p.slug === slug) || allProducts[0],
    [allProducts, slug]
  );

  const mainSwiperRef = useRef<SwiperInstance | null>(null);
  const thumbSwiperRef = useRef<SwiperInstance | null>(null);
  const bestSwiperRef = useRef<SwiperInstance | null>(null);

  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [cmrtModalOpen, setCmrtModalOpen] = useState(false);
  const [qty, setQty] = useState(1);
  const [extendedWarranty, setExtendedWarranty] = useState(false);
  const [visibleReviews, setVisibleReviews] = useState(6);
  const [openAcc, setOpenAcc] = useState<Record<string, boolean>>({
    desc: true,
    included: true,
    specs: true,
    manuals: true,
    reviews: true,
  });

  useEffect(() => {
    document.title = product.pageTitle || `${product.name} - ScanAvenger`;
    setActiveImg(0);
    setLightboxOpen(false);
    setCmrtModalOpen(false);
    setQty(1);
    setExtendedWarranty(false);
    setVisibleReviews(6);
    setOpenAcc({
      desc: true,
      included: true,
      specs: true,
      manuals: true,
      reviews: true,
    });
    mainSwiperRef.current?.slideTo(0, 0);
    thumbSwiperRef.current?.slideTo(0, 0);
  }, [product.slug, product.name, product.pageTitle]);

  useEffect(() => {
    const convertedPrice = Number((product.price * currency.rate).toFixed(currency.decimals));
    applyRouteSeo({
      title: product.pageTitle || `${product.name} - ScanAvenger`,
      description:
        product.shortDescription ||
        `Buy the ${product.name} from ScanAvenger. Plug-and-play wireless barcode scanner with free shipping, 90-day money-back guarantee, and 24/7 support.`,
      pathname: `/product/${product.slug}/`,
      ogType: 'product',
      ogImage: product.images?.[0],
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        sku: product.sku,
        image: product.images?.map((img) =>
          img.startsWith('http') ? img : `https://scanavenger.com${img}`
        ),
        description: product.shortDescription || product.name,
        brand: { '@type': 'Brand', name: 'ScanAvenger' },
        offers: {
          '@type': 'Offer',
          url: `https://scanavenger.com/product/${product.slug}/`,
          priceCurrency: currency.code,
          price: convertedPrice,
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
        ...(product.rating > 0 && product.reviewCount > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: product.rating,
                reviewCount: product.reviewCount,
              },
            }
          : {}),
      },
    });
  }, [product, currency]);

  const images =
    product.images && product.images.length > 0
      ? product.images
      : ['/media/us/2023/10/SA9000-Sale-photo.png'];
  const currentImg = images[Math.min(activeImg, images.length - 1)];

  const starIcons =
    product.starIcons && product.starIcons.length === 5
      ? product.starIcons
      : Array(5).fill('/media/jp/2024/09/Shape.svg');

  const hasAddToCart = product.hasAddToCart ?? product.inStock;
  const hasStockBadge = product.hasStockBadge ?? product.inStock;
  const hasWarrantyAddon =
    product.hasWarrantyAddon ?? (hasAddToCart && product.warrantyAddonPrice > 0);
  const warrantyPrice = product.warrantyAddonPrice || 8.99;
  const displayedSubtotal =
    (product.price + (extendedWarranty && hasWarrantyAddon ? warrantyPrice : 0)) * qty;

  const pdpBullets =
    product.pdpBullets && product.pdpBullets.length > 0 ? product.pdpBullets : product.features;
  const scannerTypeItems = product.scannerTypeItems ?? [];
  const shortHighlights = product.shortHighlights ?? [];
  const quickStartCards = product.quickStartCards ?? [];
  const descFeaturesTop = product.descFeaturesTop ?? [];
  const descFeaturesBottom = product.descFeaturesBottom ?? [];
  const includedCards = product.includedCards ?? [];
  const specDimensions = product.specDimensions ?? [];
  const specBarcodeCompat = product.specBarcodeCompat ?? [];
  const bulkTable = product.bulkTable ?? [];

  const bestSellers = useMemo(
    () =>
      PDP_BEST_SELLER_SLUGS.map((s) => allProducts.find((p) => p.slug === s)).filter(
        Boolean
      ) as Product[],
    [allProducts]
  );

  const toggleAccordion = (key: string) => {
    setOpenAcc((prev) => {
      const nextOpen = !prev[key];
      if (!nextOpen) {
        return { ...prev, [key]: false };
      }
      return {
        desc: false,
        included: false,
        specs: false,
        manuals: false,
        reviews: false,
        [key]: true,
      };
    });
  };

  const jumpToAccordion = (key: 'manuals' | 'reviews', elemId: string) => {
    setOpenAcc({
      desc: false,
      included: false,
      specs: false,
      manuals: false,
      reviews: false,
      [key]: true,
    });
    setTimeout(() => {
      const target = document.getElementById(elemId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  };

  const handleSelectThumb = (idx: number) => {
    setActiveImg(idx);
    mainSwiperRef.current?.slideTo(idx);
  };

  const handleLightboxStep = (dir: -1 | 1) => {
    const nextIdx = (activeImg + dir + images.length) % images.length;
    setActiveImg(nextIdx);
    mainSwiperRef.current?.slideTo(nextIdx);
  };

  return (
    <div className="sa-pdp-page">
      {/* ============================================================
          SECTION 1 (#section-2-3746): SPLIT GALLERY + BUY BOX
         ============================================================ */}
      <section className="sa-pdp-s1">
        <div className="sa-pdp-inner">
          <div className="sa-pdp-wrapper">
            {/* LEFT COLUMN: STICKY GALLERY + 14 PARTNER LOGOS */}
            <div className="sa-pdp-left">
              <div className="sa-pdp-sticky">
                <div className="sa-pdp-main-gallery">
                  {!product.inStock ? (
                    <span className="sa-pdp-oos-badge">Sold Out</span>
                  ) : product.onSale ? (
                    <span className="sa-pdp-onsale">Sale!</span>
                  ) : null}

                  <Swiper
                    key={`main-${product.slug}`}
                    onSwiper={(s) => {
                      mainSwiperRef.current = s;
                    }}
                    onSlideChange={(s) => setActiveImg(s.activeIndex)}
                    slidesPerView={1}
                    speed={500}
                    className="sa-pdp-main-swiper"
                  >
                    {images.map((src, idx) => (
                      <SwiperSlide key={`${src}-${idx}`}>
                        <button
                          type="button"
                          className="sa-pdp-main-slide-btn"
                          onClick={() => {
                            setActiveImg(idx);
                            setLightboxOpen(true);
                          }}
                          aria-label={`Zoom ${product.name} image ${idx + 1}`}
                        >
                          <img src={src} alt={`${product.name} image ${idx + 1}`} />
                        </button>
                      </SwiperSlide>
                    ))}
                  </Swiper>

                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="sa-pdp-gal-arrow sa-pdp-gal-prev"
                        aria-label="Previous product image"
                        onClick={() => {
                          const next = (activeImg - 1 + images.length) % images.length;
                          setActiveImg(next);
                          mainSwiperRef.current?.slideTo(next);
                        }}
                      >
                        <PrevArrowIcon />
                      </button>
                      <button
                        type="button"
                        className="sa-pdp-gal-arrow sa-pdp-gal-next"
                        aria-label="Next product image"
                        onClick={() => {
                          const next = (activeImg + 1) % images.length;
                          setActiveImg(next);
                          mainSwiperRef.current?.slideTo(next);
                        }}
                      >
                        <NextArrowIcon />
                      </button>
                    </>
                  )}
                </div>

                {images.length > 1 && (
                  <div className="sa-pdp-thumbs-wrap">
                    <Swiper
                      key={`thumbs-${product.slug}`}
                      onSwiper={(s) => {
                        thumbSwiperRef.current = s;
                      }}
                      slidesPerView={3}
                      spaceBetween={10}
                      className="sa-pdp-thumb-swiper"
                    >
                      {images.map((src, idx) => (
                        <SwiperSlide key={`thumb-${src}-${idx}`}>
                          <button
                            type="button"
                            className={`sa-pdp-thumb-btn ${idx === activeImg ? 'is-active' : ''}`}
                            onClick={() => handleSelectThumb(idx)}
                            aria-label={`View image ${idx + 1}`}
                          >
                            <img src={src} alt={`${product.shortName} thumbnail ${idx + 1}`} />
                          </button>
                        </SwiperSlide>
                      ))}
                    </Swiper>

                    {images.length > 3 && (
                      <>
                        <button
                          type="button"
                          className="sa-pdp-thumb-arrow sa-pdp-thumb-prev"
                          aria-label="Previous thumbnails"
                          onClick={() => thumbSwiperRef.current?.slidePrev()}
                        >
                          <PrevArrowIcon />
                        </button>
                        <button
                          type="button"
                          className="sa-pdp-thumb-arrow sa-pdp-thumb-next"
                          aria-label="Next thumbnails"
                          onClick={() => thumbSwiperRef.current?.slideNext()}
                        >
                          <NextArrowIcon />
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div className="sa-pdp-partners">
                  <h3 className="sa-pdp-partners-title">
                    Join the <span className="sa-pdp-blue-accent">202,000+</span> Businesses Across
                    the US &amp; Worldwide that bought from us
                  </h3>
                  <div className="sa-pdp-partners-grid">
                    {PARTNER_LOGOS.map((logo) => (
                      <div key={logo.alt} className="sa-pdp-partner-cell">
                        <img src={logo.src} alt={logo.alt} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: PRODUCT INFO, ADDONS, CART, SPECS & HIGHLIGHTS */}
            <div className="sa-pdp-right">
              <nav className="sa-pdp-breadcrumb" aria-label="Breadcrumb">
                <Link to="/">Home</Link>
                <span className="sa-pdp-bc-sep">/</span>
                <Link to="/barcode-scanners/">Barcode Scanners</Link>
                <span className="sa-pdp-bc-sep">/</span>
                <span className="sa-pdp-bc-current">{product.name}</span>
              </nav>

              <div className="sa-pdp-quick-pills">
                <Link
                  to={`/side-by-side-comparison/?product1=${product.id}`}
                  className="sa-pdp-quick-btn sa-pdp-quick-btn--compare"
                >
                  Side-by-Side Comparison
                </Link>
                {product.hasManualsAccordion ? (
                  <button
                    type="button"
                    className="sa-pdp-quick-btn"
                    onClick={() => jumpToAccordion('manuals', 'pdp-acc-manuals')}
                  >
                    Download Manuals
                  </button>
                ) : (
                  <Link to="/user-manuals/" className="sa-pdp-quick-btn">
                    Download Manuals
                  </Link>
                )}
              </div>

              <h1 className="sa-pdp-h1">{product.name}</h1>

              {product.rating > 0 && (
                <a
                  href="#pdp-acc-reviews"
                  className="sa-pdp-review-bar"
                  onClick={(e) => {
                    if (product.hasReviewsAccordion) {
                      e.preventDefault();
                      jumpToAccordion('reviews', 'pdp-acc-reviews');
                    }
                  }}
                >
                  <span className="sa-pdp-review-score">{product.rating.toFixed(1)}/5</span>
                  <span
                    className="sa-pdp-review-stars"
                    aria-label={`${product.rating} out of 5 stars`}
                  >
                    {starIcons.map((src, i) => (
                      <img key={i} src={src} alt="" />
                    ))}
                  </span>
                  <span className="sa-pdp-review-count">
                    Out of {product.reviewCountLabel || '+95 Reviews'}
                  </span>
                </a>
              )}

              <div className="sa-pdp-perks">
                <div className="sa-pdp-perk-row">
                  <img src="/media/us/2024/03/Shape-1.svg" alt="" className="sa-pdp-point-icon" />
                  <span>Get 5 - 10% Bulk Discounts on your order</span>
                </div>
                <div className="sa-pdp-perk-row">
                  <img
                    src="/media/us/2024/03/badge-guarantee-pdp.svg"
                    alt=""
                    className="sa-pdp-point-icon"
                  />
                  <span>90 day Money-back guarantee</span>
                </div>
              </div>

              <div className="sa-pdp-upper-price">
                {product.regularPrice > product.price && (
                  <del className="sa-pdp-price-del">{formatPrice(product.regularPrice)}</del>
                )}
                <ins className="sa-pdp-price-ins">{formatPrice(product.price)}</ins>
              </div>

              {hasAddToCart && (
                <div className="sa-pdp-buy-form">
                  {hasWarrantyAddon && (
                    <div className="sa-pdp-warranty-box">
                      <label className="sa-pdp-warranty-check-row">
                        <input
                          type="checkbox"
                          checked={extendedWarranty}
                          onChange={(e) => setExtendedWarranty(e.target.checked)}
                        />
                        <span className="sa-pdp-warranty-label">
                          {product.warrantyAddonLabel || '2 year Extended Warranty'}{' '}
                          <span className="sa-pdp-warranty-price">
                            (+{formatPrice(warrantyPrice)})
                          </span>
                        </span>
                      </label>
                      <p className="sa-pdp-warranty-desc">
                        {product.warrantyAddonDescription ||
                          'Be protected with our extended warranty. Get an extra 2 year warranty on your ScanAvenger barcode scanner. Things rarely go wrong, however when they do you want to be covered!'}
                      </p>
                      <img
                        src="/media/us/2025/01/Group-1000005940.png"
                        alt="2 Year Warranty"
                        className="sa-pdp-warranty-badge"
                      />
                    </div>
                  )}

                  <div className="sa-pdp-subtotal-price">{formatPrice(displayedSubtotal)}</div>

                  <div className="sa-pdp-cart-row">
                    <div className="sa-pdp-qty-wrap" aria-label="Quantity">
                      <button
                        type="button"
                        className="sa-pdp-qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        className="sa-pdp-qty-input"
                        min={1}
                        step={1}
                        value={qty}
                        aria-label="Product quantity"
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setQty(Number.isFinite(val) && val >= 1 ? val : 1);
                        }}
                      />
                      <button
                        type="button"
                        className="sa-pdp-qty-btn"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => q + 1)}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      className="sa-pdp-atc-btn"
                      onClick={() => addToCart(product, qty, extendedWarranty && hasWarrantyAddon)}
                    >
                      <span>ADD TO CART</span>
                      <BagIcon className="sa-pdp-atc-icon" />
                    </button>
                  </div>
                </div>
              )}

              <div className="sa-pdp-shipping-box">
                <div className="sa-pdp-ship-row">
                  <img
                    src="/media/us/2024/03/Shape-18.svg"
                    alt=""
                    className="sa-pdp-ship-icon sa-pdp-ship-icon--express"
                  />
                  <div className="sa-pdp-ship-text">
                    <span className="sa-pdp-ship-bold">Express estimated shipping </span>
                    <span>{formatFullShippingDate(1)}</span> -{' '}
                    <span>{formatFullShippingDate(3)}</span>
                  </div>
                </div>
                <div className="sa-pdp-ship-row">
                  <img src="/media/us/2024/03/Shape-19.svg" alt="" className="sa-pdp-ship-icon" />
                  <div className="sa-pdp-ship-text">
                    <span className="sa-pdp-ship-bold">Free Standard estimated shipping </span>
                    <span>{formatFullShippingDate(3)}</span> -{' '}
                    <span>{formatFullShippingDate(6)}</span>
                  </div>
                </div>
              </div>

              {hasStockBadge && (
                <div className="sa-pdp-stock-box">
                  <img src="/media/us/2024/03/Presence.svg" alt="" className="sa-pdp-stock-icon" />
                  <span>In-Stock</span>
                </div>
              )}

              <div className="sa-pdp-meta-block">
                {pdpBullets.length > 0 && (
                  <div className="sa-pdp-bullets">
                    {pdpBullets.map((b, i) => (
                      <div key={i} className="sa-pdp-bullet-row">
                        {b.icon && <img src={b.icon} alt="" className="sa-pdp-point-icon" />}
                        <span>{b.text}</span>
                      </div>
                    ))}
                  </div>
                )}

                {scannerTypeItems.length > 0 && (
                  <div className="sa-pdp-meta-group">
                    <div className="sa-pdp-meta-label-row">
                      <span className="sa-pdp-meta-label">Scanner Type:&nbsp;</span>
                      <InfoMiniIcon />
                    </div>
                    <div className="sa-pdp-stype-row">
                      {scannerTypeItems.map((st, idx) => (
                        <div key={idx} className="sa-pdp-stype-item">
                          <img src={st.icon} alt="" className="sa-pdp-stype-icon" />
                          <span>{st.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {product.hasCompatibility !== false && (
                  <div className="sa-pdp-meta-group">
                    <div className="sa-pdp-meta-label">Compatibility:</div>
                    <div className="sa-pdp-os-row">
                      {OS_ICONS.map((os) => (
                        <img
                          key={os.alt}
                          src={os.src}
                          alt={os.alt}
                          title={os.alt}
                          className={`sa-pdp-os-icon ${os.compact ? 'is-compact' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {product.hasCertifications !== false && (
                  <div className="sa-pdp-certs-block">
                    <div className="sa-pdp-meta-label">Certifications:</div>
                    <div className="sa-pdp-cert-logos">
                      {CERT_BADGES.map((c) => (
                        <div key={c.alt} className="sa-pdp-cert-logo-wrap">
                          <img src={c.src} alt={c.alt} style={{ width: c.width }} />
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="sa-pdp-cmrt-trigger"
                      onClick={() => setCmrtModalOpen(true)}
                    >
                      CMRT Compliant Product
                    </button>
                  </div>
                )}
              </div>

              {shortHighlights.length > 0 && (
                <div className="sa-pdp-short-highlights">
                  {shortHighlights.map((item, idx) => (
                    <div key={idx} className="sa-pdp-sh-item">
                      <div className="sa-pdp-sh-head">
                        {item.icon && <img src={item.icon} alt="" className="sa-pdp-sh-icon" />}
                        <span className="sa-pdp-sh-title">{item.title}</span>
                      </div>
                      <div
                        className="sa-pdp-sh-body"
                        dangerouslySetInnerHTML={{ __html: item.html }}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2 (#section-142-3746): BULK DISCOUNT
         ============================================================ */}
      <section className="sa-pdp-s2">
        <div className="sa-pdp-s2-inner">
          <div className="sa-pdp-s2-row">
            <div className="sa-pdp-s2-left">
              <div className="sa-pdp-s2-eyebrow">BULK DISCOUNT</div>
              <h2 className="sa-pdp-s2-h2">
                The more scanners you need, the higher is the discount
              </h2>
              <p className="sa-pdp-s2-copy">
                To ensure you are getting the best deals for the best scanners, we offer discounts
                starting at 5% up to 10%. If you need to make a bigger purchase, let&apos;s negotiate
                an exclusive discount at{' '}
                <a href="mailto:contact@scanavenger.com" className="sa-pdp-s2-email">
                  contact@scanavenger.com
                </a>
              </p>
            </div>

            <div className="sa-pdp-s2-card">
              {bulkTable.length > 0 && (
                <div className="sa-pdp-bulk-table-wrap">
                  <table className="sa-pdp-bulk-table">
                    <tbody>
                      <tr>
                        <td>Quantity</td>
                        {bulkTable.map((col) => (
                          <td
                            key={`q-${col.qty}`}
                            className="sa-pdp-bulk-qty-cell"
                            onClick={() => {
                              setQty(parseMinQty(col.qty));
                              window.scrollTo({ top: 180, behavior: 'smooth' });
                            }}
                            title={`Set quantity to ${parseMinQty(col.qty)}`}
                          >
                            {col.qty}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td>Price</td>
                        {bulkTable.map((col) => (
                          <td
                            key={`p-${col.qty}`}
                            className="sa-pdp-bulk-price-cell"
                            onClick={() => {
                              setQty(parseMinQty(col.qty));
                              window.scrollTo({ top: 180, behavior: 'smooth' });
                            }}
                            title={`Set quantity to ${parseMinQty(col.qty)}`}
                          >
                            {convertPriceText(col.price)}
                          </td>
                        ))}
                      </tr>
                      <tr>
                        <td>Discount</td>
                        {bulkTable.map((col) => (
                          <td key={`d-${col.qty}`}>{col.discount}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
              <div className="sa-pdp-s2-note">
                * Exclusive offers as quantity discounts will be applied at the cart.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3 (#section-182-3746): RESOURCES ACCORDIONS
         ============================================================ */}
      <section id="pdp-resources" className="sa-pdp-s3">
        <div className="sa-pdp-s3-inner">
          <div className="sa-pdp-s3-header">
            <div className="sa-pdp-s3-eyebrow">RESOURCES</div>
            <h2 className="sa-pdp-s3-h2">All you need to know about the {product.name}</h2>
          </div>

          <div className="sa-pdp-accordions">
            {/* ACCORDION 1: Description */}
            <button
              type="button"
              className={`sa-pdp-acc-row ${openAcc.desc ? 'is-active' : ''}`}
              aria-expanded={openAcc.desc}
              onClick={() => toggleAccordion('desc')}
            >
              <span>Description</span>
              <ChevronDownThin rotated={openAcc.desc} />
            </button>
            {openAcc.desc && (
              <div className="sa-pdp-acc-panel">
                <div className="sa-pdp-desc-stack">
                  {product.descriptionBanner && (
                    <img
                      src={product.descriptionBanner}
                      alt={`${product.shortName} overview`}
                      className="sa-pdp-desc-banner"
                    />
                  )}

                  {quickStartCards.length >= 5 && (
                    <div className="sa-pdp-qs-flow">
                      <div className="sa-pdp-qs-top-row">
                        {quickStartCards.slice(0, 3).map((card, i) => (
                          <div key={i} className="sa-pdp-scan-card">
                            <img src={card.icon} alt="" className="sa-pdp-scan-card-img" />
                            {card.text && <div className="sa-pdp-scan-card-text">{card.text}</div>}
                          </div>
                        ))}
                      </div>
                      <img
                        src="/media/jp/2024/10/Group-1000005830.png"
                        alt=""
                        className="sa-pdp-qs-wave"
                      />
                      <div className="sa-pdp-qs-bottom-row">
                        {quickStartCards.slice(3, 5).map((card, i) => (
                          <div key={i} className="sa-pdp-scan-card">
                            <img src={card.icon} alt="" className="sa-pdp-scan-card-img" />
                            {card.text && <div className="sa-pdp-scan-card-text">{card.text}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {descFeaturesTop.length > 0 && (
                    <div className="sa-pdp-desc-features">
                      {descFeaturesTop.map((feat, i) => (
                        <div key={i} className="sa-pdp-desc-feat-card">
                          <div className="sa-pdp-desc-feat-head">
                            {feat.icon && <img src={feat.icon} alt="" />}
                            <h4>{feat.title}</h4>
                          </div>
                          <div
                            className="sa-pdp-desc-feat-body"
                            dangerouslySetInnerHTML={{ __html: feat.html }}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {product.descriptionMidBanner && (
                    <img
                      src={product.descriptionMidBanner}
                      alt={`${product.shortName} features`}
                      className="sa-pdp-desc-mid-banner"
                    />
                  )}

                  {descFeaturesBottom.length > 0 && (
                    <div className="sa-pdp-desc-features">
                      {descFeaturesBottom.map((feat, i) => (
                        <div key={i} className="sa-pdp-desc-feat-card">
                          <div className="sa-pdp-desc-feat-head">
                            {feat.icon && <img src={feat.icon} alt="" />}
                            <h4>{feat.title}</h4>
                          </div>
                          <div
                            className="sa-pdp-desc-feat-body"
                            dangerouslySetInnerHTML={{ __html: feat.html }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ACCORDION 2: What comes with your Barcode Scanner */}
            {product.hasIncludedAccordion && includedCards.length > 0 && (
              <>
                <button
                  type="button"
                  className={`sa-pdp-acc-row ${openAcc.included ? 'is-active' : ''}`}
                  aria-expanded={openAcc.included}
                  onClick={() => toggleAccordion('included')}
                >
                  <span>What comes with your Barcode Scanner</span>
                  <ChevronDownThin rotated={openAcc.included} />
                </button>
                {openAcc.included && (
                  <div className="sa-pdp-acc-panel">
                    <div className="sa-pdp-included-row">
                      <div className="sa-pdp-included-left">
                        <img
                          src="/media/jp/2024/11/Table-Simple-Exclude.png"
                          alt=""
                          className="sa-pdp-included-badge-icon"
                        />
                        <span>Included</span>
                      </div>
                      <div className="sa-pdp-included-box">
                        <div className="sa-pdp-included-grid">
                          {includedCards.map((item, i) => (
                            <div key={i} className="sa-pdp-inc-card">
                              <img src={item.icon} alt="" className="sa-pdp-inc-img" />
                              <div className="sa-pdp-inc-text">{item.text}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACCORDION 3: Product Specifications */}
            {product.hasSpecsAccordion && (
              <>
                <button
                  type="button"
                  className={`sa-pdp-acc-row ${openAcc.specs ? 'is-active' : ''}`}
                  aria-expanded={openAcc.specs}
                  onClick={() => toggleAccordion('specs')}
                >
                  <span>Product Specifications</span>
                  <ChevronDownThin rotated={openAcc.specs} />
                </button>
                {openAcc.specs && (
                  <div className="sa-pdp-acc-panel">
                    <div className="sa-pdp-specs-card">
                      <img
                        src="/media/jp/2024/10/Rectangle-273.png"
                        alt=""
                        className="sa-pdp-specs-backdrop"
                      />
                      <div className="sa-pdp-specs-left">
                        {product.specDiagramImage && (
                          <img
                            src={product.specDiagramImage}
                            alt={`${product.shortName} dimensions`}
                            className="sa-pdp-specs-diagram"
                          />
                        )}
                      </div>
                      <div className="sa-pdp-specs-right">
                        <h3 className="sa-pdp-specs-title">Product Specifications</h3>

                        {specDimensions.length > 0 && (
                          <div className="sa-pdp-spec-group">
                            <div className="sa-pdp-spec-group-head">
                              <img src="/media/jp/2024/10/g2109.png" alt="" />
                              <span>Scanner dimensions</span>
                            </div>
                            <div className="sa-pdp-spec-pills">
                              {specDimensions.map((dim, i) => (
                                <div key={i} className="sa-pdp-spec-pill">
                                  <span className="sa-pdp-spec-pill-text">{dim}</span>
                                  <img
                                    src="/media/jp/2024/10/Rectangle-278.png"
                                    alt=""
                                    className="sa-pdp-spec-pill-bg"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {product.specWeight && (
                          <div className="sa-pdp-spec-group">
                            <div className="sa-pdp-spec-group-head">
                              <img src="/media/jp/2024/10/Vector-5.png" alt="" />
                              <span>Weight</span>
                            </div>
                            <div className="sa-pdp-spec-pills">
                              <div className="sa-pdp-spec-pill">
                                <span className="sa-pdp-spec-pill-text">{product.specWeight}</span>
                                <img
                                  src="/media/jp/2024/10/Rectangle-278.png"
                                  alt=""
                                  className="sa-pdp-spec-pill-bg"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {specBarcodeCompat.length > 0 && (
                          <div className="sa-pdp-spec-group">
                            <div className="sa-pdp-spec-group-head">
                              <img src="/media/jp/2024/10/Layer-16.png" alt="" />
                              <span>Barcode Compatibility</span>
                            </div>
                            <div className="sa-pdp-spec-pills">
                              {specBarcodeCompat.map((bc, i) => (
                                <div key={i} className="sa-pdp-spec-pill">
                                  <span className="sa-pdp-spec-pill-text">{bc}</span>
                                  <img
                                    src="/media/jp/2024/10/Rectangle-278.png"
                                    alt=""
                                    className="sa-pdp-spec-pill-bg"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACCORDION 4: Download Manuals */}
            {product.hasManualsAccordion && product.manuals.length > 0 && (
              <>
                <button
                  id="pdp-acc-manuals"
                  type="button"
                  className={`sa-pdp-acc-row ${openAcc.manuals ? 'is-active' : ''}`}
                  aria-expanded={openAcc.manuals}
                  onClick={() => toggleAccordion('manuals')}
                >
                  <span>Download Manuals</span>
                  <ChevronDownThin rotated={openAcc.manuals} />
                </button>
                {openAcc.manuals && (
                  <div className="sa-pdp-acc-panel">
                    <div className="sa-pdp-manuals-flex">
                      {product.manuals.map((m, i) => (
                        <a
                          key={i}
                          href={m.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="sa-pdp-manual-card"
                        >
                          <span>{m.label}</span>
                          <img src="/media/us/2024/03/Shape-7-1.svg" alt="" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ACCORDION 5: Reviews */}
            {product.hasReviewsAccordion && (
              <>
                <button
                  id="pdp-acc-reviews"
                  type="button"
                  className={`sa-pdp-acc-row ${openAcc.reviews ? 'is-active' : ''}`}
                  aria-expanded={openAcc.reviews}
                  onClick={() => toggleAccordion('reviews')}
                >
                  <span>Reviews</span>
                  <ChevronDownThin rotated={openAcc.reviews} />
                </button>
                {openAcc.reviews && (
                  <div className="sa-pdp-acc-panel">
                    <div className="sa-pdp-reviews-wrap">
                      <div className="sa-pdp-reviews-banner">
                        <div className="sa-pdp-reviews-banner-left">
                          <span className="sa-pdp-reviews-banner-score">
                            {product.rating.toFixed(1)}/5
                          </span>
                          <span className="sa-pdp-review-stars">
                            {starIcons.map((src, i) => (
                              <img key={i} src={src} alt="" />
                            ))}
                          </span>
                        </div>
                        <div className="sa-pdp-reviews-banner-count">
                          Based on {product.reviewCountLabel || '+95 Reviews'}
                        </div>
                      </div>

                      {product.reviews.length > 0 && (
                        <>
                          <div className="sa-pdp-wpsr-grid">
                            {product.reviews.slice(0, visibleReviews).map((r, i) => (
                              <article key={i} className="sa-pdp-wpsr-card">
                                <div className="sa-pdp-wpsr-author">{r.author}</div>
                                <div
                                  className="sa-pdp-wpsr-stars"
                                  aria-label={`${r.rating || 5} out of 5 stars`}
                                >
                                  {[0, 1, 2, 3, 4].map((s) => (
                                    <span
                                      key={s}
                                      className={`sa-pdp-wpsr-star ${
                                        s < Math.round(r.rating || 5) ? 'is-filled' : ''
                                      }`}
                                    >
                                      ★
                                    </span>
                                  ))}
                                </div>
                                {r.date && <div className="sa-pdp-wpsr-date">{r.date}</div>}
                                {r.title && <h3 className="sa-pdp-wpsr-title">{r.title}</h3>}
                                <p className="sa-pdp-wpsr-body">{r.body}</p>
                              </article>
                            ))}
                          </div>

                          {visibleReviews < product.reviews.length && (
                            <div className="sa-pdp-wpsr-more-wrap">
                              <button
                                type="button"
                                className="sa-pdp-wpsr-loadmore"
                                onClick={() => setVisibleReviews((v) => v + 4)}
                              >
                                Load More
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4 (#section-320-3746): SCANAVENGER BEST SELLERS
         ============================================================ */}
      <section className="sa-pdp-s4">
        <div className="sa-pdp-s4-inner">
          <div className="sa-pdp-s4-eyebrow">TOP SCANNERS</div>
          <h2 className="sa-pdp-s4-h2">ScanAvenger Best Sellers</h2>
          <div className="sa-pdp-s4-tags">
            <div className="sa-shop-tag">
              <img
                src="/media/us/2024/03/badge-guarantee.svg"
                alt=""
                className="sa-shop-tag-icon"
              />
              <span className="sa-shop-tag-text">90-Day Money-Back Guarantee</span>
            </div>
            <div className="sa-shop-tag">
              <img src="/media/us/2024/03/Shape-2.svg" alt="" className="sa-shop-tag-icon" />
              <span className="sa-shop-tag-text">Free Standard Shipping</span>
            </div>
            <div className="sa-shop-tag">
              <img src="/media/us/2024/03/Shape-3.svg" alt="" className="sa-shop-tag-icon" />
              <span className="sa-shop-tag-text">Certified CE, FCC, RoHS</span>
            </div>
          </div>

          <div className="sa-pdp-s4-carousel-wrap">
            <button
              type="button"
              className="sa-pdp-s4-arrow sa-pdp-s4-prev"
              aria-label="Previous best sellers"
              onClick={() => bestSwiperRef.current?.slidePrev()}
            >
              <PrevArrowIcon />
            </button>

            <div className="sa-pdp-s4-swiper-host">
              <Swiper
                modules={[Navigation, Pagination]}
                onSwiper={(s) => {
                  bestSwiperRef.current = s;
                }}
                pagination={{ clickable: true }}
                loop={bestSellers.length > 4}
                spaceBetween={16}
                slidesPerView={1}
                breakpoints={{
                  768: { slidesPerView: 3 },
                  1281: { slidesPerView: 4 },
                }}
              >
                {bestSellers.map((prod) => (
                  <SwiperSlide key={prod.id} style={{ height: 'auto' }}>
                    <ProductCard product={prod} variant="shop" />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>

            <button
              type="button"
              className="sa-pdp-s4-arrow sa-pdp-s4-next"
              aria-label="Next best sellers"
              onClick={() => bestSwiperRef.current?.slideNext()}
            >
              <NextArrowIcon />
            </button>
          </div>
        </div>
      </section>

      {/* CMRT COMPLIANCE MODAL (#modal-1421-3746) */}
      {cmrtModalOpen && (
        <div
          className="sa-pdp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cmrt-modal-title"
          onClick={() => setCmrtModalOpen(false)}
        >
          <div className="sa-pdp-cmrt-modal" onClick={(e) => e.stopPropagation()}>
            <h2 id="cmrt-modal-title" className="sa-pdp-cmrt-title">
              Ethically sourced components – CMRT-compliant supply chain
            </h2>
            <p className="sa-pdp-cmrt-body">
              ScanAvenger products are built using responsibly sourced materials. CMRT available
              upon request.
            </p>
            <button
              type="button"
              className="sa-pdp-cmrt-close"
              onClick={() => setCmrtModalOpen(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* FULLSCREEN IMAGE LIGHTBOX */}
      {lightboxOpen && (
        <div className="sa-lightbox" onClick={() => setLightboxOpen(false)}>
          <button
            type="button"
            className="sa-modal-close"
            style={{ top: 24, right: 24 }}
            aria-label="Close zoom"
            onClick={() => setLightboxOpen(false)}
          >
            <X size={20} />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                className="sa-pdp-lb-nav sa-pdp-lb-prev"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLightboxStep(-1);
                }}
              >
                <PrevArrowIcon />
              </button>
              <button
                type="button"
                className="sa-pdp-lb-nav sa-pdp-lb-next"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLightboxStep(1);
                }}
              >
                <NextArrowIcon />
              </button>
            </>
          )}
          <img src={currentImg} alt={product.name} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
};
