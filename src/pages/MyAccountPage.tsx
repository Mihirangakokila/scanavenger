import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { InlineAuthSection } from '../components/AuthModals';
import { useStore } from '../context/StoreContext';

const DEFAULT_TITLE = 'Wireless Barcode Scanners | Bluetooth Barcode & QR Scanners';
type AccountTab = 'dashboard' | 'orders' | 'addresses' | 'details';

export const MyAccountPage: React.FC = () => {
  const { user, logout, orders, wishlist, showToast, formatPrice, updateProfile } = useStore();
  const [tab, setTab] = useState<AccountTab>('dashboard');
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [displayEmail, setDisplayEmail] = useState(user?.email || '');
  const [billingAddr, setBillingAddr] = useState({
    street: '100 Pine Street, Suite 1250',
    city: 'San Francisco',
    state: 'CA',
    zip: '94111',
    country: 'United States (US)',
  });
  const [editingAddress, setEditingAddress] = useState(false);

  useEffect(() => {
    document.title = 'My Account - ScanAvenger';
    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, []);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setDisplayEmail(user.email);
      if (user.billingAddress && (user.billingAddress.street || user.billingAddress.city)) {
        setBillingAddr(user.billingAddress);
      }
    }
  }, [user]);

  if (!user) {
    return <InlineAuthSection />;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim() || user.email;

  return (
    <section id="section-3-34" className="sa-woo-account-sec">
      <div className="sa-container">
        <h1 className="sa-woo-account-h1">My Account</h1>

        <div className="sa-woo-account-wrap">
          <nav className="sa-woo-account-nav" aria-label="Account navigation">
            <ul>
              <li className={tab === 'dashboard' ? 'is-active' : ''}>
                <button type="button" onClick={() => setTab('dashboard')}>
                  <UserIcon size={18} />
                  <span>Dashboard</span>
                </button>
              </li>
              <li className={tab === 'orders' ? 'is-active' : ''}>
                <button type="button" onClick={() => setTab('orders')}>
                  <Package size={18} />
                  <span>Orders ({orders.length})</span>
                </button>
              </li>
              <li className={tab === 'addresses' ? 'is-active' : ''}>
                <button type="button" onClick={() => setTab('addresses')}>
                  <MapPin size={18} />
                  <span>Addresses</span>
                </button>
              </li>
              <li className={tab === 'details' ? 'is-active' : ''}>
                <button type="button" onClick={() => setTab('details')}>
                  <UserIcon size={18} />
                  <span>Account details</span>
                </button>
              </li>
              {user.role === 'admin' && (
                <li>
                  <Link to="/admin/">
                    <ShieldCheck size={18} />
                    <span>Admin Dashboard</span>
                  </Link>
                </li>
              )}
              <li>
                <Link to="/wishlist/">
                  <Heart size={18} />
                  <span>Wishlist ({wishlist.length})</span>
                </Link>
              </li>
              <li>
                <button type="button" onClick={logout}>
                  <LogOut size={18} />
                  <span>Log out</span>
                </button>
              </li>
            </ul>
          </nav>

          <div className="sa-woo-account-content">
            {tab === 'dashboard' && (
              <div className="sa-woo-panel">
                <p>
                  Hello <strong>{fullName}</strong> (not <strong>{fullName}</strong>?{' '}
                  <button type="button" className="sa-woo-inline-link" onClick={logout}>
                    Log out
                  </button>
                  )
                </p>
                <p>
                  From your account dashboard you can view your{' '}
                  <button
                    type="button"
                    className="sa-woo-inline-link"
                    onClick={() => setTab('orders')}
                  >
                    recent orders
                  </button>
                  , manage your{' '}
                  <button
                    type="button"
                    className="sa-woo-inline-link"
                    onClick={() => setTab('addresses')}
                  >
                    shipping and billing addresses
                  </button>
                  , and{' '}
                  <button
                    type="button"
                    className="sa-woo-inline-link"
                    onClick={() => setTab('details')}
                  >
                    edit your password and account details
                  </button>
                  .
                </p>
              </div>
            )}

            {tab === 'orders' && (
              <div className="sa-woo-panel">
                <h2 className="sa-woo-panel-h2">Orders</h2>
                {orders.length === 0 ? (
                  <div className="sa-woo-empty-box">
                    <p style={{ margin: 0 }}>No order has been made yet.</p>
                    <Link to="/barcode-scanners/" className="sa-woo-action-btn">
                      Browse products
                    </Link>
                  </div>
                ) : (
                  <div className="sa-woo-orders-list">
                    {orders.map((ord) => (
                      <div key={ord.orderNumber} className="sa-woo-order-card">
                        <div className="sa-woo-order-top">
                          <strong>Order {ord.orderNumber}</strong>
                          <span className="sa-woo-order-status">
                            Confirmed · {formatPrice(ord.total)}
                          </span>
                        </div>
                        <div className="sa-woo-order-meta">
                          {ord.date} · {ord.items.reduce((s, i) => s + i.quantity, 0)} item(s) ·{' '}
                          {ord.shippingMethod === 'express'
                            ? 'Express Shipping'
                            : 'Free Standard Shipping'}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'addresses' && (
              <div className="sa-woo-panel">
                <p style={{ marginBottom: 20 }}>
                  The following addresses will be used on the checkout page by default.
                </p>
                <div className="sa-woo-addr-grid">
                  <div className="sa-woo-addr-card">
                    <div className="sa-woo-addr-head">
                      <h3>Billing address</h3>
                      <button
                        type="button"
                        className="sa-woo-inline-link"
                        onClick={() => setEditingAddress((v) => !v)}
                      >
                        {editingAddress ? 'Cancel' : 'Edit'}
                      </button>
                    </div>
                    {editingAddress ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await updateProfile({ billingAddress: billingAddr });
                          setEditingAddress(false);
                          showToast('Billing address updated.');
                        }}
                        className="sa-woo-form"
                      >
                        <div className="sa-field">
                          <label htmlFor="acc-street">Street address</label>
                          <input
                            id="acc-street"
                            value={billingAddr.street}
                            onChange={(e) =>
                              setBillingAddr({ ...billingAddr, street: e.target.value })
                            }
                          />
                        </div>
                        <div className="sa-form-grid-2">
                          <div className="sa-field">
                            <label htmlFor="acc-city">City</label>
                            <input
                              id="acc-city"
                              value={billingAddr.city}
                              onChange={(e) =>
                                setBillingAddr({ ...billingAddr, city: e.target.value })
                              }
                            />
                          </div>
                          <div className="sa-field">
                            <label htmlFor="acc-zip">ZIP Code</label>
                            <input
                              id="acc-zip"
                              value={billingAddr.zip}
                              onChange={(e) =>
                                setBillingAddr({ ...billingAddr, zip: e.target.value })
                              }
                            />
                          </div>
                        </div>
                        <button type="submit" className="sa-woo-save-btn">
                          Save address
                        </button>
                      </form>
                    ) : (
                      <address>
                        {fullName}
                        <br />
                        {billingAddr.street}
                        <br />
                        {billingAddr.city}, {billingAddr.state} {billingAddr.zip}
                        <br />
                        {billingAddr.country}
                      </address>
                    )}
                  </div>
                </div>
              </div>
            )}

            {tab === 'details' && (
              <div className="sa-woo-panel">
                <h2 className="sa-woo-panel-h2">Account details</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await updateProfile({ firstName, lastName });
                    showToast('Account details saved.');
                  }}
                  className="sa-woo-form"
                >
                  <div className="sa-form-grid-2">
                    <div className="sa-field">
                      <label htmlFor="acc-fn">First name *</label>
                      <input
                        id="acc-fn"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                      />
                    </div>
                    <div className="sa-field">
                      <label htmlFor="acc-ln">Last name *</label>
                      <input
                        id="acc-ln"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="sa-field">
                    <label htmlFor="acc-email">Email address *</label>
                    <input
                      id="acc-email"
                      type="email"
                      required
                      value={displayEmail}
                      onChange={(e) => setDisplayEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="sa-woo-save-btn">
                    Save changes
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
