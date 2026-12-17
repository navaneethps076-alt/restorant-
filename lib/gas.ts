const GAS_API_URL =
  'https://script.google.com/macros/s/AKfycbxtEabH-gBQ8WOPFTBoenl84ea3biDCyXNpHWYgCfYzoBUTYM1FwslUsHgFuqM_q4fG/exec';

export type GasItem = {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
};

export type GasOrder = {
  id: string;
  itemId: string;
  itemName?: string;
  qty: number;
  total: number;
  status: string;
  payment?: string;
  paymentStatus?: string;
  stockDeducted?: boolean;
};

type GasResponse<T> = T | { success?: false; message?: string; error?: string };

function extractError(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const rec = data as Record<string, unknown>;
  if (rec.success === false) {
    return String(rec.message || rec.error || 'Google Apps Script request failed');
  }
  if (typeof rec.error === 'string' && rec.error) return rec.error;
  return null;
}

async function parseJsonSafe<T>(res: Response): Promise<T> {
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    const snippet = text.slice(0, 180).replace(/\s+/g, ' ').trim();
    throw new Error(`Invalid JSON from Apps Script (${res.status}): ${snippet}`);
  }
}

export async function gasGet<T>(action: 'items' | 'orders' | 'debugSheets'): Promise<T> {
  const url = `${GAS_API_URL}?action=${encodeURIComponent(action)}`;
  const res = await fetch(url, {
    method: 'GET',
    redirect: 'follow',
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = await parseJsonSafe<GasResponse<T>>(res);
  const err = extractError(data);
  if (!res.ok) throw new Error(err || `Apps Script GET ${action} failed (${res.status})`);
  if (err) throw new Error(err);
  return data as T;
}

export async function gasPost<T>(payload: Record<string, unknown>): Promise<T> {
  // Use text/plain to avoid CORS preflight issues with Apps Script web apps.
  const res = await fetch(GAS_API_URL, {
    method: 'POST',
    redirect: 'follow',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });
  const data = await parseJsonSafe<GasResponse<T>>(res);
  const err = extractError(data);
  if (!res.ok) throw new Error(err || `Apps Script POST ${String(payload.action)} failed (${res.status})`);
  if (err) throw new Error(err);
  return data as T;
}

export async function getGasItems(): Promise<GasItem[]> {
  const data = await gasGet<GasItem[]>('items');
  return Array.isArray(data) ? data : [];
}

export async function getGasOrders(): Promise<GasOrder[]> {
  const data = await gasGet<GasOrder[]>('orders');
  return Array.isArray(data) ? data : [];
}
