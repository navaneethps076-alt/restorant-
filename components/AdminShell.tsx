'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: 'dashboard', exact: true },
  { href: '/admin/orders', label: 'Orders', icon: 'shopping_cart', showBadge: true },
  { href: '/admin/food', label: 'Manage Food', icon: 'restaurant_menu' },
  { href: '/admin/stock', label: 'Stock', icon: 'inventory_2' },
  { href: '/admin/payments', label: 'Payments', icon: 'payments' },
];

interface AdminShellProps {
  title: string;
  subtitle: string;
  actionButton?: React.ReactNode;
  pendingCountOverride?: number;
  children: React.ReactNode;
}

export function AdminShell({ title, subtitle, actionButton, pendingCountOverride, children }: AdminShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState<number>(pendingCountOverride ?? 0);

  useEffect(() => {
    if (pendingCountOverride !== undefined) {
      setPendingCount(pendingCountOverride);
      return;
    }
    fetch('/api/gas?action=orders', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data)) {
          setPendingCount(data.filter((o: { status?: string }) => o.status === 'Pending').length);
        }
      })
      .catch(() => {});
  }, [pendingCountOverride, pathname]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-forest-ground text-on-forest-ground">
      <aside
        id="sidebar-nav"
        className={`${sidebarOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64' : 'hidden'} lg:static lg:flex lg:w-60 lg:shrink-0 flex-col justify-between bg-forest-sidebar border-r border-forest-outline min-h-screen overflow-hidden`}
      >
        <div className="flex flex-col gap-xl p-lg z-10">
          <div className="flex items-center justify-between px-sm">
            <Link href="/" className="flex items-center gap-sm">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface border border-forest-outline text-warm-gold shrink-0">
                <span className="material-symbols-outlined text-title-lg icon-filled" aria-hidden="true">local_cafe</span>
              </div>
              <div className="flex flex-col">
                <span className="font-headline text-headline-md text-warm-gold tracking-wide">LUVKO</span>
                <span className="font-label text-label-md text-on-forest-muted">Cafe &amp; Kitchen</span>
              </div>
            </Link>
            <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar" className="lg:hidden w-8 h-8 rounded-full bg-forest-surface text-on-forest-surface flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
            </button>
          </div>

          <nav aria-label="Main navigation" className="flex flex-col gap-xs">
            {ADMIN_NAV.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-md py-sm rounded-full transition-colors duration-state-change ease-state-change ${active ? 'bg-warm-gold text-on-warm-gold' : 'text-on-forest-sidebar hover:bg-forest-surface'}`}>
                  <span className="flex items-center gap-md">
                    <span className={`material-symbols-outlined text-title-lg ${active ? 'icon-filled' : ''}`} aria-hidden="true">{item.icon}</span>
                    <span className="font-label text-label-lg">{item.label}</span>
                  </span>
                  {item.showBadge && (
                    <span role="status" className={`inline-flex items-center justify-center min-w-[24px] h-6 px-sm rounded-full tabular-nums ${active ? 'bg-forest-sidebar text-warm-gold' : 'bg-warm-gold text-on-warm-gold'}`}>
                      <span className="font-label text-label-md">{pendingCount}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-md z-10">
          <div className="px-lg">
            <Link href="/" className="flex items-center gap-md px-md py-sm rounded-full text-on-forest-muted hover:bg-forest-surface hover:text-on-forest-surface transition-colors">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">logout</span>
              <span className="font-label text-label-lg">Storefront</span>
            </Link>
          </div>
          <div className="relative h-28 w-full overflow-hidden">
            <img src="/images/coffee-beans-sidebar.png" alt="Roasted coffee beans" className="w-full h-full object-cover opacity-80" />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-forest-sidebar/40 to-forest-sidebar" />
          </div>
        </div>
      </aside>

      {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="lg:hidden fixed inset-0 bg-dark-scrim/70 z-40" />}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-md px-lg lg:px-xl py-lg border-b border-forest-outline bg-forest-ground">
          <div className="flex items-center gap-md">
            <button id="mobile-menu-btn" type="button" onClick={() => setSidebarOpen((v) => !v)} aria-label="Toggle navigation menu" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>
            </button>
            <div className="flex flex-col">
              <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-forest-ground">{title}</h1>
              <span className="font-body text-body-md text-on-forest-muted">{subtitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-md">
            {actionButton}
            <Link href="/admin/orders" aria-label="View pending order alerts" className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-forest-surface text-on-forest-surface border border-forest-outline hover:border-warm-gold">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">notifications</span>
              {pendingCount > 0 && <span role="status" aria-label="Pending order alerts" className="absolute top-2 right-2 inline-block w-2 h-2 rounded-full bg-warm-gold" />}
            </Link>
            <div className="flex items-center gap-sm pl-xs pr-md py-xs rounded-full bg-forest-surface border border-forest-outline">
              <div className="w-8 h-8 rounded-full bg-forest-surface-high border border-warm-gold text-warm-gold font-label text-label-md flex items-center justify-center">AD</div>
              <span className="font-label text-label-md text-on-forest-surface hidden sm:inline">Admin</span>
            </div>
          </div>
        </header>
        <main className="flex-1 flex flex-col gap-lg p-lg lg:p-xl max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
