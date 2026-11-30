import React, { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import 'swiper/css/pagination';
import productsData from '../data/products.json';
import { Product } from '../types';
import { ProductCard } from './ProductCard';

const BEST_SELLER_SLUGS = [
  'sa9000-series-pro-1d2d',
  'sa9200-series-pro-1d2d',
  'sa3600-series-1d',
  'sa8800-series-pro-1d2d',
  'sa1100-series-pro-slim-1d2d',
];

export const TrustBadgesRow: React.FC = () => (
  <div className="sa-home-trust-tags">
    <div className="sa-home-trust-tag">
      <img src="/media/us/2024/03/badge-guarantee.svg" alt="" />
      <span>90-Day Money-Back Guarantee</span>
    </div>
    <div className="sa-home-trust-tag">
      <img src="/media/us/2024/03/Shape-2.svg" alt="" />
      <span>Free Standard Shipping</span>
    </div>
    <div className="sa-home-trust-tag">
      <img src="/media/us/2024/03/Shape-3.svg" alt="" />
      <span>Certified CE, FCC, RoHS</span>
    </div>
  </div>
);

export const BestSellersCarousel: React.FC<{ eyebrow?: string; title?: string }> = ({
  eyebrow = 'TOP SCANNERS',
  title = 'ScanAvenger Best Sellers',
}) => {
  const swiperRef = useRef<SwiperInstance | null>(null);
  const allProducts = productsData as Product[];
  const bestSellers = BEST_SELLER_SLUGS.map((s) => allProducts.find((p) => p.slug === s)).filter(
    Boolean
  ) as Product[];

  return (
    <section id="section-6603-610" className="sa-bestsellers-section">
      <div className="sa-container">
        <div className="sa-section-eyebrow-muted sa-bestsellers-eyebrow">{eyebrow}</div>
        <h2 className="sa-section-h2 sa-bestsellers-h2">{title}</h2>

        <TrustBadgesRow />

        <div className="sa-bestsellers-slider-row">
          <button
            type="button"
            className="sa-slider-circle-btn sa-bestsellers-arrow"
            aria-label="Previous best sellers"
            onClick={() => swiperRef.current?.slidePrev()}
          >
            <ChevronLeft size={20} />
          </button>

          <div className="sa-swiper-wrap sa-bestsellers-swiper-wrap">
            <Swiper
              modules={[Navigation, Pagination]}
              onSwiper={(s) => {
                swiperRef.current = s;
              }}
              pagination={{ clickable: true }}
              spaceBetween={16}
              slidesPerView={1}
              breakpoints={{
                680: { slidesPerView: 2 },
                1080: { slidesPerView: 3 },
              }}
            >
              {bestSellers.map((prod) => (
                <SwiperSlide key={prod.id} style={{ height: 'auto' }}>
                  <ProductCard product={prod} variant="home" />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <button
            type="button"
            className="sa-slider-circle-btn sa-bestsellers-arrow"
            aria-label="Next best sellers"
            onClick={() => swiperRef.current?.slideNext()}
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
};
