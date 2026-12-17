import { NextRequest, NextResponse } from 'next/server';
import { getDb, slugify } from '@/lib/db';
import type { MenuCategory, MenuItem } from '@/lib/types';

const CATEGORY_LABELS: Record<MenuCategory, string> = {
  coffee: 'Artisanal Coffee',
  bakery: 'Bakery',
  mains: 'Bistro Mains',
  desserts: 'Desserts',
};

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search')?.trim().toLowerCase();
    const signature = searchParams.get('signature');

    let query = 'SELECT * FROM menu_items WHERE 1=1';
    const params: (string | number)[] = [];

    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }
    if (signature === '1') {
      query += ' AND is_signature = 1';
    }
    if (search) {
      query += ' AND (LOWER(name) LIKE ? OR LOWER(description) LIKE ? OR LOWER(category_label) LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    query += ' ORDER BY id ASC';
    const items = db.prepare(query).all(...params) as unknown as MenuItem[];
    return NextResponse.json({ items });
  } catch (err) {
    console.error('GET /api/menu error:', err);
    return NextResponse.json({ error: 'Failed to load menu' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const name = String(body.name ?? '').trim();
    const category = (String(body.category ?? 'coffee').trim() as MenuCategory);
    const price = Number(body.price);
    const description = String(body.description ?? '').trim();
    const longDescription = String(body.long_description ?? description).trim();
    const imageUrl = String(body.image_url ?? '').trim() || '/images/artisan-flat-white.png';
    const prepTime = String(body.prep_time ?? '10 mins').trim();
    const serving = String(body.serving ?? '250 g').trim();
    const stockQty = Math.max(0, Number(body.stock_qty ?? 20));
    const minStock = Math.max(0, Number(body.min_stock ?? 8));
    const isSignature = body.is_signature ? 1 : 0;

    if (!name || !Number.isFinite(price) || price <= 0 || !description) {
      return NextResponse.json({ error: 'Name, valid price, and description are required' }, { status: 400 });
    }
    if (!CATEGORY_LABELS[category]) {
      return NextResponse.json({ error: 'Invalid category' }, { status: 400 });
    }

    let slug = slugify(name) || `item-${Date.now()}`;
    const existing = db.prepare('SELECT id FROM menu_items WHERE slug = ?').get(slug);
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const result = db.prepare(`
      INSERT INTO menu_items (
        slug, name, category, category_label, price, description, long_description,
        image_url, prep_time, rating, serving, stock_qty, min_stock, is_signature, is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 4.9, ?, ?, ?, ?, ?)
    `).run(
      slug,
      name,
      category,
      CATEGORY_LABELS[category],
      Math.round(price),
      description,
      longDescription,
      imageUrl,
      prepTime,
      serving,
      stockQty,
      minStock,
      isSignature,
      stockQty > 0 ? 1 : 0
    );

    const created = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(result.lastInsertRowid) as unknown as MenuItem;
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/menu error:', err);
    return NextResponse.json({ error: 'Failed to create food item' }, { status: 500 });
  }
}
