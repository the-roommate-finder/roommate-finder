import { hasListerLayout } from '@/components/profile-layout';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardEntry } from '../../../../components/dashboard-entry';
import '../../dashboard.css';
import '../../lister.css';
import '../notifications/notifications.css';
import './blocked-users.css';

export const metadata = { title: 'Blocked Users | Roommate Finder', robots: { index: false, follow: false } };
export default async function BlockedUsersPage() {
  const token = (await cookies()).get('rmf_access')?.value;
  if (!token) redirect('/login');
  return <DashboardEntry listerLayout={hasListerLayout(token)} initialView="profile" profileSettings="blocked-users" />;
}
