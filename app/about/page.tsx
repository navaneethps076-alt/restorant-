import React from 'react';
import { StoreHeader } from '@/components/StoreHeader';
import { StoreFooter } from '@/components/StoreFooter';
import { AboutClient } from '@/components/AboutClient';

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-forest-ground">
      <StoreHeader />
      <AboutClient />
      <StoreFooter />
    </div>
  );
}
