import { CartItem, OrderRecord, RegionCode } from '../types';

const TOKEN_STORAGE_KEY = 'sa_auth_token';

export interface ApiUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: 'customer' | 'admin';
  phone?: string;
  billingAddress?: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  let data: any = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  return { ok: res.ok && data?.ok !== false, status: res.status, data };
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch<{ ok: boolean; user?: ApiUser; token?: string; wishlist?: number[]; message?: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    ),

  register: (firstName: string, lastName: string, email: string, password: string) =>
    apiFetch<{ ok: boolean; user?: ApiUser; token?: string; wishlist?: number[]; message?: string }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify({ firstName, lastName, email, password }) }
    ),

  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  me: () =>
    apiFetch<{ ok: boolean; user?: ApiUser; wishlist?: number[]; message?: string }>('/api/auth/me'),

  updateProfile: (payload: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    billingAddress?: {
      street?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
    };
  }) =>
    apiFetch<{ ok: boolean; user?: ApiUser; message?: string }>('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  forgotPassword: (email: string) =>
    apiFetch<{ ok: boolean; message?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  // Coupons
  validateCoupon: (code: string, subtotal: number) =>
    apiFetch<{
      ok: boolean;
      coupon?: { code: string; percent: number; label: string };
      message?: string;
    }>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    }),

  // Orders
  listOrders: () =>
    apiFetch<{ ok: boolean; orders?: OrderRecord[]; message?: string }>('/api/orders'),

  createOrder: (payload: {
    items: CartItem[];
    couponCode: string;
    shippingMethod: 'free' | 'express';
    priorityHandling: boolean;
    shippingInsurance: boolean;
    paymentMethod: 'card' | 'paypal';
    cardNumber?: string;
    paymentIntentId?: string;
    region: RegionCode;
    billing: OrderRecord['billing'];
    subscribeNewsletter?: boolean;
  }) =>
    apiFetch<{ ok: boolean; order?: OrderRecord; message?: string }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  paymentConfig: () =>
    apiFetch<{
      ok: boolean;
      stripe?: { configured: boolean; mode: string; publishableKey: string };
    }>('/api/payments/config'),

  createPaymentIntent: (payload: {
    items: CartItem[];
    couponCode: string;
    shippingMethod: 'free' | 'express';
    priorityHandling: boolean;
    shippingInsurance: boolean;
    email?: string;
    region?: RegionCode;
  }) =>
    apiFetch<{
      ok: boolean;
      intent?: { id: string; clientSecret: string; amount: number; currency: string; mode: string };
      message?: string;
    }>('/api/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Wishlist
  toggleWishlist: (productId: number) =>
    apiFetch<{ ok: boolean; added?: boolean; wishlist?: number[] }>('/api/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }),

  // Newsletter & Inquiries
  subscribeNewsletter: (email: string, source = 'footer') =>
    apiFetch<{ ok: boolean; message?: string }>('/api/newsletter/subscribe', {
      method: 'POST',
      body: JSON.stringify({ email, source }),
    }),

  submitInquiry: (payload: {
    type: string;
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    subject?: string;
    message?: string;
    metadata?: Record<string, unknown>;
  }) =>
    apiFetch<{ ok: boolean; id?: number; message?: string }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Products
  listProducts: () =>
    apiFetch<{ ok: boolean; count?: number; products?: any[] }>('/api/products'),

  // Admin
  adminSummary: () =>
    apiFetch<{
      ok: boolean;
      summary?: {
        totalOrders: number;
        grossRevenue: number;
        netRevenue: number;
        newInquiries: number;
        newsletterSubscribers: number;
        registeredCustomers: number;
        lowStockProducts: { id: number; sku: string; name: string; stock_qty: number }[];
      };
      message?: string;
    }>('/api/admin/summary'),

  adminOrders: () =>
    apiFetch<{ ok: boolean; orders?: any[]; message?: string }>('/api/admin/orders'),

  adminUpdateOrderStatus: (orderNumber: string, status: string) =>
    apiFetch<{ ok: boolean; order?: any; message?: string }>(
      `/api/admin/orders/${encodeURIComponent(orderNumber)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) }
    ),

  adminInquiries: () =>
    apiFetch<{ ok: boolean; inquiries?: any[]; message?: string }>('/api/admin/inquiries'),

  adminUpdateInquiryStatus: (id: number, status: string) =>
    apiFetch<{ ok: boolean; id?: number; status?: string }>(
      `/api/admin/inquiries/${id}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) }
    ),

  adminCoupons: () =>
    apiFetch<{ ok: boolean; coupons?: any[]; message?: string }>('/api/admin/coupons'),

  adminSaveCoupon: (payload: {
    code: string;
    percent: number;
    label: string;
    active?: boolean;
    minSubtotal?: number;
    maxUses?: number | null;
  }) =>
    apiFetch<{ ok: boolean; message?: string }>('/api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminUpdateStock: (productId: number, stockQty: number, inStock?: boolean) =>
    apiFetch<{ ok: boolean; id?: number; stockQty?: number; inStock?: boolean }>(
      `/api/admin/products/${productId}/stock`,
      { method: 'PATCH', body: JSON.stringify({ stockQty, inStock }) }
    ),

  adminEmails: () =>
    apiFetch<{
      ok: boolean;
      config?: { configured: boolean; provider: string; from: string };
      emails?: any[];
    }>('/api/admin/emails'),

  adminSendTestEmail: (to: string, subject?: string) =>
    apiFetch<{ ok: boolean; result?: any; message?: string }>('/api/admin/emails/test', {
      method: 'POST',
      body: JSON.stringify({ to, subject }),
    }),
};
