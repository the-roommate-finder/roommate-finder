import { cookies } from 'next/headers';
import { hasListerLayout } from '@/components/profile-layout';
import { DashboardRouteSkeleton } from '@/components/dashboard-route-skeleton';

export default async function Loading() {
  const token = (await cookies()).get('rmf_access')?.value;
  return <DashboardRouteSkeleton lister={hasListerLayout(token)} />;
}
