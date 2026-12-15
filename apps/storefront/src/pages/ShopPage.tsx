import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import productsData from '../data/products.json';
import { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface ShopPageProps {
  openBoxOnly?: boolean;
  categorySlug?: string;
  is404?: boolean;
}

const PRICE_BUCKETS = [
  { id: '25-40', min: 25, max: 40 },
  { id: '40-75', min: 40, max: 75 },
  { id: 'over-75', min: 75 },
  { id: 'under-10', max: 10 },
];

const SCANNER_TYPES = [
  { id: 'accessories', label: 'Accessories' },
  { id: 'with-stand', label: 'With Stand' },
  { id: 'without-stand', label: 'Without Stand' },
  { id: 'mini', label: 'Mini' },
];

const BARCODE_TYPES = [
  { id: '1d-2d', label: '1D & 2D' },
  { id: '1d', label: '1D' },
];

const SHOP_TRUST_TAGS = [
  { icon: '/media/us/2024/03/badge-guarantee.svg', label: '90-Day Money-Back Guarantee' },
  { icon: '/media/us/2024/03/Shape-2.svg', label: 'Free Standard Shipping' },
  { icon: '/media/us/2024/03/Shape-3.svg', label: 'Certified CE, FCC, RoHS' },
];

const SORT_OPTIONS = [
  { value: '', label: 'Sort...' },
  { value: '_price_desc', label: 'Price High to Low' },
  { value: 'title_asc', label: 'A - Z' },
  { value: 'title_desc', label: 'Z - A' },
  { value: '_price_asc', label: 'Price Low to High' },
];

const ExternalLinkSvg: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 31 32" fill="currentColor" aria-hidden="true">
    <path d="M23.59 2.12c1.425 0 2.405 0 3.136 0.071 0.249 0.018 0.445 0.053 0.624 0.107l-15.002 14.984c-0.41 0.41-0.41 1.087 0 1.497s1.087 0.41 1.497 0l15.002-14.984c0.036 0.178 0.071 0.374 0.107 0.624 0.089 0.748 0.071 1.728 0.071 3.136v3.51c-0.018 0.588 0.445 1.051 1.033 1.069 0.588 0 1.051-0.463 1.069-1.051v-3.563c0.018-1.336 0.036-2.441-0.071-3.314-0.107-0.909-0.321-1.728-0.855-2.423-0.125-0.143-0.249-0.285-0.374-0.428-0.143-0.143-0.285-0.267-0.445-0.392-0.695-0.535-1.497-0.766-2.423-0.855-0.873-0.107-1.978-0.107-3.314-0.107h-3.563c-0.588 0.018-1.051 0.499-1.051 1.087s0.481 1.051 1.069 1.051h3.51z" />
    <path d="M16.588 4.508c-0.855 0-1.8 0-2.833 0h-0.071c-2.584 0-4.615 0-6.236 0.178-1.639 0.178-2.976 0.552-4.116 1.372-0.695 0.499-1.301 1.105-1.8 1.8-0.82 1.14-1.194 2.477-1.372 4.116-0.16 1.586-0.16 3.617-0.16 6.2v0.125c0 2.584 0 4.615 0.178 6.236 0.178 1.639 0.552 2.976 1.372 4.116 0.499 0.695 1.105 1.301 1.8 1.8 1.14 0.82 2.477 1.194 4.116 1.372 1.604 0.178 3.635 0.178 6.236 0.178h0.125c2.584 0 4.615 0 6.236-0.178 1.639-0.178 2.976-0.552 4.116-1.372 0.695-0.499 1.301-1.105 1.8-1.8 0.82-1.14 1.194-2.477 1.372-4.116 0.178-1.604 0.178-3.635 0.178-6.236v-0.071c0-1.033 0-1.978 0-2.833 0-0.588-0.481-1.051-1.069-1.051s-1.051 0.481-1.051 1.069c0 0.837 0 1.764 0 2.815 0 2.673 0 4.579-0.16 6.076-0.16 1.461-0.463 2.388-0.98 3.1-0.374 0.517-0.82 0.962-1.319 1.319-0.713 0.517-1.639 0.82-3.1 0.98-1.479 0.16-3.403 0.16-6.076 0.16s-4.579 0-6.076-0.16c-1.461-0.16-2.388-0.463-3.1-0.98-0.517-0.374-0.962-0.82-1.319-1.319-0.517-0.713-0.82-1.639-0.98-3.1-0.16-1.479-0.16-3.403-0.16-6.076s0-4.579 0.16-6.076c0.16-1.461 0.463-2.388 0.98-3.1 0.374-0.517 0.82-0.962 1.319-1.319 0.713-0.517 1.639-0.82 3.1-0.98 1.479-0.16 3.403-0.16 6.076-0.16 1.033 0 1.96 0 2.815 0 0.588 0 1.069-0.463 1.069-1.051s-0.463-1.069-1.051-1.069z" />
  </svg>
);

