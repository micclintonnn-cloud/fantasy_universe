import { NextResponse } from 'next/server';
import { registerGrievance } from '@/lib/lorviaService';

export async function POST(request: Request) {
  let body: {
    name?: string;
    email?: string;
    category?: string;
    description?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  try {
    const result = await registerGrievance({
      name: String(body.name ?? ''),
      email: String(body.email ?? ''),
      category: String(body.category ?? ''),
      description: String(body.description ?? ''),
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ grievance: result.data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('[POST /api/grievance] Error:', err);
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV !== 'production'
            ? `Grievance submission failed: ${message}`
            : 'Unable to submit request right now. Please try again.',
      },
      { status: 500 }
    );
  }
}
