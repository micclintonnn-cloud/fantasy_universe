import { NextResponse } from 'next/server';
import { READINESS_GATES, SITE_CONFIG } from '@/config/site';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    universe: SITE_CONFIG.universeName,
    domain: SITE_CONFIG.domain,
    readiness: READINESS_GATES,
    timestamp: new Date().toISOString(),
  });
}
