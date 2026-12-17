import React from 'react';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { OrdersClient } from '@/components/OrdersClient';

export const dynamic = 'force-dynamic';

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ placed?: string }> }) {
  const { placed } = await searchParams;
  const placedOrderIds = placed ? placed.split(',').map((s) => s.trim()).filter(Boolean) : [];
  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      <OrdersClient placedOrderIds={placedOrderIds} />
      <StoreFooter />
    </div>
  );
}
