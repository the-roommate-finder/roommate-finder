'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, type ReactNode } from 'react';

let switching = false;

export function AuthTransitionLink({ href, children }: {
  href: '/login' | '/role-selection'; children: ReactNode;
}) {
  const router = useRouter();
  const link = useRef<HTMLAnchorElement>(null);

  return <Link ref={link} href={href} onNavigate={event => {
    const source = link.current?.closest('main');
    if (!source || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (switching) return;
    switching = true;
    source.dataset.authSnapshot = '';
    let destination: HTMLElement | undefined;
    const transition = document.startViewTransition(async () => {
      delete source.dataset.authSnapshot;
      router.push(href);
      await new Promise<void>(resolve => {
        const selector = href === '/login' ? '.login-split-layout' : '.role-split-layout';
        const observer = new MutationObserver(check);
        // Reveal the loading UI if the destination takes longer than the animation.
        const timeout = window.setTimeout(finish, 800);
        function finish() {
          clearTimeout(timeout);
          observer.disconnect();
          resolve();
        }
        function check() {
          destination = Array.from(document.querySelectorAll<HTMLElement>(selector)).find(
            page => !page.closest('[inert]') && page.getClientRects().length > 0
          );
          if (destination) {
            destination.dataset.authSnapshot = '';
            finish();
          }
        }
        observer.observe(document.body, { childList: true, subtree: true, attributes: true });
        check();
      });
    });
    // A browser can skip the snapshots while still completing navigation.
    void transition.ready.catch(() => {});
    void transition.finished.finally(() => {
      switching = false;
      delete source.dataset.authSnapshot;
      if (destination) delete destination.dataset.authSnapshot;
    }).catch(() => {});
  }}>{children}</Link>;
}
