'use client';

import { BlockedUsersSkeleton, CardGridSkeleton, InboxSkeleton, ProfileSkeleton, PropertySkeleton, SettingsSkeleton } from './page-skeletons';
import { HelpSupport } from './help-support';
import { ListerAnalytics } from './lister-analytics';
import { DashboardSkeleton, Skeleton } from './dashboard-skeleton';

export function DashboardPageSkeleton({ view, settings, contact, listingId, listerLayout = false }: {
  view: string;
  settings?: 'privacy' | 'notifications' | 'security' | 'blocked-users' | 'account-management' | 'help-support';
  contact?: boolean;
  listingId?: string;
  listerLayout?: boolean;
}) {
  let content;
  if (contact) content = <ProfileSkeleton contact />;
  else if (view === 'messages') content = <InboxSkeleton lister={listerLayout} />;
  else if (settings === 'help-support' || view === 'help') content = <HelpSupport />;
  else if (settings === 'blocked-users') content = <><Skeleton variant="heading" /><div className="blocked-users-content"><BlockedUsersSkeleton /></div></>;
  else if (settings) {
    const groups = { privacy: [3, 4, 2], notifications: [1, 4, 3, 2], security: [1, 1, 2, 1], 'account-management': [1, 1, 1, 1] };
    content = <><Skeleton variant="heading" /><div className="notification-preferences-content"><SettingsSkeleton groups={groups[settings]} label="Loading settings" /></div></>;
  } else if (view === 'profile' || view === 'settings') content = <ProfileSkeleton lister={listerLayout} />;
  else if (view === 'analytics') content = <div inert><ListerAnalytics listings={null} pendingAccount /></div>;
  else if (view === 'listings' && listingId) content = <PropertySkeleton />;
  else if (view === 'saved' || view === 'browse') content = <><Skeleton variant="heading" /><div className="skeleton-panel-lines"><Skeleton /><Skeleton variant="short" /></div><CardGridSkeleton kind="room" /></>;
  else if (view === 'home' && !listerLayout) content = <><Skeleton variant="heading" /><Skeleton /><div className="dashboard-search"><Skeleton /><Skeleton /><Skeleton /></div><div className="dashboard-card-section"><Skeleton variant="heading" /><CardGridSkeleton kind="roommate" /></div></>;
  const seekerContent = view === 'profile' ? (settings ? 'dashboard-notification-preferences' : 'dashboard-own-profile') : '';
  const contentClass = view === 'messages' ? (contact ? 'dashboard-profile-main' : 'dashboard-messages-main') :
    listerLayout ? 'lister-content' : `dashboard-main ${seekerContent}`;
  return <DashboardSkeleton contentClass={contentClass} lister={listerLayout} stats={view === 'home'}>{content}</DashboardSkeleton>;
}
