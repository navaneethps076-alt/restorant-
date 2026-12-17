import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { MenuItem, Order, OrderItem } from '@/lib/types';

export async function GET() {
  try {
    const db = getDb();
    const orderRows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as unknown as Omit<Order, 'items'>[];
    const itemRows = db.prepare('SELECT * FROM order_items ORDER BY id ASC').all() as unknown as OrderItem[];

    const itemsByOrder = new Map<number, OrderItem[]>();
    for (const item of itemRows) {
      const list = itemsByOrder.get(item.order_id) ?? [];
      list.push(item);
      itemsByOrder.set(item.order_id, list);
    }

    const orders: Order[] = orderRows.map((o) => ({
      ...o,
      items: itemsByOrder.get(o.id) ?? [],
    }));

    return NextResponse.json({ orders });
  } catch (err) {
    console.error('GET /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to load orders' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const customerName = String(body.customer_name ?? '').trim();
    const customerPhone = String(body.customer_phone ?? '').trim();
    const deliveryAddress = String(body.delivery_address ?? '').trim();
    const paymentMethod = String(body.payment_method ?? 'UPI / QR Pay').trim();
    const requestedItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !customerPhone || !deliveryAddress || requestedItems.length === 0) {
      return NextResponse.json(
        { error: 'Customer details and at least one item are required' },
        { status: 400 }
      );
    }

    const verifiedLines: {
      menuItem: MenuItem;
      quantity: number;
    }[] = [];

    for (const entry of requestedItems) {
      const menuItemId = Number(entry.menuItemId ?? entry.id);
      const qty = Math.max(1, Math.round(Number(entry.quantity ?? 1)));
      const menuItem = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(menuItemId) as unknown as MenuItem | undefined;
      if (!menuItem) {
        return NextResponse.json({ error: `Menu item #${menuItemId} not found` }, { status: 400 });
      }
      verifiedLines.push({ menuItem, quantity: qty });
    }

    const subtotal = verifiedLines.reduce((acc, l) => acc + l.menuItem.price * l.quantity, 0);
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + tax;
    const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'unpaid' : 'paid';

    const maxRow = db.prepare('SELECT COALESCE(MAX(order_number), 100) as max_num FROM orders').get() as { max_num: number };
    const nextOrderNumber = maxRow.max_num + 1;

    db.exec('BEGIN');
    try {
      const orderRes = db.prepare(`
        INSERT INTO orders (
          order_number, customer_name, customer_phone, delivery_address,
          payment_method, status, payment_status, subtotal, tax, total, created_at
        ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)
      `).run(
        nextOrderNumber,
        customerName,
        customerPhone,
        deliveryAddress,
        paymentMethod,
        paymentStatus,
        subtotal,
        tax,
        total,
        new Date().toISOString()
      );

      const orderId = Number(orderRes.lastInsertRowid);
      const insertItemStmt = db.prepare(`
        INSERT INTO order_items (order_id, menu_item_id, item_name, item_image, unit_price, quantity)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      const decStockStmt = db.prepare(`
        UPDATE menu_items
        SET stock_qty = MAX(0, stock_qty - ?),
            is_available = CASE WHEN MAX(0, stock_qty - ?) > 0 THEN 1 ELSE 0 END
        WHERE id = ?
      `);

      for (const line of verifiedLines) {
        insertItemStmt.run(
          orderId,
          line.menuItem.id,
          line.menuItem.name,
          line.menuItem.image_url,
          line.menuItem.price,
          line.quantity
        );
        decStockStmt.run(line.quantity, line.quantity, line.menuItem.id);
      }

      db.exec('COMMIT');

      const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as unknown as Omit<Order, 'items'>;
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId) as unknown as OrderItem[];

      return NextResponse.json({ order: { ...createdOrder, items } }, { status: 201 });
    } catch (innerErr) {
      db.exec('ROLLBACK');
      throw innerErr;
    }
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}
