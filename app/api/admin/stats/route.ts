import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { MenuItem, Order, OrderItem } from '@/lib/types';

export async function GET() {
  try {
    const db = getDb();

    const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as unknown as Omit<Order, 'items'>[];
    const items = db.prepare('SELECT * FROM order_items ORDER BY id ASC').all() as unknown as OrderItem[];
    const menuItems = db.prepare('SELECT * FROM menu_items ORDER BY id ASC').all() as unknown as MenuItem[];
    const reviewAgg = db.prepare('SELECT COUNT(*) as count, COALESCE(AVG(rating), 4.9) as avg_rating FROM reviews').get() as {
      count: number;
      avg_rating: number;
    };

    const itemsByOrder = new Map<number, OrderItem[]>();
    for (const item of items) {
      const arr = itemsByOrder.get(item.order_id) ?? [];
      arr.push(item);
      itemsByOrder.set(item.order_id, arr);
    }

    const fullOrders: Order[] = orders.map((o) => ({
      ...o,
      items: itemsByOrder.get(o.id) ?? [],
    }));

    const paidRevenue = orders
      .filter((o) => o.payment_status === 'paid' && o.status !== 'rejected')
      .reduce((acc, o) => acc + o.total, 0);

    const unpaidTotal = orders
      .filter((o) => o.payment_status === 'unpaid' && o.status !== 'rejected')
      .reduce((acc, o) => acc + o.total, 0);

    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    const approvedCount = orders.filter((o) => o.status === 'approved').length;
    const completedCount = orders.filter((o) => o.status === 'completed').length;

    const lowStockItems = menuItems.filter((m) => m.stock_qty <= m.min_stock);

    const categoryStats = db
      .prepare(`
        SELECT m.category_label as label,
               COALESCE(SUM(oi.unit_price * oi.quantity), 0) as revenue,
               COALESCE(SUM(oi.quantity), 0) as units
        FROM menu_items m
        LEFT JOIN order_items oi ON oi.menu_item_id = m.id
        GROUP BY m.category_label
        ORDER BY revenue DESC
      `)
      .all() as { label: string; revenue: number; units: number }[];

    return NextResponse.json({
      kpis: {
        paidRevenue,
        unpaidTotal,
        totalOrders: orders.length,
        pendingCount,
        approvedCount,
        completedCount,
        lowStockCount: lowStockItems.length,
        menuItemCount: menuItems.length,
        reviewCount: reviewAgg.count,
        avgRating: Number(reviewAgg.avg_rating.toFixed(1)),
      },
      lowStockItems,
      recentOrders: fullOrders.slice(0, 5),
      categoryStats,
    });
  } catch (err) {
    console.error('GET /api/admin/stats error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard stats' }, { status: 500 });
  }
}
