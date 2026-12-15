import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import productsData from '../data/products.json';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';

const UPSELL_SLUGS = [
  'usb-c-adapter-compatible-with-usb-dongle',
  'sa9100-1d2d-wi-fi-bluetooth-barcode-scanner-2026',
];

const CheckmarkCircleIcon: React.FC = () => (
  <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M9.5 20c-2.538 0-4.923-0.988-6.718-2.782s-2.782-4.18-2.782-6.717c0-2.538 0.988-4.923 2.782-6.718s4.18-2.783 6.718-2.783c2.538 0 4.923 0.988 6.718 2.783s2.782 4.18 2.782 6.718-0.988 4.923-2.782 6.717c-1.794 1.794-4.18 2.782-6.718 2.782zM9.5 2c-4.687 0-8.5 3.813-8.5 8.5s3.813 8.5 8.5 8.5 8.5-3.813 8.5-8.5-3.813-8.5-8.5-8.5z" />
    <path d="M7.5 14.5c-0.128 0-0.256-0.049-0.354-0.146l-3-3c-0.195-0.195-0.195-0.512 0-0.707s0.512-0.195 0.707 0l2.646 2.646 6.646-6.646c0.195-0.195 0.512-0.195 0.707 0s0.195 0.512 0 0.707l-7 7c-0.098 0.098-0.226 0.146-0.354 0.146z" />
  </svg>
);

const DeliveryTruckIcon: React.FC = () => (
  <svg
    viewBox="0 0 40 32"
    fill="currentColor"
    style={{ transform: 'rotateY(180deg)' }}
    aria-hidden="true"
  >
    <path d="M38.373 26.234h-2.836c-0.869 0-1.57-0.701-1.57-1.57s0.701-1.57 1.57-1.57h1.266v-18.637c0-0.356-0.136-0.691-0.377-0.942-0.241-0.241-0.555-0.377-0.879-0.377h-16.984c-0.335 0-0.649 0.136-0.879 0.377-0.241 0.251-0.377 0.586-0.377 0.942v16.398c0 0.869-0.701 1.57-1.57 1.57s-1.57-0.701-1.57-1.57v-11.94h-6.927c-1.088 0-2.114 0.429-2.878 1.224-0.774 0.785-1.214 1.873-1.214 2.982v9.973h2.679c0.869 0 1.57 0.701 1.57 1.57s-0.701 1.57-1.57 1.57h-4.259c-0.869 0-1.57-0.701-1.57-1.57v-11.542c0-1.957 0.743-3.799 2.103-5.18 1.35-1.371 3.213-2.166 5.128-2.166h6.927v-1.319c0-1.182 0.45-2.302 1.277-3.139 0.837-0.848 1.946-1.319 3.118-1.319h16.984c1.162 0 2.302 0.481 3.118 1.319 0.827 0.837 1.277 1.957 1.277 3.139v20.207c0 0.869-0.701 1.57-1.57 1.57zM24.215 26.234h-7.074c-0.869 0-1.57-0.701-1.57-1.57s0.701-1.57 1.57-1.57h7.074c0.869 0 1.57 0.701 1.57 1.57s-0.701 1.57-1.57 1.57z" />
    <path d="M11.469 32c-3.987 0-7.231-3.296-7.231-7.346s3.244-7.346 7.231-7.346 7.231 3.296 7.231 7.346-3.244 7.346-7.231 7.346zM11.469 20.458c-2.26 0-4.092 1.884-4.092 4.207s1.831 4.207 4.092 4.207 4.092-1.884 4.092-4.207-1.831-4.207-4.092-4.207z" />
    <path d="M29.876 32c-3.987 0-7.231-3.296-7.231-7.346s3.244-7.346 7.231-7.346 7.231 3.296 7.231 7.346-3.244 7.346-7.231 7.346zM29.876 20.458c-2.26 0-4.092 1.884-4.092 4.207s1.831 4.207 4.092 4.207 4.092-1.884 4.092-4.207-1.831-4.207-4.092-4.207z" />
  </svg>
);

