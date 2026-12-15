import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Box,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  RefreshCw,
  Send,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { api } from '../utils/api';

type AdminTab = 'overview' | 'orders' | 'products' | 'coupons' | 'inquiries' | 'emails';

const ORDER_STATUSES = ['processing', 'shipped', 'completed', 'cancelled', 'refunded'];
const INQUIRY_STATUSES = ['new', 'in_review', 'resolved'];

export const AdminDashboardPage: React.FC = () => {
  const { user, login, logout, showToast, toastMessage, formatPrice } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);

  // Admin login form state
  const [email, setEmail] = useState('admin@scanavenger.com');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Dashboard data
  const [summary, setSummary] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [emails, setEmails] = useState<any[]>([]);
  const [previewEmail, setPreviewEmail] = useState<any | null>(null);
  const [testEmailTo, setTestEmailTo] = useState('admin@scanavenger.com');
  const [stockEdits, setStockEdits] = useState<Record<number, string>>({});

  // New coupon form
  const [newCode, setNewCode] = useState('');
  const [newPercent, setNewPercent] = useState('10');
  const [newLabel, setNewLabel] = useState('');

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    document.title = 'Admin Dashboard - ScanAvenger';
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const prev = robots?.content || 'index, follow';
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
    return () => {
      if (robots) robots.content = prev;
    };
  }, []);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [sumRes, ordRes, prodRes, coupRes, inqRes, emailRes] = await Promise.all([
        api.adminSummary(),
        api.adminOrders(),
        api.listProducts(),
        api.adminCoupons(),
        api.adminInquiries(),
        api.adminEmails(),
      ]);
      if (sumRes.ok && sumRes.data.summary) setSummary(sumRes.data.summary);
      if (ordRes.ok && ordRes.data.orders) setOrders(ordRes.data.orders);
      if (prodRes.ok && prodRes.data.products) {
        setProducts(prodRes.data.products);
        const map: Record<number, string> = {};
        for (const p of prodRes.data.products) map[p.id] = String(p.stockQty ?? 250);
        setStockEdits(map);
      }
      if (coupRes.ok && coupRes.data.coupons) setCoupons(coupRes.data.coupons);
      if (inqRes.ok && inqRes.data.inquiries) setInquiries(inqRes.data.inquiries);
      if (emailRes.ok && emailRes.data.emails) setEmails(emailRes.data.emails);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin, loadAll]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await login(email, password);
    if (!res.ok) {
      setAuthError(res.message || 'Invalid credentials.');
    }
  };

  const handleOrderStatus = async (orderNumber: string, status: string) => {
    const res = await api.adminUpdateOrderStatus(orderNumber, status);
    if (res.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o))
      );
      showToast(`Order ${orderNumber} updated to "${status}".`);
      api.adminSummary().then((r) => r.ok && r.data.summary && setSummary(r.data.summary));
    }
  };

  const handleSaveStock = async (productId: number, inStock?: boolean) => {
    const qty = Math.max(0, parseInt(stockEdits[productId] || '0', 10) || 0);
    const res = await api.adminUpdateStock(productId, qty, inStock);
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, stockQty: res.data.stockQty, inStock: res.data.inStock }
            : p
        )
      );
      showToast('Inventory updated.');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    const percent = Number(newPercent);
    if (!code || !percent) return;
    const res = await api.adminSaveCoupon({
      code,
      percent,
      label: newLabel.trim() || `${percent}% off your order`,
      active: true,
    });
    if (res.ok) {
      setNewCode('');
      setNewLabel('');
      showToast(`Coupon "${code}" saved.`);
      const coupRes = await api.adminCoupons();
      if (coupRes.ok && coupRes.data.coupons) setCoupons(coupRes.data.coupons);
    } else {
      showToast(res.data.message || 'Could not save coupon.');
    }
  };

  const handleToggleCoupon = async (c: any) => {
    const res = await api.adminSaveCoupon({
      code: c.code,
      percent: c.percent,
      label: c.label,
      active: !c.active,
      minSubtotal: c.min_subtotal,
      maxUses: c.max_uses,
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((item) => (item.code === c.code ? { ...item, active: c.active ? 0 : 1 } : item))
      );
      showToast(`Coupon "${c.code}" ${c.active ? 'disabled' : 'enabled'}.`);
    }
  };

  const handleInquiryStatus = async (id: number, status: string) => {
    const res = await api.adminUpdateInquiryStatus(id, status);
    if (res.ok) {
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      showToast(`Inquiry #${id} marked "${status}".`);
      api.adminSummary().then((r) => r.ok && r.data.summary && setSummary(r.data.summary));
    }
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmailTo.trim()) return;
    const res = await api.adminSendTestEmail(testEmailTo.trim());
    if (res.ok) {
      showToast(`Test email ${res.data.result?.status || 'sent'} to ${testEmailTo.trim()}.`);
      const emailRes = await api.adminEmails();
      if (emailRes.ok && emailRes.data.emails) setEmails(emailRes.data.emails);
    } else {
      showToast(res.data.message || 'Failed to send test email.');
    }
  };

  // Gate: require admin login
  if (!isAdmin) {
    return (
      <main
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          background: '#0e1b3d',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 440,
            background: '#fff',
            borderRadius: 14,
            padding: '36px 32px',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <ShieldCheck size={28} color="#0076ff" />
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#0e1b3d', margin: 0 }}>
              ScanAvenger Admin
            </h1>
          </div>
          <p style={{ color: '#5c667a', fontSize: 14, marginBottom: 24 }}>
            {user
              ? `Signed in as ${user.email} (${user.role || 'customer'}). Sign in with an administrator account to continue.`
              : 'Sign in with your administrator credentials to manage orders, inventory, coupons, and inquiries.'}
          </p>

          {authError && (
            <div
              style={{
                background: '#fee2e2',
                color: '#991b1b',
                padding: '10px 14px',
                borderRadius: 8,
                fontSize: 13.5,
                marginBottom: 16,
              }}
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminLogin}>
            <div style={{ marginBottom: 14 }}>
              <label
                htmlFor="admin-email"
                style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                }}
              />
            </div>
            <div style={{ marginBottom: 18 }}>
              <label
                htmlFor="admin-password"
                style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                }}
              />
            </div>
            <button
              type="submit"
              style={{
                width: '100%',
                background: '#0076ff',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '12px 16px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Sign In to Admin Dashboard
            </button>
          </form>

          <p style={{ marginTop: 16, fontSize: 12.5, color: '#64748b', textAlign: 'center' }}>
            Local seeded admin: <code>admin@scanavenger.com</code> / <code>Admin123!</code>
          </p>
        </div>
      </main>
    );
  }

  const cardStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: 12,
    padding: 20,
    border: '1px solid #e5e9f2',
    boxShadow: '0 2px 8px rgba(14, 27, 61, 0.04)',
  };

  return (
    <main style={{ minHeight: '100vh', background: '#f5f7fb', padding: '0 0 64px' }}>
      {/* Standalone Admin Topbar */}
      <header
        style={{
          background: '#0e1b3d',
          color: '#fff',
          padding: '16px 24px',
          marginBottom: 28,
          boxShadow: '0 2px 10px rgba(14, 27, 61, 0.18)',
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={26} color="#38bdf8" />
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: '#fff', margin: 0 }}>
                ScanAvenger Admin Console
              </h1>
              <p style={{ color: '#94a3b8', fontSize: 12.5, margin: '2px 0 0' }}>
                Signed in as <strong style={{ color: '#e2e8f0' }}>{user.email}</strong>
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#e2e8f0',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              <ExternalLink size={14} /> Storefront
            </Link>
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 8,
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} /> {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={logout}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 13px',
                borderRadius: 8,
                border: '1px solid rgba(248,113,113,0.4)',
                background: 'rgba(239,68,68,0.16)',
                color: '#fecaca',
                fontWeight: 600,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 20px' }}>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 24,
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: 12,
          }}
        >
          {[
            { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={16} /> },
            { id: 'orders', label: `Orders (${orders.length})`, icon: <Package size={16} /> },
            { id: 'products', label: `Inventory (${products.length})`, icon: <Box size={16} /> },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: <Tag size={16} /> },
            { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: <Mail size={16} /> },
            { id: 'emails', label: `Emails (${emails.length})`, icon: <Send size={16} /> },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as AdminTab)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  padding: '9px 16px',
                  borderRadius: 8,
                  border: active ? '1px solid #0076ff' : '1px solid #e2e8f0',
                  background: active ? '#0076ff' : '#fff',
                  color: active ? '#fff' : '#0e1b3d',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div>
            {/* Integration Status Banner */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 14px',
                  borderRadius: 99,
                  background: summary?.integrations?.stripe?.configured ? '#dcfce7' : '#eff6ff',
                  color: summary?.integrations?.stripe?.configured ? '#166534' : '#1e40af',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <CreditCard size={15} />
                Stripe:{' '}
                {summary?.integrations?.stripe?.configured
                  ? `Connected (${summary.integrations.stripe.mode})`
                  : 'Local Test Mode (add STRIPE_SECRET_KEY in .env for Stripe API)'}
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 14px',
                  borderRadius: 99,
                  background: summary?.integrations?.email?.configured ? '#dcfce7' : '#eff6ff',
                  color: summary?.integrations?.email?.configured ? '#166534' : '#1e40af',
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <Send size={15} />
                Email:{' '}
                {summary?.integrations?.email?.configured
                  ? `Resend Live (${summary.integrations.email.from})`
                  : 'Local SQLite Outbox (add RESEND_API_KEY in .env for live delivery)'}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
                gap: 16,
                marginBottom: 24,
              }}
            >
              {[
                { label: 'Gross Revenue', value: formatPrice(summary?.grossRevenue || 0) },
                { label: 'Net Revenue', value: formatPrice(summary?.netRevenue || 0) },
                { label: 'Total Orders', value: String(summary?.totalOrders ?? 0) },
                { label: 'Customers', value: String(summary?.registeredCustomers ?? 0) },
                { label: 'New Inquiries', value: String(summary?.newInquiries ?? 0) },
                { label: 'Newsletter Subs', value: String(summary?.newsletterSubscribers ?? 0) },
              ].map((kpi) => (
                <div key={kpi.label} style={cardStyle}>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 6 }}>{kpi.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: '#0e1b3d' }}>{kpi.value}</div>
                </div>
              ))}
            </div>

            {summary?.lowStockProducts?.length > 0 && (
              <div
                style={{
                  ...cardStyle,
                  borderColor: '#fde68a',
                  background: '#fffbeb',
                  marginBottom: 24,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <AlertTriangle size={18} color="#d97706" />
                  <strong style={{ color: '#92400e' }}>Low Stock Alerts (&lt; 25 units)</strong>
                </div>
                <ul style={{ margin: 0, paddingLeft: 20, color: '#78350f', fontSize: 14 }}>
                  {summary.lowStockProducts.map((p: any) => (
                    <li key={p.id}>
                      {p.name} ({p.sku}) — <strong>{p.stock_qty} left</strong>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
                Recent Orders
              </h2>
              {orders.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: 14 }}>
                  No orders placed yet. Complete a checkout on the storefront to see live orders here.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '10px 8px' }}>Order #</th>
                        <th style={{ padding: '10px 8px' }}>Customer</th>
                        <th style={{ padding: '10px 8px' }}>Date</th>
                        <th style={{ padding: '10px 8px' }}>Total</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 8).map((o) => (
                        <tr key={o.orderNumber} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{o.orderNumber}</td>
                          <td style={{ padding: '10px 8px' }}>
                            {o.billing?.firstName} {o.billing?.lastName} ({o.billing?.email})
                          </td>
                          <td style={{ padding: '10px 8px' }}>{o.date}</td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>
                            {formatPrice(o.total)}
                          </td>
                          <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>
                            {o.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
              All Orders
            </h2>
            {orders.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>No orders found.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '10px 8px' }}>Order #</th>
                      <th style={{ padding: '10px 8px' }}>Date</th>
                      <th style={{ padding: '10px 8px' }}>Customer</th>
                      <th style={{ padding: '10px 8px' }}>Items</th>
                      <th style={{ padding: '10px 8px' }}>Region</th>
                      <th style={{ padding: '10px 8px' }}>Total</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.orderNumber} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 700 }}>{o.orderNumber}</td>
                        <td style={{ padding: '10px 8px' }}>{o.date}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <div>
                            {o.billing?.firstName} {o.billing?.lastName}
                          </div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{o.billing?.email}</div>
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          {o.items?.reduce((s: number, i: any) => s + i.quantity, 0) || 0} unit(s)
                        </td>
                        <td style={{ padding: '10px 8px' }}>{o.region || 'US'}</td>
                        <td style={{ padding: '10px 8px', fontWeight: 600 }}>
                          {formatPrice(o.total)}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <select
                            aria-label={`Status for order ${o.orderNumber}`}
                            value={o.status}
                            onChange={(e) => handleOrderStatus(o.orderNumber, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 6,
                              border: '1px solid #cbd5e1',
                              fontSize: 13,
                            }}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* INVENTORY TAB */}
        {tab === 'products' && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
              Product Inventory
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '10px 8px' }}>Product</th>
                    <th style={{ padding: '10px 8px' }}>SKU</th>
                    <th style={{ padding: '10px 8px' }}>Price</th>
                    <th style={{ padding: '10px 8px' }}>Stock Qty</th>
                    <th style={{ padding: '10px 8px' }}>Status</th>
                    <th style={{ padding: '10px 8px' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px 8px', fontWeight: 600 }}>{p.shortName || p.name}</td>
                      <td style={{ padding: '10px 8px', color: '#64748b' }}>{p.sku || '—'}</td>
                      <td style={{ padding: '10px 8px' }}>{formatPrice(p.price)}</td>
                      <td style={{ padding: '10px 8px' }}>
                        <input
                          type="number"
                          min={0}
                          aria-label={`Stock quantity for ${p.shortName || p.name}`}
                          value={stockEdits[p.id] ?? String(p.stockQty ?? 0)}
                          onChange={(e) =>
                            setStockEdits((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          style={{
                            width: 84,
                            padding: '6px 8px',
                            borderRadius: 6,
                            border: '1px solid #cbd5e1',
                          }}
                        />
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 99,
                            fontSize: 12,
                            fontWeight: 600,
                            background: p.inStock ? '#dcfce7' : '#fee2e2',
                            color: p.inStock ? '#166534' : '#991b1b',
                          }}
                        >
                          {p.inStock ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 8px' }}>
                        <button
                          type="button"
                          onClick={() => handleSaveStock(p.id)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 6,
                            border: 'none',
                            background: '#0e1b3d',
                            color: '#fff',
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COUPONS TAB */}
        {tab === 'coupons' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
                Create / Update Coupon
              </h2>
              <form
                onSubmit={handleCreateCoupon}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                  gap: 12,
                  alignItems: 'end',
                }}
              >
                <div>
                  <label htmlFor="c-code" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                    Code
                  </label>
                  <input
                    id="c-code"
                    required
                    placeholder="e.g. VIP20"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label htmlFor="c-pct" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                    Discount %
                  </label>
                  <input
                    id="c-pct"
                    type="number"
                    min={1}
                    max={90}
                    required
                    value={newPercent}
                    onChange={(e) => setNewPercent(e.target.value)}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <div>
                  <label htmlFor="c-lbl" style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
                    Label
                  </label>
                  <input
                    id="c-lbl"
                    placeholder="20% VIP partner discount"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    style={{ width: '100%', padding: '9px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    padding: '10px 16px',
                    borderRadius: 6,
                    border: 'none',
                    background: '#0076ff',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Save Coupon
                </button>
              </form>
            </div>

            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
                Existing Coupons
              </h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '10px 8px' }}>Code</th>
                      <th style={{ padding: '10px 8px' }}>Discount</th>
                      <th style={{ padding: '10px 8px' }}>Label</th>
                      <th style={{ padding: '10px 8px' }}>Uses</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                      <th style={{ padding: '10px 8px' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coupons.map((c) => (
                      <tr key={c.code} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 8px', fontWeight: 700 }}>{c.code}</td>
                        <td style={{ padding: '10px 8px' }}>{c.percent}%</td>
                        <td style={{ padding: '10px 8px' }}>{c.label}</td>
                        <td style={{ padding: '10px 8px' }}>{c.uses_count}</td>
                        <td style={{ padding: '10px 8px' }}>
                          {c.active ? 'Active' : 'Disabled'}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(c)}
                            style={{
                              padding: '5px 10px',
                              borderRadius: 6,
                              border: '1px solid #cbd5e1',
                              background: '#fff',
                              cursor: 'pointer',
                              fontSize: 13,
                            }}
                          >
                            {c.active ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* INQUIRIES TAB */}
        {tab === 'inquiries' && (
          <div style={cardStyle}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
              Customer & Partner Inquiries
            </h2>
            {inquiries.length === 0 ? (
              <p style={{ color: '#64748b', fontSize: 14 }}>
                No form submissions yet. Submissions from Contact, Become a Partner, Warranty, and Jobs appear here.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                      <th style={{ padding: '10px 8px' }}>ID</th>
                      <th style={{ padding: '10px 8px' }}>Type</th>
                      <th style={{ padding: '10px 8px' }}>Contact</th>
                      <th style={{ padding: '10px 8px' }}>Message</th>
                      <th style={{ padding: '10px 8px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((i) => (
                      <tr key={i.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 8px' }}>#{i.id}</td>
                        <td style={{ padding: '10px 8px', textTransform: 'capitalize' }}>{i.type}</td>
                        <td style={{ padding: '10px 8px' }}>
                          <div style={{ fontWeight: 600 }}>{i.name || '—'}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{i.email}</div>
                        </td>
                        <td style={{ padding: '10px 8px', maxWidth: 340 }}>
                          {i.message || i.subject || '—'}
                        </td>
                        <td style={{ padding: '10px 8px' }}>
                          <select
                            aria-label={`Status for inquiry #${i.id}`}
                            value={i.status}
                            onChange={(e) => handleInquiryStatus(i.id, e.target.value)}
                            style={{
                              padding: '6px 10px',
                              borderRadius: 6,
                              border: '1px solid #cbd5e1',
                              fontSize: 13,
                            }}
                          >
                            {INQUIRY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {/* EMAILS TAB */}
        {tab === 'emails' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
                Send Test Email
              </h2>
              <form
                onSubmit={handleSendTestEmail}
                style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}
              >
                <input
                  type="email"
                  required
                  aria-label="Test email recipient"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="recipient@example.com"
                  style={{
                    flex: '1 1 260px',
                    padding: '9px 12px',
                    borderRadius: 8,
                    border: '1px solid #cbd5e1',
                    fontSize: 14,
                  }}
                />
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '10px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: '#0076ff',
                    color: '#fff',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Send size={15} /> Send Test Email
                </button>
              </form>
            </div>

            <div style={cardStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0e1b3d', marginTop: 0 }}>
                Transactional Email Outbox & Logs
              </h2>
              {emails.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: 14 }}>
                  No emails sent yet. Place an order, subscribe to the newsletter, or send a test email above.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '10px 8px' }}>ID</th>
                        <th style={{ padding: '10px 8px' }}>Recipient</th>
                        <th style={{ padding: '10px 8px' }}>Subject</th>
                        <th style={{ padding: '10px 8px' }}>Provider</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                        <th style={{ padding: '10px 8px' }}>Preview</th>
                      </tr>
                    </thead>
                    <tbody>
                      {emails.map((em) => (
                        <tr key={em.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px 8px' }}>#{em.id}</td>
                          <td style={{ padding: '10px 8px', fontWeight: 600 }}>{em.to_email}</td>
                          <td style={{ padding: '10px 8px' }}>{em.subject}</td>
                          <td style={{ padding: '10px 8px' }}>{em.provider}</td>
                          <td style={{ padding: '10px 8px' }}>
                            <span
                              style={{
                                padding: '3px 8px',
                                borderRadius: 99,
                                fontSize: 12,
                                fontWeight: 600,
                                background:
                                  em.status === 'sent'
                                    ? '#dcfce7'
                                    : em.status === 'failed'
                                    ? '#fee2e2'
                                    : '#e0f2fe',
                                color:
                                  em.status === 'sent'
                                    ? '#166534'
                                    : em.status === 'failed'
                                    ? '#991b1b'
                                    : '#075985',
                              }}
                            >
                              {em.status}
                            </span>
                          </td>
                          <td style={{ padding: '10px 8px' }}>
                            <button
                              type="button"
                              onClick={() => setPreviewEmail(em)}
                              style={{
                                padding: '5px 10px',
                                borderRadius: 6,
                                border: '1px solid #cbd5e1',
                                background: '#fff',
                                cursor: 'pointer',
                                fontSize: 13,
                              }}
                            >
                              View HTML
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {previewEmail && (
              <div style={cardStyle}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <strong>
                    Preview #{previewEmail.id}: {previewEmail.subject} → {previewEmail.to_email}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setPreviewEmail(null)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: '1px solid #cbd5e1',
                      background: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    Close
                  </button>
                </div>
                <iframe
                  title="Email HTML Preview"
                  srcDoc={previewEmail.html_body}
                  style={{
                    width: '100%',
                    height: 380,
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    background: '#fff',
                  }}
                />
              </div>
            )}
          </div>
        )}
      </div>
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#0e1b3d',
            color: '#fff',
            padding: '12px 18px',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 600,
            boxShadow: '0 10px 25px rgba(0,0,0,0.22)',
            zIndex: 9999,
          }}
        >
          {toastMessage}
        </div>
      )}
    </main>
  );
};
