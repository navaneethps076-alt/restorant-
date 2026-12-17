import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'luvko.db');

declare global {
  // eslint-disable-next-line no-var
  var __luvkoDb: DatabaseSync | undefined;
}

export function getDb(): DatabaseSync {
  if (!globalThis.__luvkoDb) {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const db = new DatabaseSync(DB_PATH);
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    initSchema(db);
    seedIfEmpty(db);
    globalThis.__luvkoDb = db;
  }
  return globalThis.__luvkoDb;
}

export function dbAll<T>(sql: string, ...params: (string | number | null)[]): T[] {
  const rows = getDb().prepare(sql).all(...(params as never[])) as Record<string, unknown>[];
  return rows.map((row) => ({ ...row }) as T);
}

export function dbGet<T>(sql: string, ...params: (string | number | null)[]): T | undefined {
  const row = getDb().prepare(sql).get(...(params as never[])) as Record<string, unknown> | undefined;
  return row ? ({ ...row } as T) : undefined;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      category_label TEXT NOT NULL,
      price INTEGER NOT NULL,
      description TEXT NOT NULL,
      long_description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      prep_time TEXT NOT NULL DEFAULT '10 mins',
      rating REAL NOT NULL DEFAULT 4.9,
      serving TEXT NOT NULL DEFAULT '250 g',
      stock_qty INTEGER NOT NULL DEFAULT 25,
      min_stock INTEGER NOT NULL DEFAULT 8,
      is_signature INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number INTEGER UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      delivery_address TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      subtotal INTEGER NOT NULL,
      tax INTEGER NOT NULL,
      total INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      menu_item_id INTEGER REFERENCES menu_items(id) ON DELETE SET NULL,
      item_name TEXT NOT NULL,
      item_image TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      item_name TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      comment TEXT NOT NULL,
      avatar_url TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const menuCountRow = db.prepare('SELECT COUNT(*) as cnt FROM menu_items').get() as { cnt: number };
  if (menuCountRow.cnt === 0) {
    const insertMenu = db.prepare(`
      INSERT INTO menu_items (
        slug, name, category, category_label, price, description, long_description,
        image_url, prep_time, rating, serving, stock_qty, min_stock, is_signature, is_available
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const items = [
      [
        'iced-caramel-latte',
        'Iced Caramel Latte',
        'coffee',
        'Artisanal Coffee',
        180,
        'Double ristretto over velvet cold milk and burnt sea-salt caramel.',
        'Extracted from our single-origin Chikmagalur estate roast, pulled as a double ristretto and poured over chilled micro-filtered milk with house-made burnt sea-salt caramel.',
        '/images/iced-caramel-latte.png',
        '5 mins',
        4.9,
        '320 ml',
        34,
        10,
        1,
        1,
      ],
      [
        'french-butter-croissant',
        'French Butter Croissant',
        'bakery',
        'Bakery',
        240,
        '27-layer cultured butter pastry baked golden every morning.',
        'Laminated over three days using Normandy-style cultured butter and stone-milled flour, yielding an airy honeycomb crumb and crisp amber crust fresh from our deck oven.',
        '/images/french-butter-croissant.png',
        '4 mins',
        4.9,
        '110 g',
        18,
        8,
        1,
        1,
      ],
      [
        'artisan-flat-white',
        'Artisan Flat White',
        'coffee',
        'Artisanal Coffee',
        210,
        'Single-origin Estate roast folded with silky micro-foam.',
        'Balanced double espresso shot with toasted hazelnut and dark cacao notes, finished with velvety steamed milk poured to a glossy micro-foam sheen.',
        '/images/artisan-flat-white.png',
        '5 mins',
        4.8,
        '220 ml',
        42,
        12,
        1,
        1,
      ],
      [
        'pesto-chicken-panini',
        'Pesto Chicken Panini',
        'mains',
        'Bistro Mains',
        320,
        'Herb-grilled chicken, basil pesto, and aged mozzarella on sourdough.',
        'Slow-fermented country sourdough pressed golden on the grill with roasted herb chicken, Genovese basil pesto, vine-ripened tomatoes, and melted fior di latte.',
        '/images/pesto-chicken-panini.png',
        '10 mins',
        4.9,
        '290 g',
        7,
        8,
        1,
        1,
      ],
      [
        'wild-mushroom-truffle-pasta',
        'Wild Mushroom Truffle Pasta',
        'mains',
        'Bistro Mains',
        460,
        'Hand-rolled tagliatelle tossed in black truffle cream and parmesan.',
        'Hand-rolled artisanal tagliatelle folded into a slow-simmered roasted wild mushroom and black truffle cream emulsion, finished with 24-month aged Parmigiano-Reggiano and fresh thyme.',
        '/images/wild-mushroom-truffle-pasta.png',
        '12 mins',
        4.9,
        '380 g',
        16,
        6,
        0,
        1,
      ],
      [
        'espresso-tiramisu',
        'Espresso Tiramisu',
        'desserts',
        'Desserts',
        290,
        'Ladyfingers soaked in house espresso layered with whipped mascarpone.',
        'Delicate savoiardi biscuits steeped in Luvko espresso and dark cocoa, layered under cloud-light Lombardy mascarpone sabayon and dusted with Valrhona cacao.',
        '/images/espresso-tiramisu.png',
        '6 mins',
        5.0,
        '190 g',
        5,
        8,
        0,
        1,
      ],
    ];

    for (const row of items) {
      insertMenu.run(...row);
    }
  }

  const orderCountRow = db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number };
  if (orderCountRow.cnt === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, delivery_address,
        payment_method, status, payment_status, subtotal, tax, total, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (order_id, menu_item_id, item_name, item_image, unit_price, quantity)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const getMenuId = (slug: string) => {
      const r = db.prepare('SELECT id, image_url FROM menu_items WHERE slug = ?').get(slug) as
        | { id: number; image_url: string }
        | undefined;
      return r ?? { id: null, image_url: '' };
    };

    const flatWhite = getMenuId('artisan-flat-white');
    const panini = getMenuId('pesto-chicken-panini');
    const latte = getMenuId('iced-caramel-latte');
    const pasta = getMenuId('wild-mushroom-truffle-pasta');
    const croissant = getMenuId('french-butter-croissant');
    const tiramisu = getMenuId('espresso-tiramisu');

    // Order #105 - Pending, Unpaid
    const o105 = insertOrder.run(
      105,
      'Rohan Nair',
      '+91 98470 11204',
      'Table 4 · Luvko Lounge',
      'UPI / QR Pay',
      'pending',
      'unpaid',
      420,
      21,
      441,
      '2026-12-16T12:15:00'
    );
    insertOrderItem.run(o105.lastInsertRowid, flatWhite.id, 'Artisan Flat White', flatWhite.image_url, 210, 2);

    // Order #104 - Approved, Paid
    const o104 = insertOrder.run(
      104,
      'Ananya Menon',
      '+91 98470 55120',
      'Counter Pickup · Panampilly Nagar',
      'UPI / QR Pay',
      'approved',
      'paid',
      640,
      32,
      672,
      '2026-12-16T11:42:00'
    );
    insertOrderItem.run(o104.lastInsertRowid, panini.id, 'Pesto Chicken Panini', panini.image_url, 320, 2);

    // Order #103 - Completed, Paid
    const o103 = insertOrder.run(
      103,
      'Meera Krishnan',
      '+91 94471 88920',
      '18B Marine Drive Residency, Kochi',
      'Credit / Debit Card',
      'completed',
      'paid',
      640,
      32,
      672,
      '2026-12-16T09:50:00'
    );
    insertOrderItem.run(o103.lastInsertRowid, latte.id, 'Iced Caramel Latte', latte.image_url, 180, 1);
    insertOrderItem.run(o103.lastInsertRowid, pasta.id, 'Wild Mushroom Truffle Pasta', pasta.image_url, 460, 1);

    // Order #102 - Completed, Paid
    const o102 = insertOrder.run(
      102,
      'Vikram Iyer',
      '+91 98950 32110',
      'Table 2 · Courtyard',
      'UPI / QR Pay',
      'completed',
      'paid',
      530,
      27,
      557,
      '2026-12-15T17:15:00'
    );
    insertOrderItem.run(o102.lastInsertRowid, croissant.id, 'French Butter Croissant', croissant.image_url, 240, 1);
    insertOrderItem.run(o102.lastInsertRowid, tiramisu.id, 'Espresso Tiramisu', tiramisu.image_url, 290, 1);

    // Order #101 - Pending, Paid
    const o101 = insertOrder.run(
      101,
      'Devika Varma',
      '+91 97450 61209',
      '12th Cross, Panampilly Nagar, Kochi',
      'Credit / Debit Card',
      'pending',
      'paid',
      360,
      18,
      378,
      '2026-12-15T14:20:00'
    );
    insertOrderItem.run(o101.lastInsertRowid, latte.id, 'Iced Caramel Latte', latte.image_url, 180, 2);
  }

  const reviewCountRow = db.prepare('SELECT COUNT(*) as cnt FROM reviews').get() as { cnt: number };
  if (reviewCountRow.cnt === 0) {
    const insertReview = db.prepare(`
      INSERT INTO reviews (guest_name, item_name, rating, comment, avatar_url, verified)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertReview.run(
      'Ananya Menon',
      'Iced Caramel Latte',
      5,
      'The velvet-smooth caramel latte and warm gold ambiance make Luvko feel like a boutique lounge. Quick counter service without losing any luxury touch.',
      'https://lh3.googleusercontent.com/aida/ALJJyrBbLN_gnvVx134dTBkfKYNw_EXX-Bn98oiY7CK73VLGy3v9SNDaL9OnLmO0b-j0FVUEjCb6t9c2FbIqETwwQ8yNPbBBOGDQgImQL_VO6-IJJuKfOXmq-A9SrO1xtecEBYSlILE3VS6j1-U1Kv382Q6qAzmYdgWSwTOO2yZcd04HST7ZRLSE4Mkou-M8p2A_Cu_hYaFsN1dyL1kpliOTMjDA5HfnComyHfSnDHyFnDf_3hBVbjY',
      1
    );
    insertReview.run(
      'Rohan Nair',
      'French Butter Croissant',
      5,
      'Flakiest butter croissant in town paired with a rich single-origin espresso. Arrived warm at Table 4 in under six minutes.',
      'https://lh3.googleusercontent.com/aida/ALJJyrDP8NrOWkRPnwH5ab8PSXpzkCpS-fIGHIrjYtN4mf8PwwoujZhYLVooSpSSv-9VxW-Jpcb32X5gQYBUiqFVGf-POcWLpWl1vpnNtzqDmyUckUmmWUxPZAGkECNy1MOogrtaa82YViWeCzxC1IfRb7haG_mi3_EN6Tyc1LUzUYiyLs7XrLdfily6_-VGIfGAXSYbZ8xvE1MYPwGCvjNAnpPnwH-vIiBr2dpOrLB_RlfK8WCaTQ',
      1
    );
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
