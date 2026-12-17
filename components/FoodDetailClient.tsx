'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartContext';
import type { GasMenuItem } from '@/components/MenuClient';

export function FoodDetailClient({ item }: { item: GasMenuItem }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const inStock = Number(item.stock) > 0;

  return (
    <main className="flex-1 flex flex-col gap-xl max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
      <Link href="/menu" className="inline-flex items-center gap-xs text-on-forest-muted hover:text-warm-gold w-fit">
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_back</span>
        <span className="font-label text-label-lg">Back to Menu</span>
      </Link>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-forest-outline bg-forest-surface">
          <img src={item.image || '/images/artisan-flat-white.png'} alt={item.name} className="w-full h-[420px] object-cover" />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-lg">
          <div className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-warm-gold uppercase tracking-wider">GOOGLE SHEETS ITEM · {item.id}</span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">{item.name}</h1>
            <div className="flex items-center gap-md">
              <span className="font-headline text-headline-lg text-warm-gold tabular-nums">₹{item.price}</span>
              {inStock ? (
                <span role="status" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-approved text-on-status-approved">
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">check_circle</span>
                  <span className="font-label text-label-md">In Stock ({item.stock})</span>
                </span>
              ) : (
                <span role="status" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-unpaid text-on-status-unpaid">
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">cancel</span>
                  <span className="font-label text-label-md">Sold Out</span>
                </span>
              )}
            </div>
          </div>

          <p className="font-body text-body-lg text-on-forest-muted text-pretty">
            This item is loaded live from your Google Sheet. Stock shown here reflects the latest sheet value.
          </p>

          <div className="grid grid-cols-3 gap-sm p-md rounded-xl bg-forest-surface border border-forest-outline">
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-forest-muted">Item ID</span>
              <span className="font-title text-title-md text-on-forest-surface">{item.id}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-forest-muted">Price</span>
              <span className="font-title text-title-md text-warm-gold tabular-nums">₹{item.price}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-forest-muted">Stock</span>
              <span className="font-title text-title-md text-on-forest-surface">{item.stock}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-md pt-sm">
            <div className="inline-flex items-center justify-between sm:justify-start gap-md px-md py-sm rounded-full bg-forest-surface border border-forest-outline w-fit">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-8 h-8 rounded-full bg-forest-surface-high text-on-forest-surface flex items-center justify-center hover:bg-forest-sidebar">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>
              </button>
              <span className="font-title text-title-lg text-on-forest-surface tabular-nums w-6 text-center">{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)} className="w-8 h-8 rounded-full bg-forest-surface-high text-on-forest-surface flex items-center justify-center hover:bg-forest-sidebar">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={() => addItem({ menuItemId: item.id, slug: item.id, name: item.name, price: Number(item.price), image_url: item.image || '/images/artisan-flat-white.png' }, qty)}
              className="w-full sm:w-auto sm:flex-1 inline-flex items-center justify-center gap-sm h-12 px-xl rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_bag</span>
              <span className="font-label text-label-lg tabular-nums">{inStock ? `Add to Cart · ₹${qty * Number(item.price)}` : 'Currently Unavailable'}</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