const LinearChevronDownSvg: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M0 6c0-0.128 0.049-0.256 0.146-0.354 0.195-0.195 0.512-0.195 0.707 0l8.646 8.646 8.646-8.646c0.195-0.195 0.512-0.195 0.707 0s0.195 0.512 0 0.707l-9 9c-0.195 0.195-0.512 0.195-0.707 0l-9-9c-0.098-0.098-0.146-0.226-0.146-0.354z" />
  </svg>
);

const CloseSvg: React.FC = () => (
  <svg width="20" height="20" viewBox="0 0 22 28" fill="currentColor" aria-hidden="true">
    <path d="M20.281 20.656c0 0.391-0.156 0.781-0.438 1.062l-2.125 2.125c-0.281 0.281-0.672 0.438-1.062 0.438s-0.781-0.156-1.062-0.438l-4.594-4.594-4.594 4.594c-0.281 0.281-0.672 0.438-1.062 0.438s-0.781-0.156-1.062-0.438l-2.125-2.125c-0.281-0.281-0.438-0.672-0.438-1.062s0.156-0.781 0.438-1.062l4.594-4.594-4.594-4.594c-0.281-0.281-0.438-0.672-0.438-1.062s0.156-0.781 0.438-1.062l2.125-2.125c0.281-0.281 0.672-0.438 1.062-0.438s0.781 0.156 1.062 0.438l4.594 4.594 4.594-4.594c0.281-0.281 0.672-0.438 1.062-0.438s0.781 0.156 1.062 0.438l2.125 2.125c0.281 0.281 0.438 0.672 0.438 1.062s-0.156 0.781-0.438 1.062l-4.594 4.594 4.594 4.594c0.281 0.281 0.438 0.672 0.438 1.062z" />
  </svg>
);

const CheckmarkSvg: React.FC = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2 6.2L4.7 8.9L10 3.2" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const normalizeSort = (raw: string | null): string => {
  if (!raw) return '';
  if (raw === 'price-desc' || raw === '_price_desc') return '_price_desc';
  if (raw === 'price-asc' || raw === '_price_asc') return '_price_asc';
  if (raw === 'az' || raw === 'title_asc') return 'title_asc';
  if (raw === 'za' || raw === 'title_desc') return 'title_desc';
  return '';
};

