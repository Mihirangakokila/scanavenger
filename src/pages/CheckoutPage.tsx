import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, Receipt } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderRecord } from '../types';

const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky',
  'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico',
  'New York', 'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
  'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
];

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

  const [cardNum, setCardNum] = useState('');
  const [cardExp, setCardExp] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormErr('');
    if (!billing.firstName.trim() || !billing.lastName.trim() || !billing.email.trim() || !billing.street.trim() || !billing.city.trim() || !billing.zip.trim() || !billing.phone.trim()) {
      setFormErr('Please complete all required billing fields marked with *.');
      return;
    }
    if (paymentMethod === 'card' && cardNum.replace(/\s+/g, '').length < 12) {
      setFormErr('Please enter a valid card number (demo checkout — no real charge is processed).');
      return;
    }
    const order = placeOrder(billing, paymentMethod);
    setCompletedOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="sa-lavender-page">
      <div className="sa-container">
        {/* 3-Step Progress Bar matching live ScanAvenger Checkout */}
        <div className="sa-checkout-steps">
          <Link to="/cart/" className="sa-checkout-step is-done">
            <CheckCircle2 size={20} />
            <span>Products Chosen</span>
          </Link>
          <div className={`sa-checkout-step ${completedOrder ? 'is-done' : 'is-active'}`}>
            <CreditCard size={20} />
            <span>Payment Method</span>
          </div>
          <div className={`sa-checkout-step ${completedOrder ? 'is-active' : ''}`}>
            <Receipt size={20} />
            <span>Purchase Complete</span>
          </div>
        </div>

        {/* STEP 3: PURCHASE COMPLETE */}
        {completedOrder ? (
          <div className="sa-cart-card" style={{ maxWidth: 780, margin: '0 auto', padding: '42px 32px' }}>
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
                    ${((it.unitPrice + (it.extendedWarranty ? it.warrantyPrice : 0)) * it.quantity).toFixed(2)}
                  </strong>
                </div>
              ))}
              {completedOrder.priorityHandling && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Priority Handling</span>
                  <strong>$1.99</strong>
                </div>
              )}
              {completedOrder.shippingInsurance && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                  <span>Shipping Insurance</span>
                  <strong>$1.99</strong>
                </div>
              )}
              <div className="sa-totals-row grand">
                <span>Total Paid ({completedOrder.paymentMethod === 'paypal' ? 'PayPal' : 'Credit Card'})</span>
                <span>${completedOrder.total.toFixed(2)}</span>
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
          <div className="sa-cart-card" style={{ textAlign: 'center', padding: 48 }}>
            <h2 style={{ marginBottom: 12 }}>Your cart is empty</h2>
            <Link to="/barcode-scanners/" className="sa-btn sa-btn-primary">
              Shop Barcode Scanners
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Express Checkout Banner */}
            <div className="sa-cart-card" style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: '#4e4d63', textTransform: 'uppercase', marginBottom: 12 }}>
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
              <div style={{ marginTop: 16, color: '#86859b', fontSize: 13.5, fontWeight: 700 }}>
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

            <div className="sa-checkout-grid">
              {/* LEFT: BILLING DETAILS */}
              <div className="sa-cart-card">
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>Billing Details</h2>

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

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0', cursor: 'pointer', fontSize: 14.5 }}>
                  <input
                    type="checkbox"
                    checked={subscribeNews}
                    onChange={(e) => setSubscribeNews(e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: '#0602c1' }}
                  />
                  <span>Subscribe to our newsletter</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0', cursor: 'pointer', fontSize: 15, fontWeight: 700 }}>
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
                      <label>Shipping Street Address</label>
                      <input placeholder="Street address" />
                    </div>
                    <div className="sa-form-grid-2">
                      <div className="sa-field">
                        <label>City</label>
                        <input />
                      </div>
                      <div className="sa-field">
                        <label>ZIP Code</label>
                        <input />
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
              <div className="sa-cart-card" style={{ position: 'sticky', top: 132 }}>
                <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Receipt size={22} color="#0602c1" />
                  <span>Order Summary</span>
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
                  <strong style={{ color: '#0602c1' }}>+$1.99</strong>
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
                  <strong style={{ color: '#0602c1' }}>+$1.99</strong>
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
                            style={{ width: 48, height: 48, objectFit: 'contain', border: '1px solid #eceef8', borderRadius: 6 }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{item.name}</div>
                            <div style={{ fontSize: 12.5, color: '#86859b' }}>
                              Qty: {item.quantity}
                              {item.extendedWarranty ? ' · +2yr Warranty' : ''}
                            </div>
                          </div>
                        </div>
                        <strong>${lineTotal.toFixed(2)}</strong>
                      </div>
                    );
                  })}
                </div>

                {/* Shipping radios */}
                <div className="sa-totals-row">
                  <span>Subtotal</span>
                  <strong>${subtotal.toFixed(2)}</strong>
                </div>
                {bulkDiscountAmount > 0 && (
                  <div className="sa-totals-row" style={{ color: '#166534' }}>
                    <span>Bulk Discount</span>
                    <strong>-${bulkDiscountAmount.toFixed(2)}</strong>
                  </div>
                )}
                {couponDiscount > 0 && (
                  <div className="sa-totals-row" style={{ color: '#166534' }}>
                    <span>Coupon ({couponCode})</span>
                    <strong>-${couponDiscount.toFixed(2)}</strong>
                  </div>
                )}
                <div className="sa-totals-row">
                  <span>Shipment</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, textAlign: 'right', fontSize: 14 }}>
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
                      Express ($10.99)
                    </label>
                  </div>
                </div>

                {totalSavings > 0 && (
                  <div className="sa-totals-row savings">
                    <span>Bulk order savings</span>
                    <span>${totalSavings.toFixed(2)}</span>
                  </div>
                )}

                <div className="sa-totals-row grand">
                  <span>Total</span>
                  <span>${checkoutTotal.toFixed(2)}</span>
                </div>

                {/* Payment Methods */}
                <div style={{ marginTop: 20 }}>
                  <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>Payment Methods</h3>

                  <div className={`sa-payment-opt ${paymentMethod === 'card' ? 'is-selected' : ''}`}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, cursor: 'pointer' }}>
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
                          <label>Card number</label>
                          <input
                            placeholder="1234 5678 9012 3456"
                            value={cardNum}
                            onChange={(e) => setCardNum(e.target.value)}
                          />
                        </div>
                        <div className="sa-form-grid-2">
                          <div className="sa-field" style={{ marginBottom: 0 }}>
                            <label>Expiration date</label>
                            <input
                              placeholder="MM / YY"
                              value={cardExp}
                              onChange={(e) => setCardExp(e.target.value)}
                            />
                          </div>
                          <div className="sa-field" style={{ marginBottom: 0 }}>
                            <label>Security code</label>
                            <input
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
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, cursor: 'pointer' }}>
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
                  <span>Place Order • ${checkoutTotal.toFixed(2)}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
