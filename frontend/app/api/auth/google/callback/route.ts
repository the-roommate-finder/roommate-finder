import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const origin = process.env.FRONTEND_ORIGIN || request.nextUrl.origin;
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const };
  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, origin), 303);
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set('rmf_google_state', '', { ...options, path: '/api/auth/google/callback', maxAge: 0 });
    return response;
  }
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const state = request.cookies.get('rmf_google_state')?.value;
  if (params.get('error') === 'access_denied') return redirect('/login?google=cancelled');
  if (!code || !state || state !== params.get('state')) return redirect('/login?google=failed');
  try {
    const base = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000/api/v1';
    const upstream = await fetch(base.replace(/\/$/, '') + '/auth/google/callback', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: 'rmf_google_state=' + encodeURIComponent(state) },
      body: JSON.stringify({ code, state }), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000),
    });
    if (upstream.status === 422) return redirect('/login?google=signup');
    if (!upstream.ok) return redirect('/login?google=failed');
    const data = await upstream.json();
    if (!data.access_token || !data.refresh_token || !data.user) return redirect('/login?google=failed');
    const response = redirect(data.user.is_profile_complete ? '/dashboard' : '/create-profile');
    response.cookies.set('rmf_access', data.access_token, { ...options, path: '/', maxAge: data.expires_in });
    response.cookies.set('rmf_refresh', data.refresh_token, { ...options, path: '/', maxAge: 7 * 86400 });
    return response;
  } catch {
    return redirect('/login?google=failed');
  }
}
