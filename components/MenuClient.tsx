'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/components/CartContext';

export type GasMenuItem = { id: string; name: string; price: number; stock: number; image: string };

export function MenuClient({ items }: { items: GasMenuItem[] }) {
  const { addItem } = useCart();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => !q || item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q));
  }, [items, search]);

  return (
    <main className="flex-1 flex flex-col gap-xl max-w-[1440px] w-full mx-auto px-lg lg:px-xl py-xl">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-warm-gold">ALL DISHES &amp; BEVERAGES</span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">The Luvko Menu</h1>
        </div>
        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined text-title-md text-on-forest-muted absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            aria-label="Search menu items"
            className="w-full h-10 pl-11 pr-md rounded-full bg-forest-surface border border-forest-outline text-on-forest-surface placeholder:text-on-forest-muted font-body text-body-md focus:border-warm-gold focus:ring-0"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-xl text-center flex flex-col items-center gap-sm">
          <span className="material-symbols-outlined text-display-lg text-warm-gold" aria-hidden="true">restaurant_menu</span>
          <p className="font-title text-title-lg text-on-forest-surface">No menu items found</p>
          <button type="button" onClick={() => setSearch('')} className="mt-sm px-lg py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-md">Reset</button>
        </div>
      ) : (
        <section aria-label="Menu items" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-md items-stretch">
          {filtered.map((item) => (
            <article key={item.id} className="h-full flex flex-col justify-between rounded-xl bg-forest-surface border border-forest-outline overflow-hidden text-on-forest-surface hover:border-warm-gold/60 transition-colors">
              <Link href={`/menu/${encodeURIComponent(item.id)}`} className="block relative overflow-hidden">
                <img src={item.image || '/images/artisan-flat-white.png'} alt={item.name} className="w-full h-52 object-cover hover:scale-105 transition-transform duration-surface-enter" />
                {Number(item.stock) <= 0 ? (
                  <span className="absolute top-3 right-3 px-md py-xs rounded-full bg-status-unpaid text-on-status-unpaid font-label text-label-sm">Sold Out</span>
                ) : Number(item.stock) <= 5 ? (
                  <span className="absolute top-3 right-3 px-md py-xs rounded-full bg-status-pending text-on-status-pending font-label text-label-sm">Only {item.stock} left</span>
                ) : null}
              </Link>
              <div className="p-lg flex flex-col gap-md flex-1 justify-between">
                <div className="flex flex-col gap-xs">
                  <div className="flex items-center justify-between gap-sm">
                    <Link href={`/menu/${encodeURIComponent(item.id)}`} className="hover:text-warm-gold transition-colors">
                      <h2 className="font-title text-title-lg text-on-forest-surface">{item.name}</h2>
                    </Link>
                    <span className="font-title text-title-lg text-warm-gold tabular-nums shrink-0">₹{item.price}</span>
                  </div>
                  <p className="font-body text-body-md text-on-forest-muted">ID: {item.id} · Stock: {item.stock}</p>
                </div>
                <div className="flex items-center gap-sm">
                  <button
                    type="button"
                    disabled={Number(item.stock) <= 0}
                    onClick={() => addItem({ menuItemId: item.id, slug: item.id, name: item.name, price: Number(item.price), image_url: item.image || '/images/artisan-flat-white.png' })}
                    className="flex-1 inline-flex items-center justify-center py-sm px-md rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <span className="font-label text-label-md">{Number(item.stock) > 0 ? 'Add to Cart' : 'Unavailable'}</span>
                  </button>
                  <Link href={`/menu/${encodeURIComponent(item.id)}`} className="inline-flex items-center justify-center py-sm px-md rounded-full bg-forest-surface-high text-on-forest-surface-high border border-forest-outline hover:bg-forest-sidebar font-label text-label-md">Details</Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
