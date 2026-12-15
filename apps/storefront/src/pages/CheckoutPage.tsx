import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, Receipt } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderRecord } from '../types';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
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

const CreditCardStepIcon: React.FC = () => (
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

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    cart,
    user,
    subtotal,
    bulkDiscountAmount,
    couponCode,
    couponDiscount,
    shippingMethod,
    setShippingMethod,
    priorityHandling,
    setPriorityHandling,
    shippingInsurance,
    setShippingInsurance,
    totalSavings,
    checkoutTotal,
    placeOrder,
    formatPrice,
  } = useStore();

  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal'>(
    searchParams.get('payment') === 'paypal' ? 'paypal' : 'card'
  );
  const [shipDifferent, setShipDifferent] = useState(false);
  const [subscribeNews, setSubscribeNews] = useState(true);
  const [formErr, setFormErr] = useState('');

  const [billing, setBilling] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    company: '',
    country: 'United States (US)',
    street: '',
    apt: '',
    state: 'California',
    city: '',
    zip: '',
    phone: '',
    notes: '',
  });

  const [shipAddr, setShipAddr] = useState({ street: '', city: '', zip: '' });
  const [cardNum, setCardNum] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  useEffect(() => {
    document.title = 'Checkout - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');
    if (
      !billing.firstName.trim() ||
      !billing.lastName.trim() ||
      !billing.email.trim() ||
      !billing.street.trim() ||
      !billing.city.trim() ||
      !billing.zip.trim() ||
      !billing.phone.trim()
    ) {
      setFormErr('Please complete all required billing fields marked with *.');
      return;
    }
    if (paymentMethod === 'card' && cardNum.replace(/\s+/g, '').length < 12) {
      setFormErr('Please enter a valid card number (Stripe Test Mode: 4242 4242 4242 4242 succeeds; 4000 0000 0000 0002 tests decline).');
      return;
    }
    try {
      const order = await placeOrder(billing, paymentMethod, subscribeNews, cardNum);
      setCompletedOrder(order);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setFormErr(err?.message || 'Payment could not be completed. Please try another card.');
    }
  };

  const renderSteps = () => (
    <>
      <Link to="/new-cart/" className="sa-nc-step">
        <span className="sa-nc-step-icon">
          <CheckmarkCircleIcon />
        </span>
        <span className="sa-nc-step-label">Products Choosen</span>
      </Link>
      <Link to="/new-cart/" className="sa-nc-step">
        <span className="sa-nc-step-icon">
          <DeliveryTruckIcon />
        </span>
        <span className="sa-nc-step-label">Shipping Method</span>
      </Link>
      <div className="sa-nc-step" aria-current={!completedOrder ? 'step' : undefined}>
        <span className="sa-nc-step-icon">
          <CreditCardStepIcon />
        </span>
        <span className="sa-nc-step-label">Payment Method</span>
      </div>
      <div
        className={`sa-nc-step ${completedOrder ? '' : 'is-disabled'}`}
        aria-current={completedOrder ? 'step' : undefined}
      >
        <span className="sa-nc-step-icon">
          <PrintIcon />
        </span>
        <span className="sa-nc-step-label">Purchase Complete</span>
      </div>
    </>
  );

  return (
    <section className="sa-nc-section">
      <div className="sa-nc-inner">
        {/* 4-STEP CHECKOUT PROGRESS BAR (matching CartPage.tsx & 3088.css) */}
        <div className="sa-nc-stepper-host">
          <div className="sa-nc-process-desktop" aria-label="Checkout progress">
            {renderSteps()}
          </div>
          <div className="sa-nc-process-mobile" aria-label="Checkout progress">
            {renderSteps()}
          </div>
        </div>

        {/* STEP 4: PURCHASE COMPLETE */}
        {completedOrder ? (
          <div className="sa-chk-card sa-chk-complete-card">
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <CheckCircle2 size={56} color="#2ea44f" style={{ margin: '0 auto 14px' }} />
              <h1 style={{ fontSize: 32, marginBottom: 8 }}>Thank you! Your order is confirmed.</h1>
              <p style={{ color: '#4e4d63', fontSize: 16 }}>
                Order <strong>{completedOrder.orderNumber}</strong> · Placed on {completedOrder.date}
              </p>
              <p style={{ color: '#4e4d63', fontSize: 14.5, marginTop: 6 }}>
                A confirmation email has been prepared for{' '}
                <strong>{completedOrder.billing.email}</strong>. Orders typically ship within 24–48
                hours.
              </p>
            </div>

            <div style={{ borderTop: '1px solid #e6e8f4', paddingTop: 20, marginBottom: 22 }}>
              <h3 style={{ fontSize: 18, marginBottom: 14 }}>Order Details</h3>
              {completedOrder.items.map((it) => (
                <div
                  key={it.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid #f0f1f8',
                  }}
                >
                  <span>
                    {it.name} × <strong>{it.quantity}</strong>
                    {it.extendedWarranty ? ' (+ 2yr Warranty)' : ''}
                  </span>
                  <strong>
                    {formatPrice(
                      (it.unitPrice + (it.extendedWarranty ? it.warrantyPrice : 0)) * it.quantity
                    )}
                  </strong>
                </div>
              ))}
              {completedOrder.priorityHandling && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Priority Handling</span>
                  <strong>{formatPrice(1.99)}</strong>
                </div>
              )}
              {completedOrder.shippingInsurance && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Shipping Insurance</span>
                  <strong>{formatPrice(1.99)}</strong>
                </div>
              )}
              <div className="sa-totals-row grand">
                <span>Total Paid ({completedOrder.paymentMethod === 'paypal' ? 'PayPal' : 'Credit Card'})</span>
                <span>{formatPrice(completedOrder.total)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/my-account/" className="sa-btn sa-btn-primary">
                View My Orders
              </Link>
              <Link to="/barcode-scanners/" className="sa-btn sa-btn-outline">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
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
          <form onSubmit={handleSubmit}>
            {/* Express Checkout Banner */}
            <div className="sa-chk-express">
              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: '#4e4d63',
                  textTransform: 'uppercase',
                  marginBottom: 12,
                }}
              >
                Express Checkout
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="sa-paypal-btn"
                  style={{ maxWidth: 240 }}
                  onClick={() => setPaymentMethod('paypal')}
                >
                  PayPal Express
                </button>
                <button
                  type="button"
                  style={{
                    maxWidth: 240,
                    width: '100%',
                    height: 48,
                    borderRadius: 10,
                    border: 'none',
                    background: '#00d66f',
                    color: '#012312',
                    fontWeight: 800,
                    fontSize: 16,
                    cursor: 'pointer',
                  }}
                  onClick={() => setPaymentMethod('card')}
                >
                  Pay with Link
                </button>
              </div>
              <div style={{ marginTop: 14, color: '#86859b', fontSize: 13.5, fontWeight: 700 }}>
                — OR —
              </div>
            </div>

            {formErr && (
              <div
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fca5a5',
                  color: '#991b1b',
                  borderRadius: 10,
                  padding: '14px 18px',
                  marginBottom: 20,
                  fontWeight: 600,
                }}
              >
                {formErr}
              </div>
            )}

            <div className="sa-chk-grid">
              {/* LEFT: BILLING DETAILS */}
              <div className="sa-chk-card">
                <h1 className="sa-nc-h1" style={{ marginBottom: 22 }}>
                  Billing details
                </h1>

                <div className="sa-form-grid-2">
                  <div className="sa-field">
                    <label htmlFor="chk-fn">First name *</label>
                    <input
                      id="chk-fn"
                      required
                      value={billing.firstName}
                      onChange={(e) => setBilling({ ...billing, firstName: e.target.value })}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="chk-ln">Last name *</label>
                    <input
                      id="chk-ln"
                      required
                      value={billing.lastName}
                      onChange={(e) => setBilling({ ...billing, lastName: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sa-field">
                  <label htmlFor="chk-email">Email address *</label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={billing.email}
                    onChange={(e) => setBilling({ ...billing, email: e.target.value })}
                  />
                </div>

                <div className="sa-field">
                  <label htmlFor="chk-co">Company name (optional)</label>
                  <input
                    id="chk-co"
                    value={billing.company}
                    onChange={(e) => setBilling({ ...billing, company: e.target.value })}
                  />
                </div>

                <div className="sa-field">
                  <label htmlFor="chk-country">Country / Region *</label>
                  <select
                    id="chk-country"
                    value={billing.country}
                    onChange={(e) => setBilling({ ...billing, country: e.target.value })}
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
                  <label htmlFor="chk-street">Street address *</label>
                  <input
                    id="chk-street"
                    required
                    placeholder="House number and street name"
                    value={billing.street}
                    onChange={(e) => setBilling({ ...billing, street: e.target.value })}
                  />
                </div>

                <div className="sa-field">
                  <label htmlFor="chk-apt">Apartment, suite, unit, etc. (optional)</label>
                  <input
                    id="chk-apt"
                    value={billing.apt}
                    onChange={(e) => setBilling({ ...billing, apt: e.target.value })}
                  />
                </div>

                <div className="sa-form-grid-3">
                  <div className="sa-field">
                    <label htmlFor="chk-state">State *</label>
                    <select
                      id="chk-state"
                      value={billing.state}
                      onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                    >
                      {US_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sa-field">
                    <label htmlFor="chk-city">Town / City *</label>
                    <input
                      id="chk-city"
                      required
                      value={billing.city}
                      onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    />
                  </div>
                  <div className="sa-field">
                    <label htmlFor="chk-zip">ZIP Code *</label>
                    <input
                      id="chk-zip"
                      required
                      value={billing.zip}
                      onChange={(e) => setBilling({ ...billing, zip: e.target.value })}
                    />
                  </div>
                </div>

                <div className="sa-field">
                  <label htmlFor="chk-phone">Phone *</label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={billing.phone}
                    onChange={(e) => setBilling({ ...billing, phone: e.target.value })}
                  />
                </div>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    margin: '14px 0',
                    cursor: 'pointer',
                    fontSize: 14.5,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={subscribeNews}
                    onChange={(e) => setSubscribeNews(e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: '#0602c1' }}
                  />
                  <span>Subscribe to our newsletter</span>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    margin: '14px 0',
                    cursor: 'pointer',
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={shipDifferent}
                    onChange={(e) => setShipDifferent(e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: '#0602c1' }}
                  />
                  <span>Ship to a different address?</span>
                </label>

                {shipDifferent && (
                  <div style={{ background: '#f8f9ff', padding: 16, borderRadius: 10, marginBottom: 14 }}>
                    <div className="sa-field">
                      <label htmlFor="chk-ship-street">Shipping Street Address</label>
                      <input
                        id="chk-ship-street"
                        placeholder="Street address"
                        value={shipAddr.street}
                        onChange={(e) => setShipAddr({ ...shipAddr, street: e.target.value })}
                      />
                    </div>
                    <div className="sa-form-grid-2">
                      <div className="sa-field">
                        <label htmlFor="chk-ship-city">City</label>
                        <input
                          id="chk-ship-city"
                          value={shipAddr.city}
                          onChange={(e) => setShipAddr({ ...shipAddr, city: e.target.value })}
                        />
                      </div>
                      <div className="sa-field">
                        <label htmlFor="chk-ship-zip">ZIP Code</label>
                        <input
                          id="chk-ship-zip"
                          value={shipAddr.zip}
                          onChange={(e) => setShipAddr({ ...shipAddr, zip: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="sa-field">
                  <label htmlFor="chk-notes">Order notes (optional)</label>
                  <textarea
                    id="chk-notes"
                    rows={3}
                    placeholder="Notes about your order, e.g. special notes for delivery."
                    value={billing.notes}
                    onChange={(e) => setBilling({ ...billing, notes: e.target.value })}
                  />
                </div>

                <p style={{ fontSize: 13.5, color: '#4e4d63' }}>
                  Need international shipping outside listed regions? Email us at{' '}
                  <a href="mailto:contact@scanavenger.com" style={{ color: '#0602c1', fontWeight: 600 }}>
                    contact@scanavenger.com
                  </a>
                  .
                </p>
              </div>

              {/* RIGHT: ORDER SUMMARY & PAYMENT */}
              <div className="sa-chk-card sa-chk-summary">
                <h2
                  className="sa-nc-summary-h2"
                  style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}
                >
                  <Receipt size={22} color="#0602c1" />
                  <span>Your order</span>
                </h2>

                {/* Order Bumps matching live site */}
                <label className="sa-order-bump">
                  <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <input
                      type="checkbox"
                      checked={priorityHandling}
                      onChange={(e) => setPriorityHandling(e.target.checked)}
                      style={{ marginTop: 3, width: 17, height: 17, accentColor: '#0602c1' }}
                    />
                    <span>
                      <strong>Priority Handling</strong>
                      <div style={{ fontSize: 12.5, color: '#4e4d63' }}>
                        Move your order to the front of our warehouse fulfillment queue.
                      </div>
                    </span>
                  </span>
                  <strong style={{ color: '#0602c1' }}>+{formatPrice(1.99)}</strong>
                </label>

                <label className="sa-order-bump">
                  <span style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <input
                      type="checkbox"
                      checked={shippingInsurance}
                      onChange={(e) => setShippingInsurance(e.target.checked)}
                      style={{ marginTop: 3, width: 17, height: 17, accentColor: '#0602c1' }}
                    />
                    <span>
                      <strong>Shipping Insurance</strong>
                      <div style={{ fontSize: 12.5, color: '#4e4d63' }}>
                        Instant replacement coverage for lost, stolen, or damaged packages.
                      </div>
                    </span>
                  </span>
                  <strong style={{ color: '#0602c1' }}>+{formatPrice(1.99)}</strong>
                </label>

                {/* Line Items */}
                <div style={{ margin: '18px 0', borderTop: '1px solid #eceef8', paddingTop: 14 }}>
                  {cart.map((item) => {
                    const lineTotal =
                      (item.unitPrice + (item.extendedWarranty ? item.warrantyPrice : 0)) *
                      item.quantity;
                    return (
                      <div
                        key={item.key}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          marginBottom: 12,
                          fontSize: 14.5,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={item.image}
                            alt=""
                            style={{
                              width: 48,
                              height: 48,
                              objectFit: 'contain',
                              border: '1px solid #eceef8',
                              borderRadius: 6,
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{item.name}</div>
                            <div style={{ fontSize: 12.5, color: '#86859b' }}>
                              Qty: {item.quantity}
                              {item.extendedWarranty ? ' · +2yr Warranty' : ''}
                            </div>
                          </div>
                        </div>
                        <strong>{formatPrice(lineTotal)}</strong>
                      </div>
                    );
                  })}
                </div>

                {/* Shipping radios */}
                <div className="sa-totals-row">
                  <span>Subtotal</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>
                {bulkDiscountAmount > 0 && (
                  <div className="sa-totals-row" style={{ color: '#166534' }}>
                    <span>Bulk Discount</span>
                    <strong>-{formatPrice(bulkDiscountAmount)}</strong>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="sa-totals-row" style={{ color: '#166534' }}>
                    <span>Coupon ({couponCode})</span>
                    <strong>-{formatPrice(couponDiscount)}</strong>
                  </div>
                )}
                <div className="sa-totals-row">
                  <span>Shipping</span>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      textAlign: 'right',
                      fontSize: 14,
                    }}
                  >
                    <label style={{ cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="chk-ship"
                        checked={shippingMethod === 'free'}
                        onChange={() => setShippingMethod('free')}
                      />{' '}
                      Free shipping
                    </label>
                    <label style={{ cursor: 'pointer' }}>
                      <input
                        type="radio"
                        name="chk-ship"
                        checked={shippingMethod === 'express'}
                        onChange={() => setShippingMethod('express')}
                      />{' '}
                      Express ({formatPrice(10.99)})
                    </label>
                  </div>
                </div>

                {totalSavings > 0 && (
                  <div className="sa-totals-row savings">
                    <span>Your savings</span>
                    <span>{formatPrice(totalSavings)}</span>
                  </div>
                )}

                <div className="sa-totals-row grand">
                  <span>Total</span>
                  <span>{formatPrice(checkoutTotal)}</span>
                </div>

                {/* Payment Methods */}
                <div style={{ marginTop: 20 }}>
                  <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>Payment Methods</h3>

                  <div className={`sa-payment-opt ${paymentMethod === 'card' ? 'is-selected' : ''}`}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="pay-method"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                      />
                      <CreditCard size={18} color="#0602c1" />
                      <span>Credit Card (Stripe Secure Payment)</span>
                    </label>
                    {paymentMethod === 'card' && (
                      <div style={{ marginTop: 14 }}>
                        <div className="sa-field">
                          <label htmlFor="chk-card-num">Card number</label>
                          <input
                            id="chk-card-num"
                            placeholder="1234 5678 9012 3456"
                            value={cardNum}
                            onChange={(e) => setCardNum(e.target.value)}
                          />
                        </div>
                        <div className="sa-form-grid-2">
                          <div className="sa-field" style={{ marginBottom: 0 }}>
                            <label htmlFor="chk-card-exp">Expiration date</label>
                            <input
                              id="chk-card-exp"
                              placeholder="MM / YY"
                              value={cardExp}
                              onChange={(e) => setCardExp(e.target.value)}
                            />
                          </div>
                          <div className="sa-field" style={{ marginBottom: 0 }}>
                            <label htmlFor="chk-card-cvc">Security code</label>
                            <input
                              id="chk-card-cvc"
                              placeholder="CVC"
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className={`sa-payment-opt ${paymentMethod === 'paypal' ? 'is-selected' : ''}`}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        name="pay-method"
                        checked={paymentMethod === 'paypal'}
                        onChange={() => setPaymentMethod('paypal')}
                      />
                      <span>PayPal</span>
                    </label>
                    {paymentMethod === 'paypal' && (
                      <p style={{ fontSize: 13.5, color: '#4e4d63', marginTop: 8 }}>
                        Pay via PayPal; you can pay with your credit card if you don&apos;t have a
                        PayPal account.
                      </p>
                    )}
                  </div>
                </div>

                <p style={{ fontSize: 12.5, color: '#4e4d63', lineHeight: 1.5, margin: '14px 0 18px' }}>
                  Your personal data will be used to process your order, support your experience
                  throughout this website, and for other purposes described in our{' '}
                  <Link to="/privacy-policy/" style={{ color: '#0602c1', textDecoration: 'underline' }}>
                    privacy policy
                  </Link>
                  .
                </p>

                <button
                  type="submit"
                  className="sa-btn sa-btn-primary sa-btn-full"
                  style={{ height: 54, fontSize: 17 }}
                >
                  <Lock size={17} />
                  <span>Place Order • {formatPrice(checkoutTotal)}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
