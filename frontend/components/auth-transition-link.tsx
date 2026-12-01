'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, type ReactNode } from 'react';

let switching = false;

type AuthLinkPath = '/login' | '/role-selection' | '/forgot-password';
type AuthDestination = AuthLinkPath | '/verify-email' | `/signup?role=${'seeker' | 'lister'}`;

export function useAuthNavigation() {
  const router = useRouter();
  return (href: AuthDestination, source: HTMLElement | null, event?: { preventDefault(): void }) => {
    if (!source || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!event) router.push(href);
      return;
    }
    event?.preventDefault();
    if (switching) {
      if (!event) router.push(href);
      return;
    }
    switching = true;
    source.dataset.authSnapshot = '';
    let destination: HTMLElement | undefined;
    const transition = document.startViewTransition(async () => {
      delete source.dataset.authSnapshot;
      router.push(href);
      await new Promise<void>(resolve => {
        const selector = `main[data-auth-path="${href.split('?')[0]}"]`;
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
  };
}

export function AuthTransitionLink({ href, children, className }: { href: AuthLinkPath; children: ReactNode; className?: string }) {
  const navigate = useAuthNavigation();
  const link = useRef<HTMLAnchorElement>(null);
  return <Link ref={link} className={className} href={href} onNavigate={event => navigate(href, link.current?.closest('main') ?? null, event)}>
    {children}
  </Link>;
}

export function RoleSelectionForm({ children }: { children: ReactNode }) {
  const navigate = useAuthNavigation();
  return <form className="role-form" action="/signup" method="get" onSubmit={event => {
    const form = event.currentTarget;
    const role = new FormData(form).get('role') === 'lister' ? 'lister' : 'seeker';
    navigate(`/signup?role=${role}`, form.closest('main'), event);
  }}>{children}</form>;
}
