import React from 'react';
import Link from 'next/link';
import { getGasItems } from '@/lib/gas';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let items: { id: string; name: string; price: number; stock: number; image: string }[] = [];
  try { items = await getGasItems(); } catch { items = []; }
  const featured = items.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      <main className="flex-1 flex flex-col gap-2xl max-w-[1440px] w-full mx-auto px-lg lg:px-xl py-xl">
        <section aria-label="Featured luxury cafe experience" className="relative rounded-xl overflow-hidden border border-forest-outline bg-forest-surface min-h-[380px] flex items-center">
          <img src="/images/hero-lounge.png" alt="Luvko artisanal espresso and butter croissant on dark marble" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-ground via-forest-ground/90 to-forest-ground/80 md:to-transparent" />
          <div className="relative z-10 max-w-xl p-xl flex flex-col gap-md">
            <span className="font-label text-label-md text-warm-gold tracking-widest">SINGLE-ORIGIN ROASTERY · EST. 2026</span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-forest-ground text-balance">Crafted Slowly. Served with Quiet Luxury.</h1>
            <p className="font-body text-body-lg text-on-forest-muted text-pretty">Small-batch espresso, laminated French butter pastries, and chef-plated bistro plates prepared fresh to order.</p>
            <div className="flex flex-wrap items-center gap-md pt-sm">
              <Link href="/menu" className="inline-flex items-center gap-sm px-lg py-sm rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 transition-colors duration-state-change ease-state-change">
                <span className="font-label text-label-lg">Explore Menu</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </Link>
              <Link href="/orders" className="inline-flex items-center gap-xs px-lg py-sm rounded-full bg-forest-surface/90 text-on-forest-surface border border-forest-outline hover:bg-forest-surface-high transition-colors duration-state-change ease-state-change">
                <span className="font-label text-label-lg">View Orders</span>
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Signature menu items" className="flex flex-col gap-lg">
          <div className="flex flex-wrap items-end justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-md text-warm-gold">FROM GOOGLE SHEETS</span>
              <h2 className="font-headline text-headline-lg text-on-forest-ground">Menu Highlights</h2>
            </div>
            <Link href="/menu" className="font-label text-label-md text-warm-gold hover:underline inline-flex items-center gap-xs">
              View Full Menu <span className="material-symbols-outlined text-body-md" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md items-stretch">
            {featured.map((item) => (
              <article key={item.id} className="h-full flex flex-col justify-between rounded-xl bg-forest-surface border border-forest-outline overflow-hidden text-on-forest-surface">
                <Link href={`/menu/${encodeURIComponent(item.id)}`} className="block overflow-hidden">
                  <img src={item.image || '/images/artisan-flat-white.png'} alt={item.name} className="w-full h-48 object-cover hover:scale-105 transition-transform duration-surface-enter" />
                </Link>
                <div className="p-md flex flex-col gap-sm flex-1 justify-between">
                  <div className="flex items-center justify-between gap-sm">
                    <Link href={`/menu/${encodeURIComponent(item.id)}`} className="hover:text-warm-gold transition-colors">
                      <h3 className="font-title text-title-md text-on-forest-surface">{item.name}</h3>
                    </Link>
                    <span className="font-title text-title-md text-warm-gold tabular-nums shrink-0">₹{item.price}</span>
                  </div>
                  <p className="font-body text-body-md text-on-forest-muted">Stock: {item.stock} · ID: {item.id}</p>
                  <Link href={`/menu/${encodeURIComponent(item.id)}`} className="w-full inline-flex items-center justify-center gap-xs py-sm px-md rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 font-label text-label-md">
                    View Item
                  </Link>
                </div>
              </article>
            ))}
            {featured.length === 0 && (
              <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg text-on-forest-muted font-body text-body-md">Menu will appear here once items load from Google Sheets.</div>
            )}
          </div>
        </section>
      </main>
      <StoreFooter />
    </div>
  );
}
