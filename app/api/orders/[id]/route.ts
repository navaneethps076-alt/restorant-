import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { Order, OrderItem, OrderStatus, PaymentStatus } from '@/lib/types';

const VALID_STATUSES: OrderStatus[] = ['pending', 'approved', 'completed', 'rejected'];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = ['paid', 'unpaid'];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'Invalid order id' }, { status: 400 });
    }

    const db = getDb();
    const current = db.prepare('SELECT * FROM orders WHERE id = ?').get(numericId) as unknown as Omit<Order, 'items'> | undefined;
    if (!current) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const body = await req.json();
    const nextStatus = (body.status ?? current.status) as OrderStatus;
    const nextPaymentStatus = (body.payment_status ?? current.payment_status) as PaymentStatus;

    if (!VALID_STATUSES.includes(nextStatus) || !VALID_PAYMENT_STATUSES.includes(nextPaymentStatus)) {
      return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
    }

    db.prepare('UPDATE orders SET status = ?, payment_status = ? WHERE id = ?').run(
      nextStatus,
      nextPaymentStatus,
      numericId
    );

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(numericId) as unknown as Omit<Order, 'items'>;
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(numericId) as unknown as OrderItem[];

    return NextResponse.json({ order: { ...updated, items } });
  } catch (err) {
    console.error('PATCH /api/orders/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
