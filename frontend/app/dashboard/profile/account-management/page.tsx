import { hasListerLayout } from '@/components/profile-layout';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { DashboardEntry } from '../../../../components/dashboard-entry';
import '../../dashboard.css';
import '../../lister.css';
import '../notifications/notifications.css';
import './account-management.css';

export const metadata = { title: 'Account Management | Roommate Finder', robots: { index: false, follow: false } };
export default async function AccountManagementPage() {
  const token = (await cookies()).get('rmf_access')?.value;
  if (!token) redirect('/login');
  return <DashboardEntry listerLayout={hasListerLayout(token)} initialView="profile" profileSettings="account-management" />;
}