export const ShopPage: React.FC<ShopPageProps> = ({ openBoxOnly = false, categorySlug, is404 = false }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { currency } = useStore();

  const allProducts = productsData as Product[];

  useEffect(() => {
    document.title = is404
      ? 'Page not found - ScanAvenger'
      : openBoxOnly
      ? 'Open Box - Like New Scanners - ScanAvenger'
      : 'Wireless Bluetooth Barcode Scanners | ScanAvenger';
  }, [openBoxOnly, is404]);

  const standardProducts = useMemo(
    () => allProducts.filter((p) => !p.isOpenBox),
    [allProducts]
  );

  const baseProducts = useMemo(() => {
    if (openBoxOnly) return allProducts.filter((p) => p.isOpenBox);
    if (categorySlug) {
      const catMatches = allProducts.filter((p) => p.categories.includes(categorySlug));
      return catMatches.length > 0 ? catMatches : standardProducts;
    }
    return standardProducts;
  }, [allProducts, standardProducts, openBoxOnly, categorySlug]);

  const selectedPrices = searchParams.get('_price_tag')?.split(',').filter(Boolean) || [];
  const selectedScannerTypes = searchParams.get('_scanner_type')?.split(',').filter(Boolean) || [];
  const selectedBarcodeTypes = searchParams.get('_barcode_type')?.split(',').filter(Boolean) || [];
  const sortBy = normalizeSort(searchParams.get('_sort'));

  const toggleParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    const current = next.get(key)?.split(',').filter(Boolean) || [];
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    if (updated.length > 0) next.set(key, updated.join(','));
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  const setSort = (val: string) => {
    const next = new URLSearchParams(searchParams);
    if (!val) next.delete('_sort');
    else next.set('_sort', val);
    setSearchParams(next, { replace: true });
  };

  const clearAll = () => setSearchParams({}, { replace: true });

  const filtered = useMemo(() => {
    let list = [...baseProducts];
    if (selectedPrices.length > 0) {
      list = list.filter((p) => selectedPrices.includes(p.priceBucket));
    }
    if (selectedScannerTypes.length > 0) {
      list = list.filter((p) => p.scannerTypes.some((t) => selectedScannerTypes.includes(t)));
    }
    if (selectedBarcodeTypes.length > 0) {
      list = list.filter((p) => p.barcodeTypes.some((t) => selectedBarcodeTypes.includes(t)));
    }
    if (sortBy === '_price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === '_price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'title_asc') list.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === 'title_desc') list.sort((a, b) => b.name.localeCompare(a.name));
    return list;
  }, [baseProducts, selectedPrices, selectedScannerTypes, selectedBarcodeTypes, sortBy]);

  // Live WPGridBuilder facets on /open-box-scanners/ mirror the main catalog counts
  // so all 4 facet groups and 10 options remain visible (matching live 247.54 x 705.55px sidebar).
  const facetSource = openBoxOnly ? standardProducts : baseProducts;

  const priceFacetItems = useMemo(() => {
    const pool = facetSource.filter((p) => {
      const okScanner =
        selectedScannerTypes.length === 0 ||
        p.scannerTypes.some((t) => selectedScannerTypes.includes(t));
      const okBarcode =
        selectedBarcodeTypes.length === 0 ||
        p.barcodeTypes.some((t) => selectedBarcodeTypes.includes(t));
      return okScanner && okBarcode;
    });
    const fmtNum = (n: number) =>
      Math.round(n * currency.rate).toLocaleString(currency.locale);
    return PRICE_BUCKETS.map((b) => {
      const label =
        b.min !== undefined && b.max !== undefined
          ? `Between ${fmtNum(b.min)} - ${fmtNum(b.max)}`
          : b.min !== undefined
          ? `Over ${fmtNum(b.min)}`
          : `Under ${fmtNum(b.max ?? 10)}`;
      return {
        id: b.id,
        label,
        count: pool.filter((p) => p.priceBucket === b.id).length,
        checked: selectedPrices.includes(b.id),
      };
    }).filter((item) => openBoxOnly || item.count > 0 || item.checked);
  }, [facetSource, selectedScannerTypes, selectedBarcodeTypes, selectedPrices, openBoxOnly, currency]);

  const scannerFacetItems = useMemo(() => {
    const pool = facetSource.filter((p) => {
      const okPrice = selectedPrices.length === 0 || selectedPrices.includes(p.priceBucket);
      const okBarcode =
        selectedBarcodeTypes.length === 0 ||
        p.barcodeTypes.some((t) => selectedBarcodeTypes.includes(t));
      return okPrice && okBarcode;
    });
    return SCANNER_TYPES.map((st) => ({
      ...st,
      count: pool.filter((p) => p.scannerTypes.includes(st.id)).length,
      checked: selectedScannerTypes.includes(st.id),
    })).filter((item) => openBoxOnly || item.count > 0 || item.checked);
  }, [facetSource, selectedPrices, selectedBarcodeTypes, selectedScannerTypes, openBoxOnly]);

  const barcodeFacetItems = useMemo(() => {
    const pool = facetSource.filter((p) => {
      const okPrice = selectedPrices.length === 0 || selectedPrices.includes(p.priceBucket);
      const okScanner =
        selectedScannerTypes.length === 0 ||
        p.scannerTypes.some((t) => selectedScannerTypes.includes(t));
      return okPrice && okScanner;
    });
    return BARCODE_TYPES.map((bt) => ({
      ...bt,
      count: pool.filter((p) => p.barcodeTypes.includes(bt.id)).length,
      checked: selectedBarcodeTypes.includes(bt.id),
    })).filter((item) => openBoxOnly || item.count > 0 || item.checked);
  }, [facetSource, selectedPrices, selectedScannerTypes, selectedBarcodeTypes, openBoxOnly]);

  const breadcrumbCurrent = is404
    ? 'Error 404: Page not found'
    : openBoxOnly
    ? 'Open Box – Like New Scanners'
    : categorySlug
    ? categorySlug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
    : 'Barcode Scanners';

  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label || 'Sort...';

  const renderFilterGroups = () => (
    <>
      <div className="sa-shop-filter-group">
        <div className="sa-shop-filter-heading">Sort</div>
        <div className="sa-wpgb-select-wrap">
          <div className="sa-wpgb-select-visual" aria-hidden="true">
            <span className="sa-wpgb-select-value">{currentSortLabel}</span>
            <span className="sa-wpgb-select-controls">
              <span className="sa-wpgb-select-sep" />
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path
                  d="M6.7 9.42 12 14.54l5.3-5.12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </div>
          <select
            className="sa-wpgb-select"
            value={sortBy}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort content"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {priceFacetItems.length > 0 && (
        <div className="sa-shop-filter-group">
          <div className="sa-shop-filter-heading">Price ({currency.code})</div>
          <ul className="sa-wpgb-list">
            {priceFacetItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.checked}
                  className={`sa-wpgb-checkbox ${item.checked ? 'is-checked' : ''}`}
                  onClick={() => toggleParam('_price_tag', item.id)}
                >
                  <span className="sa-wpgb-box">{item.checked && <CheckmarkSvg />}</span>
                  <span className="sa-wpgb-label">
                    {item.label} <span>({item.count})</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {scannerFacetItems.length > 0 && (
        <div className="sa-shop-filter-group">
          <div className="sa-shop-filter-heading">Scanner Type</div>
          <ul className="sa-wpgb-list">
            {scannerFacetItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.checked}
                  className={`sa-wpgb-checkbox ${item.checked ? 'is-checked' : ''}`}
                  onClick={() => toggleParam('_scanner_type', item.id)}
                >
                  <span className="sa-wpgb-box">{item.checked && <CheckmarkSvg />}</span>
                  <span className="sa-wpgb-label">
                    {item.label} <span>({item.count})</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {barcodeFacetItems.length > 0 && (
        <div className="sa-shop-filter-group">
          <div className="sa-shop-filter-heading">Barcode Type</div>
          <ul className="sa-wpgb-list">
            {barcodeFacetItems.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={item.checked}
                  className={`sa-wpgb-checkbox ${item.checked ? 'is-checked' : ''}`}
                  onClick={() => toggleParam('_barcode_type', item.id)}
                >
                  <span className="sa-wpgb-box">{item.checked && <CheckmarkSvg />}</span>
                  <span className="sa-wpgb-label">
                    {item.label} <span>({item.count})</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Section 1: Desktop Top Hero Banner (#section-2-2934 — hidden <=991px) */}
      <section className="sa-shop-banner">
        <div className="sa-shop-inner sa-shop-banner-inner">
          <div className="sa-shop-banner-grid">
            <div className="sa-shop-banner-left">
              <h2 className="sa-shop-banner-h2">
                Easy and fast to scan everything in your inventory
              </h2>
              <div className="sa-shop-banner-sub">
                Our industry-leading wireless barcode scanners scan quickly, reliably, and connect
                seamlessly to your system.
              </div>
            </div>

            <div className="sa-shop-banner-right">
              <img
                src="/media/us/2023/10/Group-2-1.png"
                alt="ScanAvenger SA9000 Series Pro"
                className="sa-shop-banner-img"
              />
              <div className="sa-shop-banner-quote-col">
                <Link
                  to="/product/sa9000-series-pro-1d2d/"
                  className="sa-shop-banner-prod-link"
                >
                  <span>SA9000 Series Pro</span>
                  <ExternalLinkSvg />
                </Link>
                <div className="sa-shop-banner-quote">
                  ”Excellent scanner and support team! Still going strong after 2 years of almost
                  non-stop daily use.”
                </div>
                <div className="sa-shop-banner-author-row">
                  <span>Ryan D., Amazon buyer</span>
                  <img src="/media/us/2024/03/Stars.png" alt="5 stars" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Main Catalog Section (#section-19-2934) */}
      <section className="sa-shop-main">
        <div className="sa-shop-inner sa-shop-main-inner">
          <nav className="sa-shop-breadcrumb" aria-label="Breadcrumb">
            <span>
              <Link to="/">Home</Link>
            </span>
            {' / '}
            <span className="breadcrumb_last" aria-current="page">
              {breadcrumbCurrent}
            </span>
          </nav>

          <h1 className="sa-shop-main-h1">Portable Barcode Scanners</h1>

          <div className="sa-shop-main-intro">
            Here at ScanAvenger, we have assembled the best hassle-free barcode scanner on the
            market. We work hard so you can work smart and fast!
          </div>

          <div className="sa-shop-tags-row">
            {SHOP_TRUST_TAGS.map((tag) => (
              <div key={tag.label} className="sa-shop-tag">
                <img src={tag.icon} alt="" className="sa-shop-tag-icon" />
                <div className="sa-shop-tag-text">{tag.label}</div>
              </div>
            ))}
          </div>

          <div className="sa-shop-wrapper">
            {/* Mobile Filter Trigger & Off-Canvas Drawer (<=991px) */}
            <div className="sa-shop-mobile-filters-wrap">
              <button
                type="button"
                className="sa-shop-filter-trigger"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen(true)}
              >
                <span>Filters</span>
                <LinearChevronDownSvg />
              </button>

              {mobileFiltersOpen && (
                <div
                  className="sa-shop-offcanvas-backdrop"
                  onClick={() => setMobileFiltersOpen(false)}
                >
                  <div
                    className="sa-shop-offcanvas-panel"
                    role="dialog"
                    aria-label="Product filters"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className="sa-shop-offcanvas-close"
                      aria-label="Close filters"
                      onClick={() => setMobileFiltersOpen(false)}
                    >
                      <CloseSvg />
                    </button>
                    <div className="sa-shop-offcanvas-filters">{renderFilterGroups()}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Left Sidebar (>991px) */}
            <aside className="sa-shop-sidebar" aria-label="Product filters">
              {renderFilterGroups()}
            </aside>

            {/* Product Grid Column */}
            <div className="sa-shop-products-holder">
              {filtered.length === 0 ? (
                <div className="sa-shop-empty-state">
                  <h3>No scanners match your selected filters.</h3>
                  <button type="button" className="sa-btn sa-btn-primary" onClick={clearAll}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="sa-shop-product-grid">
                  {filtered.map((prod) => (
                    <ProductCard key={prod.id} product={prod} variant="shop" />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="sa-shop-footnote">
            * The warranty can be extended by emailing us with your order number at{' '}
            <a href="mailto:helpdesk@scanavenger.com">helpdesk@scanavenger.com</a>
          </div>
        </div>
      </section>
    </>
  );
};
