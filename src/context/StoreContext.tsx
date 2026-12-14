import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_HOMEPAGE,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import type {
  CartItem,
  CategoryItem,
  Coupon,
  CustomerUser,
  HomepageConfig,
  Order,
  OrderStatus,
  Product,
  SavedAddress,
  SiteSettings,
} from '../types/store';

function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLS<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

interface StoreContextValue {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: CategoryItem[];
  setCategories: React.Dispatch<React.SetStateAction<CategoryItem[]>>;
  homepage: HomepageConfig;
  setHomepage: React.Dispatch<React.SetStateAction<HomepageConfig>>;
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  coupons: Coupon[];
  setCoupons: React.Dispatch<React.SetStateAction<Coupon[]>>;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;

  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, color?: string, size?: string, quantity?: number) => void;
  removeFromCart: (productId: string, color: string, size: string) => void;
  updateCartQty: (productId: string, color: string, size: string, qty: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartPulseKey: number;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  recentlyViewed: string[];
  markViewed: (productId: string) => void;

  quickViewProduct: Product | null;
  setQuickViewProduct: (p: Product | null) => void;

  user: CustomerUser | null;
  loginUser: (u: CustomerUser) => void;
  logoutUser: () => void;
  saveUserAddress: (addr: SavedAddress) => void;
  deleteUserAddress: (id: string) => void;

  toast: string | null;
  showToast: (msg: string) => void;
  resetStoreToDefaults: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const KEYS = {
  products: 'mahi_v1_products',
  categories: 'mahi_v1_categories',
  homepage: 'mahi_v1_homepage',
  orders: 'mahi_v1_orders',
  coupons: 'mahi_v1_coupons',
  settings: 'mahi_v1_settings',
  cart: 'mahi_v1_cart',
  wishlist: 'mahi_v1_wishlist',
  recent: 'mahi_v1_recent',
  user: 'mahi_v1_user',
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => loadLS(KEYS.products, INITIAL_PRODUCTS));
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    loadLS(KEYS.categories, INITIAL_CATEGORIES)
  );
  const [homepage, setHomepage] = useState<HomepageConfig>(() =>
    loadLS(KEYS.homepage, INITIAL_HOMEPAGE)
  );
  const [orders, setOrders] = useState<Order[]>(() => loadLS(KEYS.orders, INITIAL_ORDERS));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadLS(KEYS.coupons, INITIAL_COUPONS));
  const [settings, setSettings] = useState<SiteSettings>(() =>
    loadLS(KEYS.settings, INITIAL_SETTINGS)
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadLS(KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadLS(KEYS.wishlist, []));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => loadLS(KEYS.recent, []));
  const [user, setUser] = useState<CustomerUser | null>(() => loadLS(KEYS.user, null));

  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => saveLS(KEYS.products, products), [products]);
  useEffect(() => saveLS(KEYS.categories, categories), [categories]);
  useEffect(() => saveLS(KEYS.homepage, homepage), [homepage]);
  useEffect(() => saveLS(KEYS.orders, orders), [orders]);
  useEffect(() => saveLS(KEYS.coupons, coupons), [coupons]);
  useEffect(() => saveLS(KEYS.settings, settings), [settings]);
  useEffect(() => saveLS(KEYS.cart, cart), [cart]);
  useEffect(() => saveLS(KEYS.wishlist, wishlist), [wishlist]);
  useEffect(() => saveLS(KEYS.recent, recentlyViewed), [recentlyViewed]);
  useEffect(() => saveLS(KEYS.user, user), [user]);

  // Apply dynamic CSS custom properties from Admin settings
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--mahi-primary', settings.primaryColor);
    root.style.setProperty('--mahi-gold', settings.goldColor);
    root.style.setProperty('--mahi-accent', settings.accentColor);
  }, [settings.primaryColor, settings.goldColor, settings.accentColor]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  };

  const addToCart = (product: Product, color?: string, size?: string, quantity = 1) => {
    const selectedColor = color || product.colors[0]?.name || 'Default';
    const selectedSize = size || product.sizes[0] || 'Free Size';
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.product.id === product.id &&
          i.selectedColor === selectedColor &&
          i.selectedSize === selectedSize
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [...prev, { product, quantity, selectedColor, selectedSize }];
    });
    setCartPulseKey((k) => k + 1);
    showToast(`Added "${product.name}" to your bag`);
  };

  const removeFromCart = (productId: string, color: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(i.product.id === productId && i.selectedColor === color && i.selectedSize === size)
      )
    );
  };

  const updateCartQty = (productId: string, color: string, size: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, color, size);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.selectedColor === color && i.selectedSize === size
          ? { ...i, quantity: qty }
          : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist');
      return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
    });
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const markViewed = (productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 10));
  };

  const addOrder = (order: Order) => setOrders((prev) => [order, ...prev]);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const loginUser = (u: CustomerUser) => setUser(u);
  const logoutUser = () => setUser(null);

  const saveUserAddress = (addr: SavedAddress) => {
    setUser((prev) => {
      if (!prev) return prev;
      const exists = prev.addresses.some((a) => a.id === addr.id);
      return {
        ...prev,
        addresses: exists
          ? prev.addresses.map((a) => (a.id === addr.id ? addr : a))
          : [...prev.addresses, addr],
      };
    });
  };

  const deleteUserAddress = (id: string) => {
    setUser((prev) =>
      prev ? { ...prev, addresses: prev.addresses.filter((a) => a.id !== id) } : prev
    );
  };

  const resetStoreToDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setHomepage(INITIAL_HOMEPAGE);
    setCoupons(INITIAL_COUPONS);
    setSettings(INITIAL_SETTINGS);
    showToast('Store data reset to defaults');
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        setProducts,
        categories,
        setCategories,
        homepage,
        setHomepage,
        orders,
        addOrder,
        updateOrderStatus,
        coupons,
        setCoupons,
        settings,
        setSettings,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        cartCount,
        cartSubtotal,
        cartPulseKey,
        wishlist,
        toggleWishlist,
        isWishlisted,
        recentlyViewed,
        markViewed,
        quickViewProduct,
        setQuickViewProduct,
        user,
        loginUser,
        logoutUser,
        saveUserAddress,
        deleteUserAddress,
        toast,
        showToast,
        resetStoreToDefaults,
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
