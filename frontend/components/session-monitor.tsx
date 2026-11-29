'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export function SessionMonitor() {
  const pathname = usePathname();
  const protectedPage = pathname.startsWith('/dashboard') || pathname === '/create-profile';

  useEffect(() => {
    if (!protectedPage) return;
    const controller = new AbortController();
    let pending = false;
    async function check() {
      if (pending || document.visibilityState !== 'visible') return;
      pending = true;
      try {
        const response = await fetch('/api/member/auth/session', {
          cache: 'no-store', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (!controller.signal.aborted && response.status === 401) window.location.replace('/login');
      } catch {
        // A network failure leaves the session status unknown. Retry on the next check.
      } finally {
        pending = false;
      }
    }
    const timer = window.setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [protectedPage]);
  return null;
}
