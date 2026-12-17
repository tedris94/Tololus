import { FormEvent, useEffect, useState } from 'react';
import { api } from '../services/api';
import { btnPrimary, inputClass } from './CrudHelpers';
import { EmptyState, PageHeader, ToastBanner } from './ui';

type AuditRow = {
  id: number;
  action: string;
  entity?: string | null;
  entity_id?: number | null;
  actor_name?: string | null;
  actor_email?: string | null;
  created_at?: string;
};

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

export function AuditAdmin() {
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  async function load(search = q) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    const res = await api.get<{ data: AuditRow[] }>(`/api/admin/audit?${params}`);
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    load().catch((err) => setError(errMsg(err)));
  }

  return (
    <div>
      <PageHeader
        title="Audit log"
        subtitle="Recent administrative actions."
        actions={
          <form onSubmit={onSearch} className="flex gap-2">
            <input className={inputClass + ' w-52'} value={q} placeholder="Action or entity…" onChange={(e) => setQ(e.target.value)} />
            <button className={btnPrimary} type="submit">Search</button>
          </form>
        }
      />
      <ToastBanner message={error} onClose={() => setError('')} />
      {!rows.length ? (
        <EmptyState title="No audit entries" body="Actions will be recorded as people use the admin." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">When</th>
                <th className="px-4 py-2">Actor</th>
                <th className="px-4 py-2">Action</th>
                <th className="px-4 py-2">Entity</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2 text-muted">{row.created_at ? new Date(row.created_at).toLocaleString() : '—'}</td>
                  <td className="px-4 py-2">{row.actor_name || row.actor_email || 'System'}</td>
                  <td className="px-4 py-2 font-medium">{row.action}</td>
                  <td className="px-4 py-2">
                    {row.entity || '—'}
                    {row.entity_id ? ` #${row.entity_id}` : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
