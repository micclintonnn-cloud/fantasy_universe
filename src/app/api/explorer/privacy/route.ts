import { NextResponse } from 'next/server';
import { updateExplorerPrivacy } from '@/lib/lorviaService';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      explorerId?: string;
      horizonDispatchOptIn?: boolean;
      requestAccountClosure?: boolean;
    };

    const result = await updateExplorerPrivacy({
      explorerId: String(body.explorerId ?? ''),
      horizonDispatchOptIn: body.horizonDispatchOptIn,
      requestAccountClosure: Boolean(body.requestAccountClosure),
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
