'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { DashboardPageSkeleton } from './dashboard-page-skeleton';
import { ListingCreateForm } from './listing-create-form';
import '../app/dashboard/listings/new/listing-create.css';

export function DashboardRouteSkeleton({ lister }: { lister: boolean }) {
  const [, , section, detail] = usePathname().split('/');
  const query = useSearchParams();
  if (section === 'listings' && detail === 'new') {
    const step = query.get('step');
    return <ListingCreateForm pendingNavigation step={step === 'amenities' || step === 'pricing' || step === 'location' ? step : 'details'} />;
  }
  const settings = section === 'profile' && (detail === 'notifications' || detail === 'privacy' || detail === 'account-management' ||
    detail === 'security' || detail === 'help-support' || detail === 'blocked-users') ? detail : undefined;
  return <DashboardPageSkeleton view={section || query.get('view') || 'home'} settings={settings}
    contact={section === 'messages' && !!detail} listingId={query.get('listing') || undefined} listerLayout={lister} />;
}
