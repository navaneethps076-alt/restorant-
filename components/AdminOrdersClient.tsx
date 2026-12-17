'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';

type GasItem = { id: string; name: string; price: number; stock: number; image: string };
type GasOrder = {
  id: string; itemId: string; itemName?: string; qty: number; total: number;
  status: string; payment?: string; paymentStatus?: string;
};

const STATUS_TABS = [
  { id: 'all', label: 'All Orders' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Approved', label: 'Approved' },
  { id: 'Rejected', label: 'Rejected' },
] as const;

type TabId = typeof STATUS_TABS[number]['id'];

async function apiGet<T>(action: 'items' | 'orders'): Promise<T> {
  const res = await fetch(`/api/gas?action=${action}`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || (data && data.success === false)) throw new Error(data?.message || `Failed to load ${action}`);
  return data as T;
}

async function apiPost(payload: Record<string, unknown>) {
  const res = await fetch('/api/gas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || data?.success === false) throw new Error(data?.message || 'Request failed');
  return data;
}

export function AdminOrdersClient() {
  const [orders, setOrders] = useState<GasOrder[]>([]);
  const [items, setItems] = useState<GasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [filter, setFilter] = useState<TabId>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [selectedItemId, setSelectedItemId] = useState('');
  const [qty, setQty] = useState(1);
  const [creating, setCreating] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError(null);
    try {
      const [o, i] = await Promise.all([apiGet<GasOrder[]>('orders'), apiGet<GasItem[]>('items')]);
      setOrders(Array.isArray(o) ? o : []);
      const itemList = Array.isArray(i) ? i : [];
      setItems(itemList);
      if (!selectedItemId && itemList[0]) setSelectedItemId(itemList[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  const pendingCount = useMemo(() => orders.filter((o) => o.status === 'Pending').length, [orders]);
  const filteredOrders = useMemo(
    () => (filter === 'all' ? orders : orders.filter((o) => o.status === filter)),
    [orders, filter]
  );

  async function updateStatus(orderId: string, status: 'Pending' | 'Approved' | 'Rejected') {
    setBusyId(orderId);
    setError(null);
    setNotice(null);
    try {
      const r = await apiPost({ action: 'updateOrder', orderId, status });
      setNotice(r?.message || `Order ${orderId} updated to ${status}.`);
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update order');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    const item = items.find((i) => i.id === selectedItemId);
    if (!item) { setError('Select an item'); return; }
    const q = Math.max(1, Math.round(qty));
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const total = Number(item.price) * q;
      const r = await apiPost({ action: 'addOrder', itemId: item.id, qty: q, total });
      setNotice(r?.message || `Order ${r?.orderId || ''} added.`);
      setModalOpen(false);
      setQty(1);
      await loadAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to add order');
    } finally {
      setCreating(false);
    }
  }

  return (
    <AdminShell
      title="Customer Orders"
      subtitle="Approve, reject, and track orders from Google Sheets"
      pendingCountOverride={pendingCount}
      actionButton={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-sm h-10 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          <span className="font-label text-label-lg">New Order</span>
        </button>
      }
    >
      {notice && <p className="font-body text-body-md text-warm-gold">{notice}</p>}
      {error && <p className="font-body text-body-md text-dark-error">{error}</p>}

      <section aria-label="Order status filters" className="flex flex-wrap items-center gap-sm">
        {STATUS_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={
                active
                  ? 'px-md py-xs rounded-full bg-burnt-orange text-on-burnt-orange font-label text-label-md'
                  : 'px-md py-xs rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md'
              }
            >
              {tab.label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={loadAll}
          className="ml-auto px-md py-xs rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high font-label text-label-md"
        >
          Refresh
        </button>
      </section>

      {loading ? (
        <p className="font-body text-body-md text-on-forest-muted">Loading orders from Google Sheets...</p>
      ) : (
        <section aria-label="Order queue" className="flex flex-col gap-md">
          {filteredOrders.map((order) => {
            const pay = (order.paymentStatus || order.payment || 'Unpaid');
            return (
              <article
                key={order.id}
                className="grid grid-cols-1 lg:grid-cols-12 items-center gap-md p-lg rounded-xl bg-forest-surface border border-forest-outline text-on-forest-surface"
              >
                <div className="lg:col-span-5 flex flex-col gap-xs">
                  <div className="flex flex-wrap items-center gap-sm">
                    <h2 className="font-title text-title-md text-on-forest-surface">
                      {order.id} · {order.itemName || order.itemId}
                    </h2>
                    <span className="font-mono text-mono-md text-warm-gold tabular-nums">₹{order.total}</span>
                  </div>
                  <p className="font-body text-body-md text-on-forest-muted">
                    Item ID: {order.itemId} · Qty: {order.qty}
                  </p>
                </div>

                <div className="lg:col-span-3 flex flex-wrap items-center gap-sm">
                  <span className={`inline-flex items-center gap-xs px-md py-xs rounded-full font-label text-label-md ${
                    order.status === 'Approved' ? 'bg-status-approved text-on-status-approved'
                      : order.status === 'Rejected' ? 'bg-status-unpaid text-on-status-unpaid'
                      : 'bg-status-pending text-on-status-pending'
                  }`}>
                    {order.status || 'Pending'}
                  </span>
                  <span className={`px-md py-xs rounded-full font-label text-label-md ${
                    pay === 'Paid' ? 'bg-forest-surface-high text-warm-gold border border-forest-outline' : 'bg-status-unpaid text-on-status-unpaid'
                  }`}>
                    {pay}
                  </span>
                </div>

                <footer className="lg:col-span-4 flex flex-wrap items-center lg:justify-end gap-sm">
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => updateStatus(order.id, 'Pending')}
                    className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-forest-surface-high text-on-forest-surface border border-forest-outline hover:bg-forest-sidebar font-label text-label-md"
                  >
                    Pending
                  </button>
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => updateStatus(order.id, 'Approved')}
                    className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 font-label text-label-md"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === order.id}
                    onClick={() => updateStatus(order.id, 'Rejected')}
                    className="inline-flex items-center gap-xs px-md py-sm rounded-full bg-status-unpaid text-on-status-unpaid hover:opacity-90 font-label text-label-md"
                  >
                    Reject
                  </button>
                </footer>
              </article>
            );
          })}
          {filteredOrders.length === 0 && (
            <p className="font-body text-body-md text-on-forest-muted">No orders found.</p>
          )}
        </section>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}
          className="fixed inset-0 z-50 flex items-center justify-center p-md bg-dark-scrim/70"
        >
          <form
            onSubmit={handleCreateOrder}
            className="w-full max-w-md rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-warm-gold">New Order</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="w-9 h-9 rounded-full bg-forest-surface-high border border-forest-outline flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-forest-muted">Item</span>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
              >
                {items.map((m) => (
                  <option key={m.id} value={m.id}>{m.id} · {m.name} (₹{m.price}, stock {m.stock})</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-forest-muted">Quantity</span>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
              />
            </label>

            <p className="font-body text-body-md text-on-forest-muted">
              Total: ₹{(() => { const it = items.find(i=>i.id===selectedItemId); return it ? Number(it.price) * Math.max(1, qty) : 0; })()}
            </p>

            <button
              type="submit"
              disabled={creating || items.length === 0}
              className="mt-sm w-full py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-lg hover:opacity-90"
            >
              {creating ? 'Creating...' : 'Create Order'}
            </button>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
