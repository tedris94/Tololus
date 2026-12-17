import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { EmptyState, PageHeader } from './ui';

type DashboardPayload = {
  widgets: Record<string, number>;
  unreadNotifications: number;
};

const LABELS: Record<string, { label: string; href: string }> = {
  users: { label: 'Users', href: '/admin/users' },
  insightDrafts: { label: 'Insight drafts', href: '/admin/insights' },
  employees: { label: 'Active employees', href: '/admin/employees' },
  leavePending: { label: 'Leave pending', href: '/admin/leave' },
  applicationsNew: { label: 'New applications', href: '/admin/applications' },
  ticketsOpen: { label: 'Open tickets', href: '/admin/tickets' },
  enquiriesNew: { label: 'New enquiries', href: '/admin/enquiries' },
};

export function Dashboard() {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<DashboardPayload>('/api/admin/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load dashboard'));
  }, []);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!data) return <p className="text-sm text-muted">Loading dashboard…</p>;

  const entries = Object.entries(data.widgets);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Counts available for your capabilities." />
      {!entries.length && (
        <EmptyState title="No widgets yet" body="Your role does not include dashboard counts, or there is nothing to show." />
      )}
      <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 ${entries.length ? '' : 'mt-4'}`}>
        {entries.map(([key, value]) => {
          const meta = LABELS[key] || { label: key, href: '/admin' };
          return (
            <Link key={key} to={meta.href} className="rounded-xl border border-line bg-white p-5 hover:border-brand/40">
              <p className="text-sm text-muted">{meta.label}</p>
              <p className="mt-2 font-display text-3xl font-bold text-ink">{value}</p>
            </Link>
          );
        })}
        <Link to="/admin/notifications" className="rounded-xl border border-line bg-white p-5 hover:border-brand/40">
          <p className="text-sm text-muted">Unread notifications</p>
          <p className="mt-2 font-display text-3xl font-bold text-ink">{data.unreadNotifications}</p>
        </Link>
      </div>
    </div>
  );
}
