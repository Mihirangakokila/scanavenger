import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, Package, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const MyAccountPage: React.FC = () => {
  const { user, setAuthModal, logout, orders, wishlist } = useStore();

  return (
    <section className="sa-lavender-page">
      <div className="sa-container" style={{ maxWidth: 1020 }}>
        <div className="sa-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>My Account</span>
        </div>

        <h1 className="sa-section-h2" style={{ fontSize: 38, marginBottom: 24 }}>
          My Account
        </h1>

        {!user ? (
          <div className="sa-cart-card" style={{ textAlign: 'center', padding: 52 }}>
            <User size={46} color="#0602c1" style={{ margin: '0 auto 14px' }} />
            <h2 style={{ fontSize: 24, marginBottom: 10 }}>Sign in to your ScanAvenger account</h2>
            <p style={{ color: '#4e4d63', marginBottom: 24 }}>
              View your orders, warranty registrations, shipping addresses, and wishlist.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
              <button type="button" className="sa-btn sa-btn-primary" onClick={() => setAuthModal('login')}>
                Log In
              </button>
              <button type="button" className="sa-btn sa-btn-outline" onClick={() => setAuthModal('register')}>
                Create Account
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 22 }}>
            <div className="sa-cart-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: '#e6e6ff',
                    color: '#0602c1',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: 20,
                  }}
                >
                  {user.firstName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>
                    {user.firstName} {user.lastName}
                  </div>
                  <div style={{ fontSize: 14, color: '#4e4d63' }}>{user.email}</div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link to="/wishlist/" className="sa-btn sa-btn-outline sa-btn-full">
                  <Heart size={16} />
                  <span>My Wishlist ({wishlist.length})</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="sa-btn sa-btn-full"
                  style={{ background: '#f3f4f6', color: '#374151' }}
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            <div className="sa-cart-card" style={{ gridColumn: 'span 2' }}>
              <h2 style={{ fontSize: 22, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Package size={20} color="#0602c1" />
                <span>Order History ({orders.length})</span>
              </h2>
              {orders.length === 0 ? (
                <p style={{ color: '#4e4d63' }}>
                  You haven&apos;t placed any orders yet.{' '}
                  <Link to="/barcode-scanners/" style={{ color: '#0602c1', fontWeight: 700 }}>
                    Browse scanners
                  </Link>
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {orders.map((ord) => (
                    <div
                      key={ord.orderNumber}
                      style={{
                        border: '1px solid #e3e6f2',
                        borderRadius: 10,
                        padding: 16,
                        background: '#fafaff',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <strong>Order {ord.orderNumber}</strong>
                        <span style={{ color: '#166534', fontWeight: 700 }}>Confirmed · ${ord.total.toFixed(2)}</span>
                      </div>
                      <div style={{ fontSize: 13.5, color: '#4e4d63' }}>
                        {ord.date} · {ord.items.reduce((s, i) => s + i.quantity, 0)} item(s) ·{' '}
                        {ord.shippingMethod === 'express' ? 'Express Shipping' : 'Free Standard Shipping'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
