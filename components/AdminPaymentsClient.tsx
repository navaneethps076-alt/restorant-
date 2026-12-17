'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';

type GasOrder = { id: string; itemId: string; itemName?: string; qty: number; total: number; status: string; payment?: string; paymentStatus?: string };

async function apiGetOrders(): Promise<GasOrder[]> {
  const res = await fetch('/api/gas?action=orders', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || data?.success === false) throw new Error(data?.message || 'Failed to load orders');
  return Array.isArray(data) ? data : [];
}
async function apiPost(payload: Record<string, unknown>) {
  const res = await fetch('/api/gas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json();
  if (!res.ok || data?.success === false) throw new Error(data?.message || 'Request failed');
  return data;
}

export function AdminPaymentsClient() {
  const [orders, setOrders] = useState<GasOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try { setOrders(await apiGetOrders()); }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load payments'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const norm = (o: GasOrder) => (o.paymentStatus || o.payment || 'Unpaid') as 'Paid' | 'Unpaid';

  const metrics = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'Rejected');
    const collected = active.filter((o) => norm(o) === 'Paid').reduce((a, o) => a + Number(o.total || 0), 0);
    const pendingAmt = active.filter((o) => norm(o) === 'Unpaid').reduce((a, o) => a + Number(o.total || 0), 0);
    const paidCount = active.filter((o) => norm(o) === 'Paid').length;
    const unpaidCount = active.filter((o) => norm(o) === 'Unpaid').length;
    return { collected, pendingAmt, paidCount, unpaidCount };
  }, [orders]);

  const visible = useMemo(() => (filter === 'all' ? orders : orders.filter((o) => norm(o) === filter)), [orders, filter]);

  async function togglePayment(order: GasOrder) {
    setBusyId(order.id); setError(null); setNotice(null);
    const next = norm(order) === 'Paid' ? 'Unpaid' : 'Paid';
    try {
      const r = await apiPost({ action: 'updatePayment', orderId: order.id, paymentStatus: next });
      setNotice(r?.message || `Payment updated to ${next}.`);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : 'Failed to update payment'); }
    finally { setBusyId(null); }
  }

  return (
    <AdminShell title="Payments & Ledger" subtitle="Track paid and unpaid orders from Google Sheets">
      {notice && <p className="font-body text-body-md text-warm-gold">{notice}</p>}
      {error && <p className="font-body text-body-md text-dark-error">{error}</p>}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Collected Revenue</span>
          <span className="font-headline text-headline-lg text-warm-gold tabular-nums">₹{metrics.collected.toLocaleString('en-IN')}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Pending Settlement</span>
          <span className="font-headline text-headline-lg text-burnt-orange tabular-nums">₹{metrics.pendingAmt.toLocaleString('en-IN')}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Paid Transactions</span>
          <span className="font-headline text-headline-lg text-on-forest-ground tabular-nums">{metrics.paidCount}</span>
        </div>
        <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-xs">
          <span className="font-label text-label-md text-on-forest-muted">Unpaid Orders</span>
          <span className="font-headline text-headline-lg text-status-unpaid tabular-nums">{metrics.unpaidCount}</span>
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-sm">
        {(['all', 'Paid', 'Unpaid'] as const).map((tab) => (
          <button key={tab} type="button" onClick={() => setFilter(tab)}
            className={filter === tab
              ? 'px-md py-xs rounded-full bg-burnt-orange text-on-burnt-orange font-label text-label-md'
              : 'px-md py-xs rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md'}>
            {tab === 'all' ? 'All Transactions' : tab}
          </button>
        ))}
        <button type="button" onClick={load} className="ml-auto px-md py-xs rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md">Refresh</button>
      </section>

      {loading ? <p className="font-body text-body-md text-on-forest-muted">Loading payments from Google Sheets...</p> : (
        <section aria-label="Payment transactions" className="flex flex-col gap-md">
          {visible.map((order) => {
            const pay = norm(order);
            return (
              <article key={order.id} className="grid grid-cols-1 lg:grid-cols-12 items-center gap-md p-lg rounded-xl bg-forest-surface border border-forest-outline">
                <div className="lg:col-span-4 flex flex-col gap-xs">
                  <div className="flex items-center gap-sm">
                    <span className="font-title text-title-md text-on-forest-surface">{order.id}</span>
                    <span className="font-body text-body-md text-on-forest-muted">· {order.itemName || order.itemId}</span>
                  </div>
                  <span className="font-mono text-mono-md text-on-forest-muted">Qty {order.qty} · {order.status}</span>
                </div>
                <div className="lg:col-span-3 flex flex-col">
                  <span className="font-title text-title-lg text-warm-gold tabular-nums">₹{order.total}</span>
                  <span className="font-body text-body-md text-on-forest-muted tabular-nums">Item: {order.itemId}</span>
                </div>
                <div className="lg:col-span-2">
                  {pay === 'Paid' ? (
                    <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-approved text-on-status-approved font-label text-label-md">Paid</span>
                  ) : (
                    <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-status-unpaid text-on-status-unpaid font-label text-label-md">Unpaid</span>
                  )}
                </div>
                <div className="lg:col-span-3 flex lg:justify-end">
                  <button type="button" disabled={busyId === order.id} onClick={() => togglePayment(order)}
                    className={`px-lg py-sm rounded-full font-label text-label-md ${pay === 'Unpaid' ? 'bg-warm-gold text-on-warm-gold hover:opacity-90' : 'bg-forest-surface-high text-on-forest-surface border border-forest-outline hover:bg-forest-sidebar'}`}>
                    {pay === 'Unpaid' ? 'Mark Paid' : 'Mark Unpaid'}
                  </button>
                </div>
              </article>
            );
          })}
          {visible.length === 0 && <p className="font-body text-body-md text-on-forest-muted">No transactions found.</p>}
        </section>
      )}
    </AdminShell>
  );
}
