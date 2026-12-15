import { NextResponse } from 'next/server';
import { registerExplorerApplication, ApplyInput } from '@/lib/lorviaService';

export async function POST(request: Request) {
  let body: Partial<ApplyInput>;
  try {
    body = (await request.json()) as Partial<ApplyInput>;
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  try {
    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';

    const result = await registerExplorerApplication({
      displayName: String(body.displayName ?? ''),
      email: String(body.email ?? ''),
      age18Confirmed: Boolean(body.age18Confirmed),
      fictionalCollectibleAcknowledged: Boolean(body.fictionalCollectibleAcknowledged),
      membershipTermsAccepted: Boolean(body.membershipTermsAccepted),
      privacyNoticeAccepted: Boolean(body.privacyNoticeAccepted),
      horizonDispatchOptIn: Boolean(body.horizonDispatchOptIn),
      referralCode: body.referralCode ? String(body.referralCode) : undefined,
      clientIp,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ application: result.data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('[POST /api/apply] Error:', err);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV !== 'production'
            ? `Application failed: ${message}`
            : 'Unable to process application right now. Please try again.',
      },
      { status: 500 }
    );
  }
}
