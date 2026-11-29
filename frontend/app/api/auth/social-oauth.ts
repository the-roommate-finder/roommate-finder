import { NextRequest, NextResponse } from 'next/server';

const consentOrigins = {
  google: 'https://accounts.google.com',
  apple: 'https://appleid.apple.com',
  facebook: 'https://www.facebook.com',
} as const;
type Provider = keyof typeof consentOrigins;

export async function startOAuth(request: NextRequest, provider: Provider) {
  const origin = process.env.FRONTEND_ORIGIN || request.nextUrl.origin;
  if (request.headers.get('origin') !== origin) {
    return NextResponse.json({ message: 'Invalid request origin.' }, { status: 403 });
  }
  try {
    const body = await request.json();
    const base = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000/api/v1';
    const url = new URL(base.replace(/\/$/, '') + `/auth/${provider}`);
    if (body.role) url.searchParams.set('role', body.role);
    const upstream = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    const data = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ message: typeof data.detail === 'string' ? data.detail : 'Check your signup details and try again.' }, { status: upstream.status });
    }
    const consent = new URL(data.auth_url);
    const state = consent.searchParams.get('state');
    if (consent.origin !== consentOrigins[provider] || !state) throw new Error('Invalid authorization URL');
    const response = NextResponse.json({ auth_url: consent.href }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set(`rmf_${provider}_state`, state, {
      httpOnly: true, secure: provider === 'apple' || process.env.NODE_ENV === 'production', sameSite: provider === 'apple' ? 'none' : 'lax', path: `/api/auth/${provider}/callback`, maxAge: 600,
    });
    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to start sign-in. Please try again.' }, { status: 502 });
  }
}

export async function finishOAuth(request: NextRequest, provider: Provider) {
  const origin = process.env.FRONTEND_ORIGIN || request.nextUrl.origin;
  const options = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const };
  function redirect(path: string) {
    const response = NextResponse.redirect(new URL(path, origin), 303);
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.cookies.set(`rmf_${provider}_state`, '', { ...options, path: `/api/auth/${provider}/callback`, maxAge: 0 });
    return response;
  }
  let params: URLSearchParams | FormData = request.nextUrl.searchParams;
  if (provider === 'apple') {
    try {
      params = await request.formData();
    } catch {
      return redirect('/login?apple=failed');
    }
  }
  const code = params.get('code');
  const state = request.cookies.get(`rmf_${provider}_state`)?.value;
  if (['access_denied', 'user_cancelled_authorize'].includes(String(params.get('error')))) return redirect(`/login?${provider}=cancelled`);
  if (typeof code !== 'string' || !code || !state || state !== params.get('state')) return redirect(`/login?${provider}=failed`);
  try {
    const base = process.env.BACKEND_API_URL || 'http://127.0.0.1:8000/api/v1';
    const upstream = await fetch(base.replace(/\/$/, '') + `/auth/${provider}/callback`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: `rmf_${provider}_state=${encodeURIComponent(state)}` },
      body: JSON.stringify({ code, state }), cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(30000),
    });
    if (upstream.status === 422) return redirect('/role-selection');
    if (provider === 'facebook' && upstream.status === 409) return redirect('/login?facebook=existing');
    if (provider === 'facebook' && upstream.status === 400) {
      const error = await upstream.json();
      if (error.detail === 'Facebook email permission is required.') return redirect('/login?facebook=email');
    }
    if (!upstream.ok) return redirect(`/login?${provider}=failed`);
    const data = await upstream.json();
    if (!data.access_token || !data.refresh_token || !data.user) return redirect(`/login?${provider}=failed`);
    const response = redirect(data.user.is_profile_complete ? '/dashboard' : '/create-profile');
    response.cookies.set('rmf_access', data.access_token, { ...options, path: '/', maxAge: data.expires_in });
    response.cookies.set('rmf_refresh', data.refresh_token, { ...options, path: '/', maxAge: 7 * 86400 });
    return response;
  } catch {
    return redirect(`/login?${provider}=failed`);
  }
}
