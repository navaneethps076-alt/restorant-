'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

type GasOrder = { id: string; itemId: string; itemName?: string; qty: number; total: number; status: string; payment?: string; paymentStatus?: string };

function StatusBadge({ status }: { status: string }) {
  const s = status || 'Pending';
  const cls = s === 'Approved' ? 'bg-status-approved text-on-status-approved' : s === 'Rejected' ? 'bg-status-unpaid text-on-status-unpaid' : 'bg-status-pending text-on-status-pending';
  const icon = s === 'Approved' ? 'check_circle' : s === 'Rejected' ? 'cancel' : 'schedule';
  return (
    <span role="status" className={`inline-flex items-center gap-xs px-md py-xs rounded-full ${cls}`}>
      <span className="material-symbols-outlined text-label-md" aria-hidden="true">{icon}</span>
      <span className="font-label text-label-md">{s}</span>
    </span>
  );
}

export function OrdersClient({ placedOrderIds }: { placedOrderIds: string[] }) {
  const [orders, setOrders] = useState<GasOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setError(null);
    try {
      const res = await fetch('/api/gas?action=orders', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || data?.success === false) throw new Error(data?.message || 'Failed to load orders');
      const list = Array.isArray(data) ? (data as GasOrder[]) : [];
      setOrders(list);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load orders'); }
    finally { setLoading(false); setRefreshing(false); }
  }

  useEffect(() => { load(); }, []);

  async function refreshOrders() { setRefreshing(true); await load(); }

  return (
    <main className="flex-1 flex flex-col gap-xl max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-md text-warm-gold">ORDER HISTORY</span>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">Orders (Google Sheets)</h1>
        </div>
        <button type="button" onClick={refreshOrders} disabled={refreshing} className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md">
          <span className="material-symbols-outlined text-title-md text-warm-gold" aria-hidden="true">refresh</span>
          {refreshing ? 'Refreshing...' : 'Refresh Status'}
        </button>
      </div>

      {placedOrderIds.length > 0 && (
        <div role="status" className="rounded-xl bg-status-approved/25 border border-status-approved p-lg flex flex-wrap items-center justify-between gap-md">
          <div className="flex items-center gap-md">
            <span className="material-symbols-outlined text-headline-md text-warm-gold icon-filled" aria-hidden="true">verified</span>
            <div className="flex flex-col">
              <span className="font-title text-title-lg text-on-forest-ground">Order placed: {placedOrderIds.join(', ')}</span>
              <span className="font-body text-body-md text-on-forest-muted">Saved to Google Sheets. Track status below (refresh to see updates).</span>
            </div>
          </div>
          <Link href="/menu" className="px-lg py-xs rounded-full bg-warm-gold text-on-warm-gold font-label text-label-md">Order More</Link>
        </div>
      )}

      {error && <p className="font-body text-body-md text-dark-error">{error}</p>}
      {loading ? <p className="font-body text-body-md text-on-forest-muted">Loading orders from Google Sheets...</p> : (
        <section aria-label="Customer order history" className="flex flex-col gap-md">
          {orders.map((order) => {
            const pay = (order.paymentStatus || order.payment || 'Unpaid');
            return (
              <article key={order.id} className="grid grid-cols-1 md:grid-cols-12 items-center gap-md p-lg rounded-xl bg-forest-surface border border-forest-outline text-on-forest-surface">
                <div className="md:col-span-5 flex flex-col gap-xs">
                  <div className="flex flex-wrap items-center gap-sm">
                    <h2 className="font-title text-title-md text-on-forest-surface">{order.id}</h2>
                    <span className="font-mono text-mono-md text-on-forest-muted">Item: {order.itemId}</span>
                  </div>
                  <p className="font-body text-body-md text-on-forest-muted">{order.itemName || 'Item'} × {order.qty}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="font-title text-title-lg text-warm-gold tabular-nums">₹{order.total}</span>
                </div>
                <div className="md:col-span-3 flex flex-wrap gap-sm">
                  <StatusBadge status={order.status} />
                  {pay === 'Paid' ? (
                    <span role="status" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-approved text-on-status-approved">
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">payments</span>
                      <span className="font-label text-label-md">Paid</span>
                    </span>
                  ) : (
                    <span role="status" className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-unpaid text-on-status-unpaid">
                      <span className="material-symbols-outlined text-label-md" aria-hidden="true">cancel</span>
                      <span className="font-label text-label-md">Unpaid</span>
                    </span>
                  )}
                </div>
                <footer className="md:col-span-2 flex md:justify-end">
                  <button type="button" onClick={refreshOrders} className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-forest-surface-high text-on-forest-surface-high border border-forest-outline hover:bg-forest-sidebar">
                    <span className="font-label text-label-md">Refresh</span>
                  </button>
                </footer>
              </article>
            );
          })}
          {orders.length === 0 && <p className="font-body text-body-md text-on-forest-muted">No orders found in Google Sheets.</p>}
        </section>
      )}
    </main>
  );
}
