import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { MenuCategory, MenuItem } from '@/lib/types';

const CATEGORY_LABELS: Record<MenuCategory, string> = {
  coffee: 'Artisanal Coffee',
  bakery: 'Bakery',
  mains: 'Bistro Mains',
  desserts: 'Desserts',
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = getDb();
    const numericId = Number(id);
    const item = Number.isInteger(numericId) && numericId > 0
      ? (db.prepare('SELECT * FROM menu_items WHERE id = ?').get(numericId) as unknown as MenuItem | undefined)
      : (db.prepare('SELECT * FROM menu_items WHERE slug = ?').get(id) as unknown as MenuItem | undefined);

    if (!item) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    return NextResponse.json({ item });
  } catch (err) {
    console.error('GET /api/menu/[id] error:', err);
    return NextResponse.json({ error: 'Failed to load item' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'Invalid item id' }, { status: 400 });
    }

    const db = getDb();
    const current = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(numericId) as unknown as MenuItem | undefined;
    if (!current) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const body = await req.json();
    const nextCategory = (body.category ?? current.category) as MenuCategory;
    if (!CATEGORY_LABELS[nextCategory]) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
    }

    const nextName = body.name !== undefined ? String(body.name).trim() : current.name;
    const nextPrice = body.price !== undefined ? Math.max(1, Math.round(Number(body.price))) : current.price;
    const nextDesc = body.description !== undefined ? String(body.description).trim() : current.description;
    const nextLongDesc = body.long_description !== undefined ? String(body.long_description).trim() : current.long_description;
    const nextImg = body.image_url !== undefined ? String(body.image_url).trim() : current.image_url;
    const nextPrep = body.prep_time !== undefined ? String(body.prep_time).trim() : current.prep_time;
    const nextServing = body.serving !== undefined ? String(body.serving).trim() : current.serving;
    const nextStock = body.stock_qty !== undefined ? Math.max(0, Math.round(Number(body.stock_qty))) : current.stock_qty;
    const nextMinStock = body.min_stock !== undefined ? Math.max(0, Math.round(Number(body.min_stock))) : current.min_stock;
    const nextAvailable = body.is_available !== undefined ? (body.is_available ? 1 : 0) : (nextStock > 0 ? 1 : 0);
    const nextSignature = body.is_signature !== undefined ? (body.is_signature ? 1 : 0) : current.is_signature;

    db.prepare(`
      UPDATE menu_items
      SET name = ?, category = ?, category_label = ?, price = ?, description = ?, long_description = ?,
          image_url = ?, prep_time = ?, serving = ?, stock_qty = ?, min_stock = ?, is_available = ?, is_signature = ?
      WHERE id = ?
    `).run(
      nextName,
      nextCategory,
      CATEGORY_LABELS[nextCategory],
      nextPrice,
      nextDesc,
      nextLongDesc,
      nextImg,
      nextPrep,
      nextServing,
      nextStock,
      nextMinStock,
      nextAvailable,
      nextSignature,
      numericId
    );

    const updated = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(numericId) as unknown as MenuItem;
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error('PATCH /api/menu/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: 'Invalid item id' }, { status: 400 });
    }
    const db = getDb();
    const res = db.prepare('DELETE FROM menu_items WHERE id = ?').run(numericId);
    if (res.changes === 0) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error('DELETE /api/menu/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
