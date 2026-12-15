import { NextResponse } from 'next/server';
import { getAdminOverview, updateGrievanceStatus } from '@/lib/lorviaService';
import { getDevOutbox } from '@/lib/emailService';

export const dynamic = 'force-dynamic';

function isAuthorized(request: Request): boolean {
  const expected = process.env.LORVIA_ADMIN_KEY || 'lorvia-dev-admin';
  const headerKey = request.headers.get('x-admin-key');
  const { searchParams } = new URL(request.url);
  const queryKey = searchParams.get('key');
  return headerKey === expected || queryKey === expected;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized admin request.' }, { status: 401 });
  }

  const overview = await getAdminOverview();
  return NextResponse.json(
    {
      ...overview,
      devOutboxCount: getDevOutbox().length,
    },
    { status: 200 }
  );
}

export async function PATCH(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized admin request.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      caseReference?: string;
      status?: string;
      notes?: string;
    };

    const result = await updateGrievanceStatus({
      caseReference: String(body.caseReference ?? ''),
      status: String(body.status ?? ''),
      notes: body.notes ? String(body.notes) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