const CreditCardIcon: React.FC = () => (
  <svg viewBox="0 0 30 28" fill="currentColor" aria-hidden="true">
    <path d="M27.5 2c1.375 0 2.5 1.125 2.5 2.5v19c0 1.375-1.125 2.5-2.5 2.5h-25c-1.375 0-2.5-1.125-2.5-2.5v-19c0-1.375 1.125-2.5 2.5-2.5h25zM2.5 4c-0.266 0-0.5 0.234-0.5 0.5v3.5h26v-3.5c0-0.266-0.234-0.5-0.5-0.5h-25zM27.5 24c0.266 0 0.5-0.234 0.5-0.5v-9.5h-26v9.5c0 0.266 0.234 0.5 0.5 0.5h25zM4 22v-2h4v2h-4zM10 22v-2h6v2h-6z" />
  </svg>
);

const PrintIcon: React.FC = () => (
  <svg viewBox="0 0 26 28" fill="currentColor" aria-hidden="true">
    <path d="M6 24h14v-4h-14v4zM6 14h14v-6h-2.5c-0.828 0-1.5-0.672-1.5-1.5v-2.5h-10v10zM24 15c0-0.547-0.453-1-1-1s-1 0.453-1 1 0.453 1 1 1 1-0.453 1-1zM26 15v6.5c0 0.266-0.234 0.5-0.5 0.5h-3.5v2.5c0 0.828-0.672 1.5-1.5 1.5h-15c-0.828 0-1.5-0.672-1.5-1.5v-2.5h-3.5c-0.266 0-0.5-0.234-0.5-0.5v-6.5c0-1.641 1.359-3 3-3h1v-8.5c0-0.828 0.672-1.5 1.5-1.5h10.5c0.828 0 1.969 0.469 2.562 1.062l2.375 2.375c0.594 0.594 1.062 1.734 1.062 2.562v4h1c1.641 0 3 1.359 3 3z" />
  </svg>
);

const WcInfoBoxIcon: React.FC = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="sa-nc-info-svg">
    <rect x="1.5" y="2" width="13" height="12" rx="1.5" stroke="#0602c1" strokeWidth="1.5" />
    <rect x="1.5" y="2" width="13" height="3.5" fill="#0602c1" />
  </svg>
);

const PayPalWordmark: React.FC = () => (
  <svg
    viewBox="0 0 101 26"
    width="86"
    height="22"
    role="img"
    aria-label="PayPal"
    className="sa-nc-paypal-logo"
  >
    <text
      x="50"
      y="20"
      textAnchor="middle"
      fontFamily="Verdana, 'Helvetica Neue', Arial, sans-serif"
      fontWeight="800"
      fontStyle="italic"
      fontSize="21"
      letterSpacing="-0.6"
    >
      <tspan fill="#003087">Pay</tspan>
      <tspan fill="#009cde">Pal</tspan>
    </text>
  </svg>
);

