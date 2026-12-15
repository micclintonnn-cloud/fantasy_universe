import { NextResponse } from 'next/server';
import { getFoundingStats } from '@/lib/lorviaService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const stats = await getFoundingStats();
  return NextResponse.json(stats, {
    status: 200,
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}
