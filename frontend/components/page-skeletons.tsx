import { ConversationSkeleton, Skeleton } from './dashboard-skeleton';

export function CardGridSkeleton({ kind, grid = 'dashboard-grid' }: { kind: 'room' | 'roommate'; grid?: string }) {
  return <div className={grid} role="status" aria-label={kind === 'room' ? 'Loading rooms' : 'Loading roommates'}>
    {[0, 1, 2].map(index => <article key={index} aria-hidden="true" className={kind === 'room' ? 'room-card' : 'roommate-card'}>
      <div className="room-image-slot skeleton-surface" />
      <div className={kind === 'room' ? 'room-content' : 'roommate-content'}>
        <Skeleton variant="short" /><Skeleton /><Skeleton /><Skeleton variant="short" />
        {kind === 'roommate' && <Skeleton />}
        <hr /><Skeleton /><span className="skeleton-action skeleton-surface" />
      </div>
    </article>)}
  </div>;
}

function Panel({ className, lines = 3 }: { className: string; lines?: number }) {
  return <section className={className} aria-hidden="true"><div className="skeleton-panel-lines"><Skeleton variant="heading" />
    {Array.from({ length: lines }, (_, row) => <Skeleton key={row} variant={row % 2 ? 'short' : 'line'} />)}
  </div></section>;
}

export function ProfileSkeleton({ contact = false, lister = false }: { contact?: boolean; lister?: boolean }) {
  const card = contact ? 'profile-panel' : 'my-profile-card';
  return <div role="status" aria-label="Loading profile" className={contact ? 'chat-profile' : 'my-profile'}>
    {contact && <div className="chat-profile-heading"><Skeleton variant="avatar" /><Skeleton variant="heading" /></div>}
    <div className={contact ? 'chat-profile-columns' : 'my-profile-columns'}>
      <div className={contact ? 'chat-profile-details' : 'my-profile-stack'}>
        {!contact && <section className="my-profile-card my-profile-intro"><span className="my-profile-photo skeleton-surface" /><div className="my-profile-identity" aria-hidden="true">
          <h1><span className="profile-placeholder-text skeleton-surface">&nbsp;</span></h1>
          <p><span className="profile-placeholder-text skeleton-surface">&nbsp;</span></p>
          <div className="my-profile-strength"><span className="profile-placeholder-text skeleton-surface">&nbsp;</span></div>
          <span className="profile-placeholder-progress skeleton-surface" />
        </div></section>}
        {Array.from({ length: contact || lister ? 5 : 6 }, (_, i) => <Panel key={i} className={card} lines={i === 0 ? 4 : 3} />)}
      </div>
      <aside className={contact ? 'chat-profile-aside' : 'my-profile-aside'}>{[3, 1, 2].map(n => <Panel key={n} className={card} lines={n} />)}</aside>
    </div>
  </div>;
}

export function PropertySkeleton() {
  return <article className="property-details" role="status" aria-label="Loading property details">
    <div className="property-breadcrumb"><Skeleton variant="short" /></div>
    <div className="property-heading"><div className="skeleton-panel-lines"><Skeleton variant="heading" /><Skeleton /><Skeleton /></div></div>
    <div className="property-gallery skeleton-surface" />
    <div className="property-columns">{[0, 1].map(column => <div key={column}>{[4, 2, 3].map(n => <Panel key={n} className="property-panel" lines={n} />)}</div>)}</div>
  </article>;
}

export function MessageBubblesSkeleton() {
  return <div className="skeleton-bubbles" role="status" aria-label="Loading messages">
    {[0, 1, 2].map(i => <span className="skeleton-surface" key={i} />)}
  </div>;
}

export function ThreadSkeleton() {
  return <section className="chat-thread" aria-label="Loading conversation">
    <header className="chat-thread-header"><Skeleton variant="avatar" /><Skeleton variant="short" /></header>
    <div className="chat-history"><MessageBubblesSkeleton /></div>
    <footer className="chat-composer"><div className="skeleton-field skeleton-surface" /></footer>
  </section>;
}

export function BlockedUsersSkeleton() {
  return <div role="status" aria-label="Loading blocked users"><ul className="blocked-users-list" aria-hidden="true">
    {[0, 1, 2].map(row => <li key={row}><span className="blocked-user-avatar skeleton-surface" />
      <div className="blocked-user-details dashboard-skeleton-copy"><Skeleton variant="short" /><Skeleton /></div>
      <span className="skeleton-unblock skeleton-surface" /></li>)}
  </ul></div>;
}

export function InboxSkeleton({ lister = false }: { lister?: boolean }) {
  return <div className={lister ? 'lister-messages-page' : 'seeker-messages-page'}>{lister && <header className="lister-messages-heading"><Skeleton variant="heading" /><Skeleton /></header>}<div className="dashboard-messages"><section className="chat-inbox"><div className="skeleton-panel-lines"><Skeleton variant="heading" /><Skeleton /><span className="skeleton-field skeleton-surface" /></div><ConversationSkeleton /></section><section className="chat-no-selection"><MessageBubblesSkeleton /></section></div></div>;
}

export function SettingsSkeleton({ groups, controls = true, label }: { groups: readonly number[]; controls?: boolean; label: string }) {
  return <div role="status" aria-label={label}>{groups.map((count, group) => <div className="skeleton-settings-group" key={group}>
    <Skeleton variant="short" />{Array.from({ length: count }, (_, row) => <div className="notification-preferences-row" key={row}><Skeleton />{controls && <span className="skeleton-toggle skeleton-surface" />}</div>)}
  </div>)}</div>;
}
