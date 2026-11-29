import { hasListerLayout } from '@/components/profile-layout';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardEntry } from '../../components/dashboard-entry';
import './dashboard.css';
import './lister.css';
import './messages/messages.css';

export const metadata = { title: 'Dashboard | Roommate Finder', robots: { index: false, follow: false } };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ view?: string | string[]; search?: string | string[]; listing?: string | string[] }> }) {
  const token = (await cookies()).get('rmf_access')?.value;
  if (!token) redirect('/login');
  const params = await searchParams;
  return <DashboardEntry listerLayout={hasListerLayout(token)} listingId={typeof params.listing === 'string' ? params.listing : undefined} listerView={typeof params.view === 'string' ? params.view : undefined} initialSearch={typeof params.search === 'string' ? params.search.slice(0, 1000) : ''} />;
}
