import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const origin = process.env.FRONTEND_ORIGIN || request.nextUrl.origin;
  if (request.headers.get('origin') !== origin) {
    return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const base = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000/api/v1';
    const url = new URL(base.replace(/\/$/, '') + '/auth/google');
    if (body.date_of_birth) url.searchParams.set('date_of_birth', body.date_of_birth);
    if (body.role) url.searchParams.set('role', body.role);
    const upstream = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ message: typeof data.detail === 'string' ? data.detail : 'Check your signup details and try again.' }, { status: upstream.status });
    }
    const consent = new URL(data.auth_url);
    const state = consent.searchParams.get('state');
    if (consent.origin !== 'https://accounts.google.com' || !state) throw new Error('Invalid authorization URL');
    const response = NextResponse.json({ auth_url: consent.href }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set('rmf_google_state', state, {
      httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth/google/callback', maxAge: 600,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to start Google sign-in. Please try again.' }, { status: 502 });
  }
}
