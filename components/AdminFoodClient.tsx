'use client';

import React, { useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';

type GasItem = { id: string; name: string; price: number; stock: number; image: string };

interface FoodFormState {
  name: string;
  price: string;
  stock: string;
  image: string;
}

const EMPTY_FORM: FoodFormState = { name: '', price: '', stock: '', image: '' };

async function apiGetItems(): Promise<GasItem[]> {
  const res = await fetch('/api/gas?action=items', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || (data && data.success === false)) throw new Error(data?.message || 'Failed to load items');
  return Array.isArray(data) ? data : [];
}

export function AdminFoodClient() {
  const [items, setItems] = useState<GasItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FoodFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function loadItems() {
    setLoading(true);
    setError(null);
    try {
      setItems(await apiGetItems());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadItems(); }, []);

  function openCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setNotice(null);
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        action: 'addItem',
        name: form.name.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        image: form.image.trim(),
      };
      if (!payload.name) throw new Error('Item name is required');
      if (!Number.isFinite(payload.price) || payload.price < 0) throw new Error('Enter a valid price');
      if (!Number.isInteger(payload.stock) || payload.stock < 0) throw new Error('Enter a valid stock quantity');

      const res = await fetch('/api/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || data?.success === false) throw new Error(data?.message || 'Failed to add item');
      setModalOpen(false);
      setNotice(`Item added (${data.itemId || 'saved'}).`);
      await loadItems();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save item');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Manage Food"
      subtitle="Add items and view live stock from Google Sheets"
      actionButton={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-sm h-10 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
          <span className="font-label text-label-lg">Add Food Item</span>
        </button>
      }
    >
      {notice && <p className="font-body text-body-md text-warm-gold">{notice}</p>}
      {error && !modalOpen && <p className="font-body text-body-md text-dark-error">{error}</p>}
      {loading ? (
        <p className="font-body text-body-md text-on-forest-muted">Loading items from Google Sheets...</p>
      ) : (
        <section aria-label="Food catalog" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md items-stretch">
          {items.map((item) => (
            <article
              key={item.id}
              className="h-full flex flex-col justify-between rounded-xl bg-forest-surface border border-forest-outline overflow-hidden text-on-forest-surface"
            >
              <img
                src={item.image || '/images/artisan-flat-white.png'}
                alt={item.name}
                className="w-full h-44 object-cover"
              />
              <div className="p-lg flex flex-col gap-md flex-1 justify-between">
                <div className="flex items-start justify-between gap-sm">
                  <div className="flex flex-col">
                    <span className="font-mono text-mono-md text-on-forest-muted">{item.id}</span>
                    <h2 className="font-title text-title-lg text-on-forest-surface">{item.name}</h2>
                    <span className="font-body text-body-md text-on-forest-muted">Stock: {item.stock}</span>
                  </div>
                  <span className="font-headline text-headline-md text-warm-gold tabular-nums shrink-0">₹{item.price}</span>
                </div>
                <p className="font-body text-body-md text-on-forest-muted">
                  {item.stock > 0 ? 'Available in Google Sheets inventory.' : 'Out of stock.'}
                </p>
              </div>
            </article>
          ))}
          {items.length === 0 && (
            <p className="font-body text-body-md text-on-forest-muted">No items found in Google Sheets.</p>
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
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-warm-gold">Add New Food Item</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full bg-forest-surface-high border border-forest-outline flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
              </button>
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-forest-muted">Item Name</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
              />
            </label>

            <div className="grid grid-cols-2 gap-sm">
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-forest-muted">Price (₹)</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
                />
              </label>
              <label className="flex flex-col gap-xs">
                <span className="font-label text-label-md text-on-forest-muted">Stock Qty</span>
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
                />
              </label>
            </div>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-on-forest-muted">Image URL</span>
              <input
                type="url"
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
                className="rounded-lg bg-forest-sidebar border border-forest-outline text-on-forest-surface px-md py-sm font-body text-body-md focus:border-warm-gold focus:ring-0"
              />
            </label>

            {error && <p className="font-body text-body-md text-dark-error">{error}</p>}

            <div className="flex justify-end gap-sm pt-sm">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-lg py-sm rounded-full bg-forest-surface-high border border-forest-outline font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-xl py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-lg hover:opacity-90"
              >
                {saving ? 'Saving...' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
