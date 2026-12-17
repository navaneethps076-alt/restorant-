import React from 'react';
import { AdminLoginGate } from '@/components/AdminLoginGate';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLoginGate>{children}</AdminLoginGate>;
}
