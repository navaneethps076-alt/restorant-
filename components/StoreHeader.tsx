'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/components/CartContext';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/orders', label: 'My Orders' },
  { href: '/about', label: 'About & Contact' },
];

export function StoreHeader() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="border-b border-forest-outline bg-forest-sidebar sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-lg lg:px-xl py-md flex items-center justify-between gap-md">
        <Link href="/" className="flex items-center gap-sm group shrink-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface border border-forest-outline text-warm-gold shrink-0 group-hover:border-warm-gold transition-colors duration-state-change ease-state-change">
            <span className="material-symbols-outlined text-title-lg icon-filled" aria-hidden="true">
              local_cafe
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-md text-warm-gold tracking-wide leading-tight">
              LUVKO
            </span>
            <span className="font-label text-label-md text-on-forest-muted whitespace-nowrap">
              Artisanal Cafe &amp; Kitchen
            </span>
          </div>
        </Link>

        <nav aria-label="Storefront navigation" className="hidden lg:flex items-center gap-lg whitespace-nowrap">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ease-state-change ${
                  active
                    ? 'text-warm-gold'
                    : 'text-on-forest-surface hover:text-warm-gold'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className="font-label text-label-md px-md py-xs rounded-full border border-forest-outline text-on-forest-muted hover:text-warm-gold hover:border-warm-gold whitespace-nowrap transition-colors duration-state-change ease-state-change"
          >
            Admin Portal
          </Link>
        </nav>

        <div className="flex items-center gap-sm sm:gap-md shrink-0">
          <Link
            href="/cart"
            className="inline-flex items-center gap-xs h-10 px-md rounded-full bg-forest-surface-high text-on-forest-surface-high border border-forest-outline hover:bg-forest-sidebar whitespace-nowrap transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-md text-warm-gold" aria-hidden="true">
              shopping_bag
            </span>
            <span className="font-label text-label-md tabular-nums">
              Cart ({totalCount})
            </span>
          </Link>

          <Link
            href="/menu"
            className="hidden sm:inline-flex items-center justify-center h-10 px-lg rounded-full bg-warm-gold text-on-warm-gold hover:opacity-90 whitespace-nowrap transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">Order Now</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile storefront navigation"
          className="lg:hidden border-t border-forest-outline px-lg py-md flex flex-col gap-sm bg-forest-sidebar"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`font-label text-label-lg py-xs ${
                  active ? 'text-warm-gold' : 'text-on-forest-surface'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            onClick={() => setMobileOpen(false)}
            className="font-label text-label-md text-on-forest-muted py-xs"
          >
            Admin Portal →
          </Link>
        </nav>
      )}
    </header>
  );
}
