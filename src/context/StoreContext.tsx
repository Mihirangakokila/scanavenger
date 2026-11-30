import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, OrderRecord, Product, RegionCode } from '../types';

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
}

export type AuthModalMode = null | 'login' | 'register' | 'forgot';

interface ShippingAddress {
  country: string;
  state: string;
  city: string;
  zip: string;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  addToCart: (product: Product, quantity?: number, extendedWarranty?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  lastAdded: { name: string; slug: string; ts: number } | null;
  clearLastAdded: () => void;

  // Pricing & discounts
  subtotal: number;
  bulkDiscountPercent: number;
  bulkDiscountAmount: number;
  listPriceSavings: number;
  totalSavings: number;

  // Coupons
  couponCode: string;
  couponDiscount: number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Shipping & bumps
  shippingMethod: 'free' | 'express';
  setShippingMethod: (m: 'free' | 'express') => void;
  shippingCost: number;
  shippingAddress: ShippingAddress;
  setShippingAddress: (addr: ShippingAddress) => void;
  priorityHandling: boolean;
  setPriorityHandling: (v: boolean) => void;
  shippingInsurance: boolean;
  setShippingInsurance: (v: boolean) => void;
  cartTotal: number;
  checkoutTotal: number;

  // Wishlist
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;

  // Auth & Orders
  authModal: AuthModalMode;
  setAuthModal: (m: AuthModalMode) => void;
  user: UserProfile | null;
  login: (email: string, password: string) => { ok: boolean; message?: string };
  register: (firstName: string, lastName: string, email: string, password: string) => { ok: boolean; message?: string };
  logout: () => void;
  orders: OrderRecord[];
  placeOrder: (billing: OrderRecord['billing'], paymentMethod: 'card' | 'paypal') => OrderRecord;

  // Region
  region: RegionCode;
  setRegion: (r: RegionCode) => void;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const COUPONS: Record<string, { percent: number; label: string }> = {
  SAVE10: { percent: 10, label: '10% off your order' },
  SCAN10: { percent: 10, label: '10% off your order' },
  WELCOME5: { percent: 5, label: '5% welcome discount' },
  BULK15: { percent: 15, label: '15% bulk partner discount' },
};

export function getBulkDiscountPercent(totalScannerQty: number): number {
  if (totalScannerQty >= 80) return 10;
  if (totalScannerQty >= 60) return 9;
  if (totalScannerQty >= 40) return 8;
  if (totalScannerQty >= 30) return 7;
  if (totalScannerQty >= 20) return 6;
  if (totalScannerQty >= 2) return 5;
  return 0;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => readJson<CartItem[]>('sa_cart', []));
  const [wishlist, setWishlist] = useState<number[]>(() => readJson<number[]>('sa_wishlist', []));
  const [user, setUser] = useState<UserProfile | null>(() => readJson<UserProfile | null>('sa_user', null));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readJson<OrderRecord[]>('sa_orders', []));
  const [region, setRegion] = useState<RegionCode>(() => readJson<RegionCode>('sa_region', 'US'));
  const [couponCode, setCouponCode] = useState<string>(() => readJson<string>('sa_coupon', ''));
  const [shippingMethod, setShippingMethod] = useState<'free' | 'express'>(() =>
    readJson<'free' | 'express'>('sa_shipping', 'free')
  );
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    country: 'United States (US)',
    state: 'California',
    city: '',
    zip: '',
  });
  const [priorityHandling, setPriorityHandling] = useState(false);
  const [shippingInsurance, setShippingInsurance] = useState(false);
  const [authModal, setAuthModal] = useState<AuthModalMode>(null);
  const [lastAdded, setLastAdded] = useState<{ name: string; slug: string; ts: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('sa_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('sa_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('sa_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('sa_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('sa_region', JSON.stringify(region));
  }, [region]);

  useEffect(() => {
    localStorage.setItem('sa_coupon', JSON.stringify(couponCode));
  }, [couponCode]);

  useEffect(() => {
    localStorage.setItem('sa_shipping', JSON.stringify(shippingMethod));
  }, [shippingMethod]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3400);
  };

  const addToCart = (product: Product, quantity = 1, extendedWarranty = false) => {
    const qty = Math.max(1, quantity);
    const key = `${product.id}_${extendedWarranty ? 'w2' : 'std'}`;
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          sku: product.sku,
          image: product.images[0] || '',
          unitPrice: product.price,
          regularPrice: product.regularPrice || product.price,
          quantity: qty,
          extendedWarranty,
          warrantyPrice: extendedWarranty ? product.warrantyAddonPrice || 8.99 : 0,
        },
      ];
    });
    setLastAdded({ name: product.name, slug: product.slug, ts: Date.now() });
    showToast(`“${product.shortName || product.name}” has been added to your cart.`);
  };

  const updateQuantity = (key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, quantity } : i)));
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setPriorityHandling(false);
    setShippingInsurance(false);
  };

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const subtotal = useMemo(
    () =>
      cart.reduce((s, i) => s + (i.unitPrice + (i.extendedWarranty ? i.warrantyPrice : 0)) * i.quantity, 0),
    [cart]
  );

  const bulkDiscountPercent = useMemo(() => getBulkDiscountPercent(cartCount), [cartCount]);

  const bulkDiscountAmount = useMemo(() => {
    if (bulkDiscountPercent === 0) return 0;
    const baseMerch = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    return Number(((baseMerch * bulkDiscountPercent) / 100).toFixed(2));
  }, [cart, bulkDiscountPercent]);

  const listPriceSavings = useMemo(
    () =>
      Number(
        cart
          .reduce((s, i) => s + Math.max(0, i.regularPrice - i.unitPrice) * i.quantity, 0)
          .toFixed(2)
      ),
    [cart]
  );

  const couponDiscount = useMemo(() => {
    const def = COUPONS[couponCode.toUpperCase()];
    if (!def) return 0;
    return Number((((subtotal - bulkDiscountAmount) * def.percent) / 100).toFixed(2));
  }, [couponCode, subtotal, bulkDiscountAmount]);

  const shippingCost = shippingMethod === 'express' && cart.length > 0 ? 10.99 : 0;
  const totalSavings = Number((listPriceSavings + bulkDiscountAmount + couponDiscount).toFixed(2));
  const cartTotal = Math.max(
    0,
    Number((subtotal - bulkDiscountAmount - couponDiscount + shippingCost).toFixed(2))
  );
  const checkoutTotal = Number(
    (
      cartTotal +
      (priorityHandling ? 1.99 : 0) +
      (shippingInsurance ? 1.99 : 0)
    ).toFixed(2)
  );

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return { ok: false, message: 'Please enter a coupon code.' };
    if (COUPONS[clean]) {
      setCouponCode(clean);
      return { ok: true, message: `Coupon "${clean}" applied (${COUPONS[clean].label}).` };
    }
    return { ok: false, message: `Coupon "${code.trim()}" does not exist!` };
  };

  const removeCoupon = () => setCouponCode('');

  const toggleWishlist = (productId: number) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const isInWishlist = (productId: number) => wishlist.includes(productId);

  const login = (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, message: 'Please enter your email and password.' };
    }
    const storedUsers = readJson<Record<string, UserProfile & { password: string }>>('sa_users_db', {});
    const found = storedUsers[email.trim().toLowerCase()];
    if (found) {
      if (found.password !== password) {
        return { ok: false, message: 'Incorrect password. Please try again.' };
      }
      setUser({ firstName: found.firstName, lastName: found.lastName, email: found.email });
    } else {
      const namePart = email.split('@')[0] || 'Customer';
      setUser({
        firstName: namePart.charAt(0).toUpperCase() + namePart.slice(1),
        lastName: '',
        email: email.trim(),
      });
    }
    setAuthModal(null);
    showToast('Welcome back to ScanAvenger!');
    return { ok: true };
  };

  const register = (firstName: string, lastName: string, email: string, password: string) => {
    if (!firstName.trim() || !email.trim() || password.length < 6) {
      return { ok: false, message: 'Please fill in all required fields (password 6+ characters).' };
    }
    const storedUsers = readJson<Record<string, UserProfile & { password: string }>>('sa_users_db', {});
    const key = email.trim().toLowerCase();
    storedUsers[key] = { firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), password };
    localStorage.setItem('sa_users_db', JSON.stringify(storedUsers));
    setUser({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() });
    setAuthModal(null);
    showToast(`Account created for ${firstName.trim()}!`);
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    showToast('You have been logged out.');
  };

  const placeOrder = (billing: OrderRecord['billing'], paymentMethod: 'card' | 'paypal'): OrderRecord => {
    const order: OrderRecord = {
      orderNumber: `SA-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      items: [...cart],
      subtotal,
      bulkDiscount: bulkDiscountAmount,
      couponDiscount,
      shippingCost,
      priorityHandling,
      shippingInsurance,
      total: checkoutTotal,
      savings: totalSavings,
      shippingMethod,
      paymentMethod,
      billing,
    };
    setOrders((prev) => [order, ...prev]);
    clearCart();
    return order;
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        lastAdded,
        clearLastAdded: () => setLastAdded(null),
        subtotal,
        bulkDiscountPercent,
        bulkDiscountAmount,
        listPriceSavings,
        totalSavings,
        couponCode,
        couponDiscount,
        applyCoupon,
        removeCoupon,
        shippingMethod,
        setShippingMethod,
        shippingCost,
        shippingAddress,
        setShippingAddress,
        priorityHandling,
        setPriorityHandling,
        shippingInsurance,
        setShippingInsurance,
        cartTotal,
        checkoutTotal,
        wishlist,
        toggleWishlist,
        isInWishlist,
        authModal,
        setAuthModal,
        user,
        login,
        register,
        logout,
        orders,
        placeOrder,
        region,
        setRegion,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
