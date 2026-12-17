'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { useCart } from '@/components/CartContext';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, total, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNote, setSuccessNote] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) { setError('Your cart is empty.'); return; }
    setSubmitting(true);
    setError(null);
    setSuccessNote(null);
    try {
      const createdIds: string[] = [];
      // Backend supports one item per order (itemId, qty, total). Place one order per cart line.
      for (const item of items) {
        const res = await fetch('/api/gas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'addOrder', itemId: item.menuItemId, qty: item.quantity, total: item.price * item.quantity }),
        });
        const data = await res.json();
        if (!res.ok || data?.success === false) throw new Error(data?.message || `Failed to place order for ${item.name}`);
        if (data?.orderId) createdIds.push(String(data.orderId));
      }
      clearCart();
      setSuccessNote(`Order(s) placed: ${createdIds.join(', ') || 'Success'}`);
      router.push(`/orders?placed=${encodeURIComponent(createdIds.join(','))}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      <main className="flex-1 flex flex-col gap-xl max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
        <div className="flex flex-wrap items-center justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-warm-gold">FINAL STEP</span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">Checkout</h1>
          </div>
          <Link href="/cart" className="inline-flex items-center gap-xs text-on-forest-muted hover:text-warm-gold">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
            <span className="font-label text-label-lg">Back to Cart</span>
          </Link>
        </div>

        {items.length === 0 ? (
          <section className="rounded-xl bg-forest-surface border border-forest-outline p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-display-lg text-warm-gold" aria-hidden="true">shopping_cart</span>
            <h2 className="font-headline text-headline-md text-on-forest-surface">No items to check out</h2>
            <Link href="/menu" className="px-xl py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-lg">Explore Menu</Link>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            <section className="lg:col-span-7 rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-lg">
              <h2 className="font-headline text-headline-md text-on-forest-surface">Confirm Order</h2>
              <p className="font-body text-body-md text-on-forest-muted">
                Orders are saved directly to your Google Sheet. Each cart line is placed as an order (matches the Apps Script order schema).
              </p>
              <div className="flex flex-col gap-sm">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex items-center justify-between gap-md p-md rounded-lg bg-forest-sidebar border border-forest-outline">
                    <div className="flex items-center gap-md">
                      <img src={item.image_url} alt={item.name} className="w-14 h-14 rounded-lg object-cover border border-forest-outline" />
                      <div className="flex flex-col">
                        <span className="font-title text-title-md text-on-forest-surface">{item.name}</span>
                        <span className="font-body text-body-md text-on-forest-muted">{item.menuItemId} · Qty {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-title text-title-md text-warm-gold tabular-nums">₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>
              {error && <p className="font-body text-body-md text-dark-error">{error}</p>}
              {successNote && <p className="font-body text-body-md text-warm-gold">{successNote}</p>}
            </section>

            <aside className="lg:col-span-5 rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-forest-surface">Your Order</h2>
              <div className="flex flex-col gap-sm text-body-md">
                {items.map((item) => (
                  <div key={item.menuItemId} className="flex justify-between gap-sm">
                    <span className="text-on-forest-muted">{item.name} × {item.quantity}</span>
                    <span className="font-label text-on-forest-surface tabular-nums shrink-0">₹{item.price * item.quantity}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-md border-t border-forest-outline">
                  <span className="font-title text-title-lg text-on-forest-surface">Total</span>
                  <span className="font-headline text-headline-md text-warm-gold tabular-nums">₹{total}</span>
                </div>
              </div>
              <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center gap-sm h-12 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 disabled:opacity-50">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">lock</span>
                <span className="font-label text-label-lg tabular-nums">{submitting ? 'Placing Order...' : `Place Order · ₹${total}`}</span>
              </button>
              <p className="font-body text-body-md text-on-forest-muted">Subtotal: ₹{subtotal}. Payment/status managed in admin (Google Sheets).</p>
            </aside>
          </form>
        )}
      </main>
      <StoreFooter />
    </div>
  );
}
