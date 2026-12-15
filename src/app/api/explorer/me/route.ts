import { NextResponse } from 'next/server';
import { getExplorerProfile } from '@/lib/lorviaService';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const explorerId = searchParams.get('explorerId') || undefined;
  const email = searchParams.get('email') || undefined;

  if (!explorerId && !email) {
    return NextResponse.json(
      { error: 'Provide explorerId or email query parameter.' },
      { status: 400 }
    );
  }

  const profile = await getExplorerProfile({ explorerId, email });
  if (!profile) {
    return NextResponse.json(
      { error: 'Verified explorer profile not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ explorer: profile }, { status: 200 });
}
