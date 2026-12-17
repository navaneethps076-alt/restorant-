'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AdminShell } from '@/components/AdminShell';

type GasItem = { id: string; name: string; price: number; stock: number; image: string };
type GasOrder = { id: string; itemId: string; itemName?: string; qty: number; total: number; status: string; payment?: string; paymentStatus?: string };

async function apiGet<T>(action: 'items' | 'orders'): Promise<T> {
  const res = await fetch(`/api/gas?action=${action}`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || data?.success === false) throw new Error(data?.message || `Failed to load ${action}`);
  return data as T;
}

export function AdminDashboardClient() {
  const [items, setItems] = useState<GasItem[]>([]);
  const [orders, setOrders] = useState<GasOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [i, o] = await Promise.all([apiGet<GasItem[]>('items'), apiGet<GasOrder[]>('orders')]);
      setItems(Array.isArray(i) ? i : []);
      setOrders(Array.isArray(o) ? o : []);
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to load dashboard'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const norm = (o: GasOrder) => (o.paymentStatus || o.payment || 'Unpaid');
    const active = orders.filter((o) => o.status !== 'Rejected');
    const paidRevenue = active.filter((o) => norm(o) === 'Paid').reduce((a, o) => a + Number(o.total || 0), 0);
    const unpaidTotal = active.filter((o) => norm(o) === 'Unpaid').reduce((a, o) => a + Number(o.total || 0), 0);
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const approvedCount = orders.filter((o) => o.status === 'Approved').length;
    const rejectedCount = orders.filter((o) => o.status === 'Rejected').length;
    const lowStockItems = items.filter((i) => Number(i.stock) <= 5);
    return { paidRevenue, unpaidTotal, pendingCount, approvedCount, rejectedCount, lowStockItems, totalOrders: orders.length, itemCount: items.length };
  }, [items, orders]);

  const recentOrders = orders.slice(0, 6);

  return (
    <AdminShell
      title="Executive Dashboard"
      subtitle="Live overview from Google Sheets (items & orders)"
      pendingCountOverride={stats.pendingCount}
      actionButton={
        <Link href="/admin/orders" className="inline-flex items-center justify-center gap-sm h-10 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">shopping_cart</span>
          <span className="font-label text-label-lg">Manage Queue</span>
        </Link>
      }
    >
      {error && <p className="font-body text-body-md text-dark-error">{error}</p>}
      {loading ? <p className="font-body text-body-md text-on-forest-muted">Loading dashboard from Google Sheets...</p> : (
        <>
          <section aria-label="Key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-md">
            <article className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-sm">
              <span className="font-label text-label-md text-on-forest-muted">Collected Revenue</span>
              <span className="font-headline text-headline-lg text-warm-gold tabular-nums">₹{stats.paidRevenue.toLocaleString('en-IN')}</span>
              <span className="font-body text-body-md text-on-forest-muted">₹{stats.unpaidTotal.toLocaleString('en-IN')} awaiting settlement</span>
            </article>
            <article className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-sm">
              <span className="font-label text-label-md text-on-forest-muted">Pending Orders</span>
              <span className="font-headline text-headline-lg text-on-forest-ground tabular-nums">{stats.pendingCount}</span>
              <span className="font-body text-body-md text-on-forest-muted">{stats.approvedCount} approved · {stats.rejectedCount} rejected</span>
            </article>
            <article className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-sm">
              <span className="font-label text-label-md text-on-forest-muted">Catalog</span>
              <span className="font-headline text-headline-lg text-on-forest-ground tabular-nums">{stats.itemCount}</span>
              <span className="font-body text-body-md text-on-forest-muted">Items in Google Sheets</span>
            </article>
            <article className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-sm">
              <span className="font-label text-label-md text-on-forest-muted">Low Stock Alerts</span>
              <span className="font-headline text-headline-lg text-on-forest-ground tabular-nums">{stats.lowStockItems.length}</span>
              <Link href="/admin/stock" className="font-label text-label-md text-warm-gold hover:underline">Review inventory →</Link>
            </article>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-lg items-start">
            <section className="lg:col-span-7 rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-forest-surface">Recent Orders</h2>
                <button onClick={load} className="font-label text-label-md text-warm-gold hover:underline">Refresh</button>
              </div>
              <div className="flex flex-col gap-sm">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex flex-wrap items-center justify-between gap-md p-md rounded-lg bg-forest-sidebar border border-forest-outline">
                    <div className="flex flex-col gap-xs">
                      <div className="flex items-center gap-sm">
                        <span className="font-title text-title-md text-on-forest-surface">{order.id} · {order.itemName || order.itemId}</span>
                        <span className="font-mono text-mono-md text-warm-gold tabular-nums">₹{order.total}</span>
                      </div>
                      <span className="font-body text-body-md text-on-forest-muted">Qty {order.qty} · {(order.paymentStatus || order.payment || 'Unpaid')}</span>
                    </div>
                    <span className={`px-md py-xs rounded-full font-label text-label-md ${
                      order.status === 'Approved' ? 'bg-status-approved text-on-status-approved'
                        : order.status === 'Rejected' ? 'bg-status-unpaid text-on-status-unpaid'
                        : 'bg-status-pending text-on-status-pending'}`}>
                      {order.status}
                    </span>
                  </div>
                ))}
                {recentOrders.length === 0 && <p className="font-body text-body-md text-on-forest-muted">No orders yet.</p>}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-forest-surface">Low Stock Watch</h2>
                <Link href="/admin/stock" className="font-label text-label-md text-warm-gold hover:underline">View Stock</Link>
              </div>
              {stats.lowStockItems.length === 0 ? (
                <p className="font-body text-body-md text-on-forest-muted">All items are above the low-stock threshold.</p>
              ) : (
                <div className="flex flex-col gap-sm">
                  {stats.lowStockItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-sm rounded-lg bg-forest-sidebar border border-forest-outline">
                      <span className="font-label text-label-md text-on-forest-surface">{item.name}</span>
                      <span className="px-md py-xs rounded-full bg-status-pending text-on-status-pending font-label text-label-md tabular-nums">{item.stock} left</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-sm border-t border-forest-outline flex items-center justify-between">
                <span className="font-body text-body-md text-on-forest-muted">Total orders</span>
                <span className="font-title text-title-md text-warm-gold tabular-nums">{stats.totalOrders}</span>
              </div>
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
