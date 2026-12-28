import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_STORE_SETTINGS, getStoreSettings } from '../services/storeService';
import { initPixels } from '../lib/pixels';

const CART_STORAGE_KEY = 'maassem_store_cart_v1';

const StoreContext = createContext(null);

function isLandingPathname() {
  try {
    return typeof window !== 'undefined' && window.location.pathname.startsWith('/p/');
  } catch {
    return false;
  }
}

function loadInitialCart() {
  if (isLandingPathname()) return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCartCheckoutOpen, setIsCartCheckoutOpen] = useState(false);
  const [isDemoOrdersOpen, setIsDemoOrdersOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS);

  const refreshStoreSettings = useCallback(async () => {
    const loaded = await getStoreSettings();
    setStoreSettings(loaded);
    initPixels({
      metaPixelId: loaded.metaPixelId,
      tiktokPixelId: loaded.tiktokPixelId
    });
    return loaded;
  }, []);

  useEffect(() => {
    if (isLandingPathname()) {
      const timer = window.setTimeout(() => {
        refreshStoreSettings();
      }, 0);
      return () => window.clearTimeout(timer);
    }
    refreshStoreSettings();
    return undefined;
  }, [refreshStoreSettings]);

  useEffect(() => {
    if (isLandingPathname()) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }, [cart]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToCart = useCallback(
    (product, options = {}) => {
      const color = options.color || product.variants?.colors?.[0] || '';
      const size = options.size || product.variants?.sizes?.[0] || '';
      const quantity = Math.max(1, Number(options.quantity) || 1);
      const key = `${product.id}__${color}__${size}`;

      setCart((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(20, updated[existingIndex].quantity + quantity)
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            id: product.id,
            name: product.name,
            shortName: product.shortName || product.name,
            price: product.price,
            image: product.image,
            color,
            size,
            quantity
          }
        ];
      });

      showToast(`تمت إضافة "${product.shortName || product.name}" إلى السلة`, 'success');
    },
    [showToast]
  );

  const updateCartQuantity = useCallback((key, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: Math.min(20, Math.max(0, item.quantity + delta)) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      showToast('تم حذف المنتج من السلة', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      setIsCartOpen,
      isCartCheckoutOpen,
      setIsCartCheckoutOpen,
      isDemoOrdersOpen,
      setIsDemoOrdersOpen,
      searchQuery,
      setSearchQuery,
      isSearchOpen,
      setIsSearchOpen,
      toasts,
      showToast,
      dismissToast,
      storeSettings,
      refreshStoreSettings
    }),
    [
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      isCartOpen,
      isCartCheckoutOpen,
      isDemoOrdersOpen,
      searchQuery,
      isSearchOpen,
      toasts,
      showToast,
      dismissToast,
      storeSettings,
      refreshStoreSettings
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
