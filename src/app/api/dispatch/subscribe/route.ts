import { NextResponse } from 'next/server';
import { subscribeDispatch } from '@/lib/lorviaService';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      optInConfirmed?: boolean;
    };

    const result = await subscribeDispatch(
      String(body.email ?? ''),
      Boolean(body.optInConfirmed)
    );

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ subscription: result.data }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
