import { NextResponse } from 'next/server';
import { verifyExplorerEmail } from '@/lib/lorviaService';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('token') || '';
  const result = await verifyExplorerEmail(token);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({ explorer: result.data }, { status: 200 });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { token?: string };
    const result = await verifyExplorerEmail(String(body.token ?? ''));
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ explorer: result.data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
