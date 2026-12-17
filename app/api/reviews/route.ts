import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import type { Review } from '@/lib/types';

const DEFAULT_AVATAR = '/images/artisan-flat-white.png';

export async function GET() {
  try {
    const db = getDb();
    const reviews = db.prepare('SELECT * FROM reviews ORDER BY id DESC').all() as unknown as Review[];
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    return NextResponse.json({ error: 'Failed to load reviews' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = getDb();
    const body = await req.json();

    const guestName = String(body.guest_name ?? 'Luvko Guest').trim() || 'Luvko Guest';
    const itemName = String(body.item_name ?? 'Artisanal Selection').trim() || 'Artisanal Selection';
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating ?? 5))));
    const comment = String(body.comment ?? '').trim();

    if (!comment) {
      return NextResponse.json({ error: 'Review comment is required' }, { status: 400 });
    }

    const res = db.prepare(`
      INSERT INTO reviews (guest_name, item_name, rating, comment, avatar_url, verified)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(guestName, itemName, rating, comment, DEFAULT_AVATAR);

    const created = db.prepare('SELECT * FROM reviews WHERE id = ?').get(res.lastInsertRowid) as unknown as Review;
    return NextResponse.json({ review: created }, { status: 201 });
  } catch (err) {
    console.error('POST /api/reviews error:', err);
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 });
  }
}
