import React from 'react';
import { notFound } from 'next/navigation';
import { getGasItems } from '@/lib/gas';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { FoodDetailClient } from '@/components/FoodDetailClient';

export const dynamic = 'force-dynamic';

export default async function FoodDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const id = decodeURIComponent(slug);
  const items = await getGasItems();
  const item = items.find((i) => i.id === id);
  if (!item) notFound();

  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      <FoodDetailClient item={item} />
      <StoreFooter />
    </div>
  );
}
