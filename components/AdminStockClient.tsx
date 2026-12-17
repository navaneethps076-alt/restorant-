'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';

type GasItem = { id: string; name: string; price: number; stock: number; image: string };

async function apiGetItems(): Promise<GasItem[]> {
  const res = await fetch('/api/gas?action=items', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || data?.success === false) throw new Error(data?.message || 'Failed to load items');
  return Array.isArray(data) ? data : [];
}

export function AdminStockClient() {
  const [items, setItems] = useState<GasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'low'>('all');

  async function load() {
    setLoading(true);
    setError(null);
    try { setItems(await apiGetItems()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load stock'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const summary = useMemo(() => {
    const out = items.filter((i) => Number(i.stock) <= 0).length;
    const low = items.filter((i) => Number(i.stock) > 0 && Number(i.stock) <= 5).length;
    const healthy = items.length - out - low;
    return { total: items.length, healthy, low, out };
  }, [items]);

  const visible = useMemo(() => (filter === 'low' ? items.filter((i) => Number(i.stock) <= 5) : items), [items, filter]);

  return (
    <AdminShell
      title="Stock & Inventory"
      subtitle="Live stock levels from Google Sheets (updates when orders are approved/reverted)"
      actionButton={
        <button type="button" onClick={() => setFilter((f) => (f === 'all' ? 'low' : 'all'))}
          className="inline-flex items-center justify-center gap-sm h-10 px-lg rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:border-warm-gold">
          <span className="material-symbols-outlined text-title-md text-warm-gold" aria-hidden="true">filter_list</span>
          <span className="font-label text-label-md">{filter === 'all' ? 'Show Low Stock Only' : 'Show All SKUs'}</span>
        </button>
      }
    >
      {error && <p className="font-body text-body-md text-dark-error">{error}</p>}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-md">
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Total Items</span>
          <span className="font-headline text-headline-lg text-on-forest-ground tabular-nums">{summary.total}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Healthy Stock</span>
          <span className="font-headline text-headline-lg text-warm-gold tabular-nums">{summary.healthy}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Low Stock (≤5)</span>
          <span className="font-headline text-headline-lg text-burnt-orange tabular-nums">{summary.low}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Sold Out</span>
          <span className="font-headline text-headline-lg text-status-unpaid tabular-nums">{summary.out}</span>
        </div>
      </section>

      <div className="flex items-center justify-between">
        <p className="font-body text-body-md text-on-forest-muted">Stock is controlled by Google Sheets order approvals.</p>
        <button type="button" onClick={load} className="px-md py-xs rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md">Refresh</button>
      </div>

      {loading ? <p className="font-body text-body-md text-on-forest-muted">Loading stock from Google Sheets...</p> : (
        <section aria-label="Inventory list" className="flex flex-col gap-md">
          {visible.map((item) => {
            const stock = Number(item.stock || 0);
            const isOut = stock <= 0;
            const isLow = !isOut && stock <= 5;
            return (
              <article key={item.id} className="grid grid-cols-1 lg:grid-cols-12 items-center gap-md p-lg rounded-xl bg-forest-surface border border-forest-outline">
                <div className="lg:col-span-6 flex items-center gap-md">
                  <img src={item.image || '/images/artisan-flat-white.png'} alt={item.name} className="w-16 h-16 rounded-lg object-cover border border-forest-outline shrink-0" />
                  <div className="flex flex-col gap-xs">
                    <span className="font-mono text-mono-md text-on-forest-muted">{item.id}</span>
                    <h2 className="font-title text-title-md text-on-forest-surface">{item.name}</h2>
                    <span className="font-body text-body-md text-on-forest-muted">Price: ₹{item.price}</span>
                  </div>
                </div>
                <div className="lg:col-span-3">
                  {isOut ? <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-unpaid text-on-status-unpaid font-label text-label-md">Out of Stock</span>
                    : isLow ? <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-pending text-on-status-pending font-label text-label-md">Low Stock</span>
                    : <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-approved text-on-status-approved font-label text-label-md">Healthy</span>}
                </div>
                <div className="lg:col-span-3 flex lg:justify-end">
                  <span className="font-headline text-headline-md text-warm-gold tabular-nums">{stock}</span>
                  <span className="font-label text-label-md text-on-forest-muted ml-sm self-end pb-xs">in stock</span>
                </div>
              </article>
            );
          })}
          {visible.length === 0 && <p className="font-body text-body-md text-on-forest-muted">No items found.</p>}
        </section>
      )}
    </AdminShell>
  );
}
