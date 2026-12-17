import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { btnGhost, btnPrimary } from './CrudHelpers';
import { EmptyState, PageHeader, ToastBanner } from './ui';

type Notice = {
  id: number;
  title: string;
  body?: string | null;
  link?: string | null;
  type?: string;
  read_at?: string | null;
  created_at?: string;
};

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

export function NotificationsAdmin() {
  const [rows, setRows] = useState<Notice[]>([]);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  async function load() {
    const res = await api.get<{ data: Notice[] }>('/api/admin/notifications?pageSize=50');
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  async function markRead(id: number) {
    setError('');
    try {
      await api.post(`/api/admin/notifications/${id}/read`);
      setToast('Marked as read.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  async function markAll() {
    setError('');
    try {
      await api.post('/api/admin/notifications/read-all');
      setToast('All notifications marked read.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Alerts for your account."
        actions={
          <button type="button" className={btnPrimary} onClick={markAll}>
            Mark all read
          </button>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {!rows.length ? (
        <EmptyState title="No notifications" body="You are up to date." />
      ) : (
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.id} className={`rounded-xl border px-4 py-3 ${row.read_at ? 'border-line bg-white' : 'border-brand/30 bg-brand/5'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{row.title}</p>
                  {row.body && <p className="mt-1 text-sm text-muted">{row.body}</p>}
                  <p className="mt-1 text-xs text-muted">
                    {row.type || 'notice'}
                    {row.created_at ? ` · ${new Date(row.created_at).toLocaleString()}` : ''}
                  </p>
                  {row.link && (
                    <Link to={row.link} className="mt-2 inline-block text-sm font-semibold text-brand">
                      Open
                    </Link>
                  )}
                </div>
                {!row.read_at && (
                  <button type="button" className={btnGhost} onClick={() => markRead(row.id)}>
                    Mark read
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
