'use client';

import React from 'react';
import Link from 'next/link';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { useCart } from '@/components/CartContext';

export default function CartPage() {
  const { items, subtotal, tax, total, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />

      <main className="flex-1 flex flex-col gap-xl max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
        <div className="flex flex-wrap items-end justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <span className="font-label text-label-md text-warm-gold">YOUR SELECTION</span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground">
              Your Order Cart
            </h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="font-label text-label-md text-on-forest-muted hover:text-warm-gold"
            >
              Clear Cart
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <section className="rounded-xl bg-forest-surface border border-forest-outline p-2xl text-center flex flex-col items-center gap-md">
            <span className="material-symbols-outlined text-display-lg text-warm-gold" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-headline text-headline-md text-on-forest-surface">
              Your cart is currently empty
            </h2>
            <p className="font-body text-body-md text-on-forest-muted max-w-md">
              Explore our single-origin espressos, butter croissants, and chef-plated bistro dishes.
            </p>
            <Link
              href="/menu"
              className="mt-sm inline-flex items-center gap-sm px-xl py-sm rounded-full bg-warm-gold text-on-warm-gold font-label text-label-lg hover:opacity-90"
            >
              Browse Menu
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            {/* Cart Items */}
            <section aria-label="Cart items" className="lg:col-span-8 flex flex-col gap-md">
              {items.map((item) => (
                <article
                  key={item.menuItemId}
                  className="flex flex-wrap items-center justify-between gap-md p-md rounded-xl bg-forest-surface border border-forest-outline text-on-forest-surface"
                >
                  <div className="flex items-center gap-md">
                    <Link href={`/menu/${item.slug}`}>
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-20 h-20 rounded-lg object-cover border border-forest-outline"
                      />
                    </Link>
                    <div className="flex flex-col gap-xs">
                      <Link href={`/menu/${item.slug}`} className="hover:text-warm-gold">
                        <h2 className="font-title text-title-lg text-on-forest-surface">
                          {item.name}
                        </h2>
                      </Link>
                      <span className="font-body text-body-md text-on-forest-muted tabular-nums">
                        ₹{item.price} each
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-md sm:gap-lg">
                    <div className="inline-flex items-center gap-sm px-sm py-xs rounded-full bg-forest-sidebar border border-forest-outline">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => updateQuantity(item.menuItemId, -1)}
                        className="w-7 h-7 rounded-full bg-forest-surface-high text-on-forest-surface flex items-center justify-center hover:bg-forest-surface"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          remove
                        </span>
                      </button>
                      <span className="font-label text-label-lg tabular-nums w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name}`}
                        onClick={() => updateQuantity(item.menuItemId, 1)}
                        className="w-7 h-7 rounded-full bg-forest-surface-high text-on-forest-surface flex items-center justify-center hover:bg-forest-surface"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>

                    <span className="font-title text-title-lg text-warm-gold tabular-nums w-16 text-right">
                      ₹{item.price * item.quantity}
                    </span>

                    <button
                      type="button"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeItem(item.menuItemId)}
                      className="w-8 h-8 rounded-full text-on-forest-muted hover:text-status-unpaid flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </article>
              ))}
            </section>

            {/* Order Summary */}
            <aside className="lg:col-span-4 rounded-xl bg-forest-surface border border-forest-outline p-lg flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-forest-surface">
                Order Summary
              </h2>
              <div className="flex flex-col gap-sm pt-sm border-t border-forest-outline">
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-forest-muted">Subtotal</span>
                  <span className="font-title text-title-md text-on-forest-surface tabular-nums">
                    ₹{subtotal}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-body text-body-md text-on-forest-muted">
                    Taxes (5% GST)
                  </span>
                  <span className="font-title text-title-md text-on-forest-surface tabular-nums">
                    ₹{tax}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-md border-t border-forest-outline">
                  <span className="font-title text-title-lg text-on-forest-surface">Total</span>
                  <span className="font-headline text-headline-md text-warm-gold tabular-nums">
                    ₹{total}
                  </span>
                </div>
              </div>
              <Link
                href="/checkout"
                className="w-full inline-flex items-center justify-center gap-sm h-12 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90"
              >
                <span className="font-label text-label-lg">Proceed to Checkout</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </aside>
          </div>
        )}
      </main>

      <StoreFooter />
    </div>
  );
}
