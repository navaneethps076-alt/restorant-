import { NextRequest, NextResponse } from 'next/server';
import { gasGet, gasPost } from '@/lib/gas';

export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get('action');
  if (action !== 'items' && action !== 'orders' && action !== 'debugSheets') {
    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  }
  try {
    const data = await gasGet(action);
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Apps Script request failed';
    return NextResponse.json({ success: false, message }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body || typeof body !== 'object' || !('action' in body)) {
      return NextResponse.json({ success: false, message: 'Missing action' }, { status: 400 });
    }
    const data = await gasPost(body as Record<string, unknown>);
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Apps Script request failed';
    return NextResponse.json({ success: false, message }, { status: 502 });
  }
}
