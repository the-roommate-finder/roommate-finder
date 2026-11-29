'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Bookmark, Eye, House, Lightbulb, MapPin, MessageSquare, Plus, Upload } from 'lucide-react';
import type { OwnedListing } from './lister-dashboard';
import { Skeleton } from './dashboard-skeleton';
import './lister-analytics.css';

type Property = { id: string; title: string; city: string; state: string; views: number; saves: number; previous_views: number; previous_saves: number; is_available: boolean; monthly_rent: number };
type Day = { date: string; views: number; inquiries: number | null };
type Report = { listing_id?: string; start: string; end: string; properties: Property[]; days: Day[]; breakdown: { new: number; responded: number } | null; previous_inquiries: number | null };

const total = (items: Property[], key: 'views' | 'saves' | 'previous_views' | 'previous_saves') => items.reduce((n, item) => n + item[key], 0);
const formatDate = (date: string, options: Intl.DateTimeFormatOptions) => new Date(date + 'T12:00:00Z').toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
function comparison(now: number, before: number) {
  if (!before) return now ? 'First activity this period' : 'No change vs previous period';
  const change = (now - before) / before * 100;
  return change ? `${change > 0 ? '↑' : '↓'} ${Math.abs(change).toFixed(1)}% vs previous period` : 'No change vs previous period';
}
function downloadReport(report: Report) {
  const rows = [
    ['Reporting period (UTC)', report.start, report.end],
    ...(report.breakdown ? [['New inquiries', report.breakdown.new], ['Responded inquiries', report.breakdown.responded]] : [['Inquiries', 'Unavailable'], ['Conversion rate', 'Unavailable']]),
    ['Property', 'City', 'State', 'Views', 'Saves', 'Active now'],
    ...report.properties.map(p => [p.title, p.city, p.state, p.views, p.saves, p.is_available ? 'Yes' : 'No']),
    [], ['Date', 'Views', 'Inquiries'], ...report.days.map(d => [d.date, d.views, d.inquiries ?? 'Unavailable']),
  ];
  const csv = rows.map(row => row.map(cell => {
    const value = String(cell);
    return '"' + (/^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" : '') + value.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = 'listing-analytics-' + (report.listing_id ? report.listing_id + '-' : '') + report.end + '.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function PerformanceChart({ days, property }: { days: Day[]; property: boolean }) {
  const series: ('views' | 'inquiries')[] = property ? ['views'] : ['views', 'inquiries'];
  const step = Math.max(1, Math.ceil(Math.max(...days.map(d => Math.max(d.views, d.inquiries ?? 0))) / 4));
  const x = (i: number) => 44 + i * 112;
  const y = (value: number) => 166 - value / (4 * step) * 140;
  return <svg className="analytics-chart" viewBox="0 0 744 200" role="img" aria-label={property ? "Daily listing views" : "Daily views and inquiries"}>
    <desc>{days.map(d => `${d.date}: ${d.views} views${d.inquiries == null ? '' : `, ${d.inquiries} inquiries`}`).join('. ')}</desc>
    {[0,1,2,3,4].map(n => <g key={n}><line x1="40" x2="725" y1={y(n*step)} y2={y(n*step)} /><text x="2" y={y(n*step)+4}>{n*step}</text></g>)}
    {days.map((d,i) => <g key={d.date}><line x1={x(i)} x2={x(i)} y1="20" y2="172" /><text x={x(i)} y="194" textAnchor="middle">{formatDate(d.date, {weekday:'short'}).toUpperCase()}</text></g>)}
    {series.map(key => <g key={key} fill={key === 'views' ? '#000080' : '#42bb86'}>
      <polyline fill="none" stroke={key === 'views' ? '#000080' : '#42bb86'} points={days.map((d,i) => x(i)+','+y(d[key] ?? 0)).join(' ')} />
      {days.map((d,i) => <circle key={d.date} cx={x(i)} cy={y(d[key] ?? 0)} r="3"><title>{d.date} · {d[key]} {key}</title></circle>)}
    </g>)}
  </svg>;
}
export function ListerAnalytics({ listings, pendingAccount = false }: { listings: OwnedListing[] | null; pendingAccount?: boolean }) {
  const today = new Date().toISOString().slice(0,10);
  const params = useSearchParams();
  const listingId = params.get('property');
  const allListings = params.get('report') === 'listings';
  const selectedDate = params.get('end_date') || '';
  const end = /^\d{4}-\d{2}-\d{2}$/.test(selectedDate) && selectedDate >= '2000-01-01' && selectedDate <= today ? selectedDate : today;
  const overviewUrl = '/dashboard?view=analytics&end_date=' + end;
  const allListingsUrl = overviewUrl + '&report=listings';
  const pageSize = 5;
  const requestedPage = Number(params.get('page') || 1);
  function selectDate(value: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('end_date', value);
    if (!listingId) url.searchParams.delete('page');
    window.history.replaceState(null, '', url);
    setError('');
  }
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (pendingAccount) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/member/listings/analytics?end_date=' + end + (listingId ? '&listing_id=' + encodeURIComponent(listingId) : ''), { cache:'no-store', signal:controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load analytics.');
        if (!controller.signal.aborted) { setReport(data); setError(''); }
      } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Unable to load analytics.'); }
    }
    void load();
    return () => controller.abort();
  }, [end, listingId, retry, pendingAccount]);
  const currentReport = report?.end === end && (report.listing_id || null) === listingId ? report : null;
  const loading = !currentReport;
  const properties = currentReport?.properties || [];
  const pages = Math.max(1, Math.ceil(properties.length / pageSize));
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, pages)) : 1;
  const offset = allListings ? (page - 1) * pageSize : 0;
  const rows = properties.slice(offset, offset + (allListings ? pageSize : 4));
  const backUrl = allListings ? allListingsUrl + '&page=' + (requestedPage > 1 ? requestedPage : 1) : overviewUrl;
  const property = listingId ? properties[0] : null;
  const images = listings?.find(item => item.id === listingId)?.images;
  const cover = images?.find(image => image.is_primary) || images?.[0];
  const photoUrl = cover?.thumbnail_cdn_url || cover?.cdn_url;
  const views = total(properties,'views'), saves = total(properties,'saves');
  const inquiries = currentReport?.breakdown ? currentReport.breakdown.new + currentReport.breakdown.responded : 0;
  const cards = [
    { title:'Total Views', value:views, note:comparison(views,total(properties,'previous_views')), Icon:Eye },
    { title:'Total Inquiries', value:listingId ? '—' : inquiries, note:listingId ? 'Tracked at account level' : comparison(inquiries, report?.previous_inquiries || 0), Icon:MessageSquare },
    { title:'Total Saves', value:saves, note:comparison(saves,total(properties,'previous_saves')), Icon:Bookmark },
    { title:'Conversion Rate', value:'—', note:'Requires listing-level inquiries', Icon:House },
    { title:'Active Listings', value:properties.filter(p => p.is_available).length, note:'Currently published', Icon:House },
  ].filter(card => card.title !== (listingId ? 'Active Listings' : 'Conversion Rate'));
  const best = properties.find(p => p.views > 0);
  const attention = properties.find(p => p.views && !p.saves);
  return <section className="lister-analytics">
    <header className="analytics-head"><div className="analytics-title">
        {(allListings || listingId) && <Link href={listingId ? backUrl : overviewUrl} aria-label={listingId && allListings ? "Back to all listing performance" : "Back to Analytics"}><ArrowLeft size={20}/></Link>}
        {listingId && <div className="analytics-cover">{photoUrl && /^(https?:\/\/|\/(?!\/))/i.test(photoUrl) ? /* eslint-disable-next-line @next/next/no-img-element */
          <img src={photoUrl} alt=""/> : <House aria-hidden="true"/>}</div>}
        <div><h1>{listingId ? property?.title || 'Listing analytics' : allListings ? 'All Listing Performance' : 'Analytics'}</h1>
          <p>{listingId ? property && [property.city, property.state].filter(Boolean).join(', ') + ' · ' + new Intl.NumberFormat('en-NG', {style:'currency', currency:'NGN'}).format(property.monthly_rent / 100) + '/month' : allListings ? 'Compare how your properties are performing and identify opportunities to improve' : 'Track your listing performance and understand how seekers interact with your property'}</p></div>
      </div>
      <div className="analytics-actions"><input type="date" aria-label="Week ending (UTC)" title="Week ending (UTC)" value={end} max={today} min="2000-01-01" onChange={e => { const value=e.target.value; if (value && e.target.validity.valid) selectDate(value); }} />
        <button disabled={!currentReport || !!error} onClick={() => currentReport && downloadReport(currentReport)}><Upload size={16}/>Export Report</button>{!allListings && !listingId && <Link href="/dashboard/listings/new"><Plus size={16}/>List a property</Link>}</div>
    </header>
    {error ? <p role="alert">{error} <button onClick={() => {setError('');setRetry(r => r+1);}}>Try again</button></p> : <>
      {loading && <p className="dashboard-skeleton-sr" role="status">Loading analytics…</p>}
      <div className="analytics-cards" aria-busy={loading}>{cards.map(({ title,value,note,Icon }) => <article key={title}><header>{title}<Icon size={20}/></header><strong>{loading ? <Skeleton variant="number"/> : value.toLocaleString()}</strong><small>{loading ? <Skeleton variant="short"/> : note}</small></article>)}</div>
      <div aria-busy={loading} className={allListings && !listingId ? "analytics-grid analytics-all" : "analytics-grid"}>{(!allListings || listingId) && <><section><header><h2>Performance Overview</h2><div className="analytics-legend"><span>Views</span>{!listingId && <span>Inquiries</span>}</div></header>
        <p>{listingId ? "Listing views over time" : "Views and inquiries over time"}{currentReport && <> · {formatDate(currentReport.start,{day:'numeric',month:'short'})} – {formatDate(end,{day:'numeric',month:'short'})} UTC</>}</p>
          {currentReport ? <PerformanceChart days={currentReport.days} property={!!listingId}/> : <div className="analytics-chart analytics-loading-chart"><Skeleton/></div>}</section>
        {listingId ? <section className="analytics-summary"><h2>Performance Summary</h2>
          {property ? <p>This listing received {views.toLocaleString()} views and {saves.toLocaleString()} saves this week. The previous week recorded {property.previous_views.toLocaleString()} views and {property.previous_saves.toLocaleString()} saves.</p> : <Skeleton/>}
        </section> : <section className="analytics-inquiry-card">
          <h2>Inquiry Breakdown</h2>
          <div className="analytics-legend">
            <span>New ({currentReport?.breakdown?.new ?? '…'})</span>
            <span>Responded ({currentReport?.breakdown?.responded ?? '…'})</span>
          </div>
          <div className="analytics-breakdown">
            {currentReport?.breakdown ? <div className="analytics-ring" style={{background: inquiries ? `conic-gradient(#000080 ${100 * currentReport.breakdown.new / inquiries}%, #42bb86 0)` : '#e3e4e7'}}>
              <span>Total<strong>{inquiries}</strong></span>
            </div> : <div className="analytics-ring analytics-loading-ring"><Skeleton/></div>}
          </div>
        </section>}</>}
        {!listingId && <section className="analytics-properties"><header><h2>Individual Listing Performance</h2>{!allListings && <Link href={allListingsUrl}>View all listings <ArrowRight size={14}/></Link>}</header>
          <div className="analytics-scroll"><table><thead><tr>{['Properties','Views','Saves','Inquiries',''].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>
          {loading && Array.from({ length: allListings ? pageSize : 4 }, (_, row) => <tr key={row} aria-hidden="true">
            <td><div className="analytics-property"><Skeleton variant="photo"/><div className="dashboard-skeleton-copy"><Skeleton/><Skeleton variant="short"/></div></div></td>
            {['views','saves','inquiries','details'].map(column => <td key={column}><Skeleton variant="short"/></td>)}
          </tr>)}
          {rows.map(p => {const photos=listings?.find(l => l.id === p.id)?.images; const photo=photos?.find(i => i.is_primary) || photos?.[0]; const src=photo?.thumbnail_cdn_url || photo?.cdn_url;
            return <tr key={p.id}><td><div className="analytics-property">{src && /^(https?:\/\/|\/(?!\/))/i.test(src) ? /* eslint-disable-next-line @next/next/no-img-element */
              <img src={src} alt=""/> : <House size={28}/>}<div><b>{p.title}</b><small><MapPin size={12}/>{[p.city,p.state].filter(Boolean).join(', ')}</small></div></div></td><td>{p.views}</td><td>{p.saves}</td><td title="Inquiries are tracked at account level">—</td><td><Link href={(allListings ? backUrl : overviewUrl) + '&property=' + encodeURIComponent(p.id)}>View analytics</Link></td></tr>;})}
          </tbody></table></div>{!loading && !properties.length && <p>Your properties will appear here once you create a listing.</p>}
          {allListings && properties.length > 0 && <footer className="analytics-pager">
            <span>Showing {offset + 1}–{offset + rows.length} of {properties.length} listings</span>
            <nav aria-label="Listing performance pages">
              {page > 1 ? <Link href={allListingsUrl + '&page=' + (page - 1)} scroll={false} aria-label="Previous page"><ChevronLeft size={16}/></Link> : <button disabled aria-label="Previous page"><ChevronLeft size={16}/></button>}
              <span aria-current="page" aria-label={'Page ' + page}>{page}</span>
              {page < pages ? <Link href={allListingsUrl + '&page=' + (page + 1)} scroll={false} aria-label="Next page"><ChevronRight size={16}/></Link> : <button disabled aria-label="Next page"><ChevronRight size={16}/></button>}
            </nav>
          </footer>}
        </section>}
        {!listingId && !allListings && <section className="analytics-insights"><h2><Lightbulb size={20}/>Insights</h2>{loading ? <div className="analytics-loading-insights"><Skeleton/><Skeleton variant="short"/></div> : <><h3>Top performing property</h3><p>{best ? best.title+' leads with '+best.views+' views this week.' : 'No listing views recorded this week.'}</p>
          {attention && <><h3>Needs attention</h3><p>{attention.title} received views but no saves this week.</p></>}
          <button onClick={() => setExpanded(v => !v)} aria-expanded={expanded}>{expanded ? 'Hide insights' : 'View all insights'}</button>
          {expanded && currentReport?.breakdown && <><h3>Inquiry follow-up</h3><p>{currentReport.breakdown.new ? currentReport.breakdown.new+' new conversations are awaiting a reply for this period.' : 'No unanswered inquiries for this period.'}</p><Link href="/dashboard?view=messages">Open Messages</Link></>}</>}
        </section>}</div></>}
  </section>;
}
