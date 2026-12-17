import React from 'react';
import Link from 'next/link';

export function StoreFooter() {
  return (
    <footer className="border-t border-forest-outline bg-forest-sidebar py-lg px-lg lg:px-xl mt-auto">
      <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-md">
        <div className="flex items-center gap-md">
          <span className="font-headline text-headline-md text-warm-gold">LUVKO</span>
          <span className="font-body text-body-md text-on-forest-muted">
            Open Daily · 7:30 AM – 11:00 PM · Artisanal Cafe &amp; Kitchen
          </span>
        </div>
        <div className="flex items-center gap-lg font-label text-label-md text-on-forest-muted">
          <Link href="/menu" className="hover:text-warm-gold transition-colors">Menu</Link>
          <Link href="/orders" className="hover:text-warm-gold transition-colors">My Orders</Link>
          <Link href="/about" className="hover:text-warm-gold transition-colors">About &amp; Contact</Link>
          <Link href="/admin" className="hover:text-warm-gold transition-colors">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
