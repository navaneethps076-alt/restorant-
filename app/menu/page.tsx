import React from 'react';
import { getGasItems } from '@/lib/gas';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { MenuClient } from '@/components/MenuClient';

export const dynamic = 'force-dynamic';

export default async function MenuPage() {
  let items: { id: string; name: string; price: number; stock: number; image: string }[] = [];
  let error: string | null = null;
  try {
    items = await getGasItems();
  } catch (e) {
    error = e instanceof Error ? e.message : 'Failed to load items';
  }

  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      {error ? (
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-lg lg:px-xl py-xl">
          <div className="rounded-xl bg-forest-surface border border-forest-outline p-lg text-dark-error font-body text-body-md">
            Failed to load items from Google Sheets: {error}
          </div>
        </main>
      ) : (
        <MenuClient items={items} />
      )}
      <StoreFooter />
    </div>
  );
}
