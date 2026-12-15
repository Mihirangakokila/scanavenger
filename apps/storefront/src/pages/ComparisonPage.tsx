import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import comparisonData from '../data/comparison.json';
import { useStore } from '../context/StoreContext';

interface ComparisonItem {
  id: number;
  name: string;
  label: string;
  slug: string;
  image: string;
  price: number;
  regularPrice: number;
  specs: Record<string, string>;
}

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

export const ComparisonPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [videoIdx, setVideoIdx] = useState(0);
  const { formatPrice } = useStore();

  useEffect(() => {
    document.title = 'Side-by-Side Comparison - ScanAvenger';
  }, []);

  const models = comparisonData.models as ComparisonItem[];
  const specRows = comparisonData.specRows;
  const videos = comparisonData.videos;

  const p1Raw = searchParams.get('product1') || '';
  const p2Raw = searchParams.get('product2') || '';

  const model1 = p1Raw ? models.find((m) => String(m.id) === p1Raw) || null : null;
  const model2 = p2Raw ? models.find((m) => String(m.id) === p2Raw) || null : null;
  const hasSelection = Boolean(model1 || model2);

  const updateModel = (slot: 'product1' | 'product2', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(slot, value);
    else next.delete(slot);
    setSearchParams(next, { replace: true });
  };

  const renderProductCard = (model: ComparisonItem | null) => {
    if (!model) {
      return (
        <div className="compare-hero compare-hero--empty">
          <p className="cmp-placeholder">Select a product above</p>
        </div>
      );
    }

    const hasSale = model.regularPrice > model.price;

    return (
      <div className="compare-hero">
        <h2 className="compare-product-title">
          <Link to={`/product/${model.slug}/`}>{model.name}</Link>
        </h2>
        <div className="compare-product-image">
          <Link to={`/product/${model.slug}/`}>
            <img src={model.image} alt={model.name} width={300} height={300} />
          </Link>
        </div>
        <p className="compare-product-price">
          {hasSale && (
            <>
              <del aria-hidden="true">
                <span className="woocommerce-Price-amount amount">
                  {formatPrice(model.regularPrice)}
                </span>
              </del>{' '}
            </>
          )}
          <ins aria-hidden="true">
            <span className="woocommerce-Price-amount amount">
              {formatPrice(model.price)}
            </span>
          </ins>
        </p>
        <Link className="compare-buy-button" to={`/product/${model.slug}/`}>
          Buy
        </Link>
      </div>
    );
  };

  return (
    <div className="sa-cmp-page">
      {/* Page Title (#div_block-5-6924 / #headline-7-6924) */}
      <div className="sa-cmp-title-wrap">
        <h1 className="sa-cmp-h1">Side-by-Side Comparison</h1>
      </div>

      {/* Section 1: 3-Slide YouTube Video Carousel (#section-2-6924) */}
      {videos.length > 0 && (
        <section className="sa-cmp-video-section">
          <div className="sa-cmp-inner">
            <div className="sa-cmp-slider-box">
              <button
                type="button"
                className="sa-cmp-slider-arrow prev"
                aria-label="Previous"
                onClick={() => setVideoIdx((i) => Math.max(0, i - 1))}
              >
                <SliderArrowSvg />
              </button>

              <div className="sa-cmp-slide-pad">
                <div className="sa-cmp-video-frame">
                  <iframe
                    key={videos[videoIdx]}
                    src={`https://www.youtube.com/embed/${videos[videoIdx]}`}
                    title={`ScanAvenger Comparison Video ${videoIdx + 1}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>

              <button
                type="button"
                className="sa-cmp-slider-arrow next"
                aria-label="Next"
                onClick={() => setVideoIdx((i) => Math.min(videos.length - 1, i + 1))}
              >
                <SliderArrowSvg />
              </button>

              <nav className="sa-cmp-slider-nav" aria-label="Video slides">
                <ol>
                  {videos.map((vid, idx) => (
                    <li key={vid}>
                      <button
                        type="button"
                        className={idx === videoIdx ? 'is-active' : ''}
                        aria-label={`Slide ${idx + 1}`}
                        aria-current={idx === videoIdx ? 'true' : undefined}
                        onClick={() => setVideoIdx(idx)}
                      />
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Side-by-Side Comparison Matrix (#section-27-6924) */}
      <section className="sa-cmp-table-section">
        <div className="sa-cmp-table-inner">
          <div className={`sa-cmp-code-block ${hasSelection ? 'has-selection' : ''}`}>
            <div className="compare-table-scroll">
              <div className={`compare-grid ${hasSelection ? 'has-selection' : ''}`}>
                {/* Row 0: Dropdown Selectors */}
                <div className="cmp-cell cmp-cell--label cmp-cell--header" />
                <div className="cmp-cell cmp-cell--p1 cmp-cell--header">
                  <select
                    name="product1"
                    value={model1 ? String(model1.id) : ''}
                    onChange={(e) => updateModel('product1', e.target.value)}
                    aria-label="Select first barcode scanner"
                  >
                    <option value="">— Select / Clear —</option>
                    {models.map((m) => (
                      <option key={m.id} value={String(m.id)}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="cmp-cell cmp-cell--p2 cmp-cell--header">
                  <select
                    name="product2"
                    value={model2 ? String(model2.id) : ''}
                    onChange={(e) => updateModel('product2', e.target.value)}
                    aria-label="Select second barcode scanner"
                  >
                    <option value="">— Select / Clear —</option>
                    {models.map((m) => (
                      <option key={m.id} value={String(m.id)}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Row 1: Product Cards */}
                <div className="cmp-cell cmp-cell--label cmp-cell--card" />
                <div className="cmp-cell cmp-cell--p1 cmp-cell--card">
                  {renderProductCard(model1)}
                </div>
                <div className="cmp-cell cmp-cell--p2 cmp-cell--card">
                  {renderProductCard(model2)}
                </div>

                {/* Rows 2..18: 17 Technical Specs */}
                {specRows.map((row) => {
                  const val1 = model1 ? model1.specs[row.label] : '';
                  const val2 = model2 ? model2.specs[row.label] : '';
                  return (
                    <React.Fragment key={row.label}>
                      <div className="cmp-cell cmp-cell--label cmp-cell--spec">
                        <span className="feature-title">{row.label}</span>
                        {row.icon && (
                          <img
                            className="feature-icon"
                            src={row.icon}
                            alt={`${row.label} icon`}
                          />
                        )}
                      </div>
                      <div className="cmp-cell cmp-cell--p1 cmp-cell--spec">
                        <p className={`spec-value ${val1 ? '' : 'cmp-empty'}`}>
                          {val1 || '—'}
                        </p>
                      </div>
                      <div className="cmp-cell cmp-cell--p2 cmp-cell--spec">
                        <p className={`spec-value ${val2 ? '' : 'cmp-empty'}`}>
                          {val2 || '—'}
                        </p>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