export const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    cart,
    addToCart,
    updateQuantity,
    removeFromCart,
    bulkDiscountPercent,
    couponCode,
    couponDiscount,
    applyCoupon,
    removeCoupon,
    shippingMethod,
    setShippingMethod,
    shippingAddress,
    setShippingAddress,
    totalSavings,
    cartTotal,
    formatPrice,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [showCalc, setShowCalc] = useState(false);
  const [addrDraft, setAddrDraft] = useState(shippingAddress);
  const [upsellQtys, setUpsellQtys] = useState<Record<number, number>>({});

  useEffect(() => {
    document.title = 'New Cart - ScanAvenger';
  }, []);

  const upsellProducts = useMemo(() => {
    const all = productsData as Product[];
    return UPSELL_SLUGS.map((s) => all.find((p) => p.slug === s)).filter(Boolean) as Product[];
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
  };

  const handleUpdateAddr = (e: React.FormEvent) => {
    e.preventDefault();
    setShippingAddress(addrDraft);
    setShowCalc(false);
  };

  const getUpsellQty = (id: number) => upsellQtys[id] || 1;
  const setUpsellQty = (id: number, next: number) =>
    setUpsellQtys((prev) => ({ ...prev, [id]: Math.max(1, next) }));

  return (
    <section id="section-2-3088" className="sa-nc-section">
      <div className="sa-nc-inner">
        {/* 4-STEP CHECKOUT PROGRESS BAR (#div_block-3-3088) */}
        <div className="sa-nc-stepper-host">
          {/* Desktop 4-step bar (#div_block-18-3088) */}
          <div className="sa-nc-process-desktop" aria-label="Checkout progress">
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <CheckmarkCircleIcon />
              </span>
              <span className="sa-nc-step-label">Products Choosen</span>
            </div>
            <Link to="/new-cart/" className="sa-nc-step is-active" aria-current="step">
              <span className="sa-nc-step-icon">
                <DeliveryTruckIcon />
              </span>
              <span className="sa-nc-step-label">Shipping Method</span>
            </Link>
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <CreditCardIcon />
              </span>
              <span className="sa-nc-step-label">Payment Method</span>
            </div>
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <PrintIcon />
              </span>
              <span className="sa-nc-step-label">Purchase Complete</span>
            </div>
          </div>

          {/* Mobile 2-column horizontal step bar (#div_block-4-3088) */}
          <div className="sa-nc-process-mobile" aria-label="Checkout progress">
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <CheckmarkCircleIcon />
              </span>
              <span className="sa-nc-step-label">Products Choosen</span>
            </div>
            <Link to="/new-cart/" className="sa-nc-step is-active" aria-current="step">
              <span className="sa-nc-step-icon">
                <DeliveryTruckIcon />
              </span>
              <span className="sa-nc-step-label">Shipping Method</span>
            </Link>
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <CreditCardIcon />
              </span>
              <span className="sa-nc-step-label">Payment Method</span>
            </div>
            <div className="sa-nc-step is-disabled">
              <span className="sa-nc-step-icon">
                <PrintIcon />
              </span>
              <span className="sa-nc-step-label">Purchase Complete</span>
            </div>
          </div>
        </div>

        {/* MAIN CART BODY (#-ou_cart_page-31-3088) */}
        <div className="sa-nc-cart-page">
          {cart.length === 0 ? (
            <div className="sa-nc-empty-wrap">
              <div className="sa-nc-empty-notice" role="status">
                <WcInfoBoxIcon />
                <span>Your cart is currently empty.</span>
              </div>
              <p className="sa-nc-return-wrap">
                <Link to="/barcode-scanners/" className="sa-nc-return-btn">
                  Return to shop
                </Link>
              </p>
            </div>
          ) : (
            <div className="sa-nc-split">
              {/* LEFT COLUMN (#div_block-33-3088): ITEMS TABLE + UPSELLS */}
              <div className="sa-nc-left">
                <div className="sa-nc-col-header-top">
                  <h1 className="sa-nc-h1">Cart</h1>
                </div>

                {/* Desktop Table Column Headings (#div_block-37-3088) */}
                <div className="sa-nc-table-heads">
                  <div className="sa-nc-th-left">Product</div>
                  <div className="sa-nc-th-right">
                    <span>Price</span>
                    <span>Quantity</span>
                    <span className="sa-nc-th-sub">Subtotal</span>
                  </div>
                </div>

                {/* Cart Items List (#-ou_cart_items-44-3088) */}
                <div className="sa-nc-items">
                  {cart.map((item) => {
                    const baseLineUnit =
                      item.unitPrice + (item.extendedWarranty ? item.warrantyPrice : 0);
                    const discountedUnit =
                      bulkDiscountPercent > 0
                        ? Number(
                            (
                              item.unitPrice * (1 - bulkDiscountPercent / 100) +
                              (item.extendedWarranty ? item.warrantyPrice : 0)
                            ).toFixed(2)
                          )
                        : baseLineUnit;
                    const showBulkStrike = bulkDiscountPercent > 0 && discountedUnit < baseLineUnit;
                    return (
                      <div key={item.key} className="sa-nc-item-row">
                        {/* Desktop & Mobile Left Info (.product-info) */}
                        <div className="sa-nc-item-info">
                          <button
                            type="button"
                            className="sa-nc-remove-btn sa-nc-remove-desktop"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeFromCart(item.key)}
                            title="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>

                          <Link to={`/product/${item.slug}/`} className="sa-nc-thumb-link">
                            <img
                              src={item.image || '/media/us/2023/10/SA9000-Sale-photo.png'}
                              alt={item.name}
                              className="sa-nc-thumb"
                            />
                          </Link>

                          <div className="sa-nc-name-col">
                            <Link to={`/product/${item.slug}/`} className="sa-nc-item-name">
                              {item.name}
                            </Link>
                            {item.extendedWarranty && (
                              <div className="sa-nc-variation">
                                Warranty: 2 year Extended Warranty (+
                                {formatPrice(item.warrantyPrice)})
                              </div>
                            )}
                            {/* Mobile inline price shown inside details-wrapper */}
                            <div className="sa-nc-mobile-price">
                              {showBulkStrike && (
                                <del className="sa-nc-del">{formatPrice(baseLineUnit)}</del>
                              )}
                              <span className="sa-nc-unit-price">
                                {formatPrice(discountedUnit)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Desktop & Mobile Right Price / Qty / Subtotal (.product-price-info) */}
                        <div className="sa-nc-item-pricing">
                          <div className="sa-nc-col-price">
                            {showBulkStrike && (
                              <del className="sa-nc-del">{formatPrice(baseLineUnit)}</del>
                            )}
                            <span className="sa-nc-unit-price">{formatPrice(discountedUnit)}</span>
                          </div>

                          <div className="sa-nc-col-qty">
                            <div className="sa-nc-qty-box">
                              <button
                                type="button"
                                className="sa-nc-qty-btn"
                                aria-label="Decrease quantity"
                                onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              >
                                -
                              </button>
                              <input
                                type="number"
                                className="sa-nc-qty-input"
                                min={1}
                                value={item.quantity}
                                aria-label={`Quantity for ${item.name}`}
                                onChange={(e) => {
                                  const v = parseInt(e.target.value, 10);
                                  updateQuantity(item.key, Number.isFinite(v) && v >= 1 ? v : 1);
                                }}
                              />
                              <button
                                type="button"
                                className="sa-nc-qty-btn"
                                aria-label="Increase quantity"
                                onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              className="sa-nc-remove-btn sa-nc-remove-mobile"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeFromCart(item.key)}
                              title="Remove item"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>

                          <div className="sa-nc-col-subtotal">
                            {formatPrice(discountedUnit * item.quantity)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Frequently Bought Together Upsells (#div_block-45-3088) */}
                {upsellProducts.length > 0 && (
                  <div className="sa-nc-upsells">
                    <div className="sa-nc-upsells-head">
                      <h2>Frequently bought together</h2>
                    </div>
                    <div className="sa-nc-upsells-list">
                      {upsellProducts.map((up) => {
                        const hasCompareAt = (up.regularPrice || 0) > up.price;
                        return (
                          <div key={up.id} className="sa-nc-upsell-row">
                            <div className="sa-nc-upsell-left">
                              <Link to={`/product/${up.slug}/`} className="sa-nc-upsell-thumb">
                                <img src={up.images[0]} alt={up.name} />
                              </Link>
                              <Link to={`/product/${up.slug}/`} className="sa-nc-upsell-title">
                                {up.name}
                              </Link>
                            </div>
                            <div className="sa-nc-upsell-price">
                              {hasCompareAt && (
                                <del className="sa-nc-upsell-del">
                                  {formatPrice(up.regularPrice || 0)}
                                </del>
                              )}
                              <span className="sa-nc-upsell-cur">{formatPrice(up.price)}</span>
                            </div>
                            <div className="sa-nc-upsell-actions">
                              <div className="sa-nc-qty-box">
                                <button
                                  type="button"
                                  className="sa-nc-qty-btn"
                                  aria-label={`Decrease quantity for ${up.name}`}
                                  onClick={() => setUpsellQty(up.id, getUpsellQty(up.id) - 1)}
                                >
                                  -
                                </button>
                                <span className="sa-nc-upsell-qty-val">
                                  {getUpsellQty(up.id)}
                                </span>
                                <button
                                  type="button"
                                  className="sa-nc-qty-btn"
                                  aria-label={`Increase quantity for ${up.name}`}
                                  onClick={() => setUpsellQty(up.id, getUpsellQty(up.id) + 1)}
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                className="sa-nc-upsell-add"
                                onClick={() => addToCart(up, getUpsellQty(up.id), false)}
                              >
                                ADD
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN (#div_block-57-3088): SUMMARY CARD */}
              <aside className="sa-nc-summary">
                <div className="sa-nc-summary-head">
                  <h2 className="sa-nc-summary-h2">Order Summary</h2>
                </div>

                {/* 1. Coupon Form (#-ou_coupon_form-63-3088) — directly below Order Summary */}
                <form className="sa-nc-coupon-form" onSubmit={handleApplyCoupon}>
                  <div className="sa-nc-coupon-input-wrap">
                    <input
                      type="text"
                      className="sa-nc-coupon-input"
                      placeholder="Have a coupon code?"
                      aria-label="Coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="sa-nc-coupon-btn">
                    Apply Coupon
                  </button>
                  {couponFeedback && (
                    <div
                      className={`sa-nc-coupon-msg ${couponFeedback.ok ? 'is-ok' : 'is-err'}`}
                      role="status"
                    >
                      {couponFeedback.message}
                    </div>
                  )}
                </form>

                {/* 2. Cart Totals (#-ou_cart_totals-62-3088 .new-cart-summary) */}
                <div className="sa-nc-totals-col">
                  {/* Shipment */}
                  <div className="sa-nc-ship-block">
                    <div className="sa-nc-ship-heading">Shipment</div>
                    <div className="sa-nc-ship-methods">
                      <label className="sa-nc-ship-radio">
                        <input
                          type="radio"
                          name="nc-shipping"
                          checked={shippingMethod === 'free'}
                          onChange={() => setShippingMethod('free')}
                        />
                        <span>Free shipping</span>
                      </label>
                      <label className="sa-nc-ship-radio">
                        <input
                          type="radio"
                          name="nc-shipping"
                          checked={shippingMethod === 'express'}
                          onChange={() => setShippingMethod('express')}
                        />
                        <span>
                          Express Shipping: <strong>{formatPrice(10.99)}</strong>
                        </span>
                      </label>
                    </div>
                    <button
                      type="button"
                      className="sa-nc-calc-toggle"
                      onClick={() => setShowCalc((v) => !v)}
                    >
                      Change address
                    </button>

                    {showCalc && (
                      <form className="sa-nc-calc-form" onSubmit={handleUpdateAddr}>
                        <div className="sa-field">
                          <label htmlFor="cart-calc-country">Country / region</label>
                          <select
                            id="cart-calc-country"
                            value={addrDraft.country}
                            onChange={(e) =>
                              setAddrDraft({ ...addrDraft, country: e.target.value })
                            }
                          >
                            <option>United States (US)</option>
                            <option>Canada</option>
                            <option>United Kingdom (UK)</option>
                            <option>Australia</option>
                            <option>European Union</option>
                            <option>Japan</option>
                          </select>
                        </div>
                        <div className="sa-field">
                          <label htmlFor="cart-calc-state">State / County</label>
                          <input
                            id="cart-calc-state"
                            type="text"
                            value={addrDraft.state}
                            onChange={(e) => setAddrDraft({ ...addrDraft, state: e.target.value })}
                          />
                        </div>
                        <div className="sa-field">
                          <label htmlFor="cart-calc-city">City</label>
                          <input
                            id="cart-calc-city"
                            type="text"
                            value={addrDraft.city}
                            onChange={(e) => setAddrDraft({ ...addrDraft, city: e.target.value })}
                          />
                        </div>
                        <div className="sa-field">
                          <label htmlFor="cart-calc-zip">Postcode / ZIP</label>
                          <input
                            id="cart-calc-zip"
                            type="text"
                            value={addrDraft.zip}
                            onChange={(e) => setAddrDraft({ ...addrDraft, zip: e.target.value })}
                          />
                        </div>
                        <button type="submit" className="sa-nc-calc-submit">
                          Update
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Coupon Discount Row (when active) */}
                  {couponDiscount > 0 && (
                    <div className="sa-nc-sum-row sa-nc-sum-coupon">
                      <span>
                        Coupon ({couponCode}){' '}
                        <button
                          type="button"
                          className="sa-nc-remove-coupon"
                          onClick={() => {
                            removeCoupon();
                            setCouponFeedback(null);
                          }}
                        >
                          [Remove]
                        </button>
                      </span>
                      <span>-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}

                  {/* Bulk Order Savings (.rp_wcdpd_promotion_total_saved_table_row) */}
                  {totalSavings > 0 && (
                    <div className="sa-nc-sum-row sa-nc-sum-savings">
                      <span>Bulk Order Savings</span>
                      <span>{formatPrice(totalSavings)}</span>
                    </div>
                  )}

                  {/* Subtotal (.cart-subtotal, ordered last matching live 3073-header.css) */}
                  <div className="sa-nc-sum-row sa-nc-sum-subtotal">
                    <span>Subtotal</span>
                    <strong>{formatPrice(cartTotal)}</strong>
                  </div>

                  {/* Proceed To Checkout + — or — + PayPal */}
                  <div className="sa-nc-checkout-actions">
                    <Link to="/checkout/" className="sa-nc-checkout-btn">
                      Proceed To Checkout
                    </Link>
                    <div className="sa-nc-or-divider" aria-hidden="true">
                      — or —
                    </div>
                    <button
                      type="button"
                      className="sa-nc-paypal-btn"
                      aria-label="PayPal Checkout"
                      onClick={() => navigate('/checkout/?payment=paypal')}
                    >
                      <PayPalWordmark />
                    </button>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
