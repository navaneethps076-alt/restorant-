'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type CartItem = {
  menuItemId: string; // Google Sheets item ID (e.g. ITM001)
  slug: string;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
};

const STORAGE_KEY = 'luvko_cart_v2_gas';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  tax: number;
  total: number;
  toast: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateQuantity: (menuItemId: string, delta: number) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
  setCartItems: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setItems(parsed.filter((i) => i && typeof i.menuItemId === 'string'));
      }
    } catch {
      setItems([]);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch {}
  }, [items, hydrated]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const addItem = (item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.menuItemId === item.menuItemId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + qty };
        return copy;
      }
      return [...prev, { ...item, quantity: qty }];
    });
    setToast(`Added ${qty} × ${item.name} to cart`);
  };

  const updateQuantity = (menuItemId: string, delta: number) => {
    setItems((prev) => prev.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0));
  };

  const removeItem = (menuItemId: string) => setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  const clearCart = () => setItems([]);
  const setCartItems = (nextItems: CartItem[]) => { setItems(nextItems); setToast('Cart updated'); };

  const summary = useMemo(() => {
    const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
    const tax = 0; // Google Sheet stores total directly; keep storefront simple/consistent.
    const total = subtotal;
    return { totalCount, subtotal, tax, total };
  }, [items]);

  return (
    <CartContext.Provider value={{ items, ...summary, toast, addItem, updateQuantity, removeItem, clearCart, setCartItems }}>
      {children}
      {toast && (
        <div role="status" aria-live="polite" className="fixed bottom-6 right-6 z-50 flex items-center gap-sm px-lg py-sm rounded-full bg-forest-surface-high border border-warm-gold text-on-forest-ground shadow-xl">
          <span className="material-symbols-outlined text-title-md text-warm-gold icon-filled" aria-hidden="true">check_circle</span>
          <span className="font-label text-label-md">{toast}</span>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
