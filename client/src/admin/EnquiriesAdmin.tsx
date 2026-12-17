import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { AdminCard, btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';

type Enquiry = {
  id: number;
  name: string;
  email: string;
  subject: string;
  status: string;
  business_division: string;
  enquiry_type: string;
  message: string;
  created_at: string;
  phone?: string;
  organization?: string;
  notes?: Array<{ id: number; note: string; admin_name?: string; created_at: string }>;
};

export function EnquiriesAdmin() {
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  async function load() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (status) params.set('status', status);
    const res = await api.get<{ data: Enquiry[] }>(`/api/admin/enquiries?${params}`);
    setRows(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function open(id: number) {
    const res = await api.get<{ data: Enquiry }>(`/api/admin/enquiries/${id}`);
    setSelected(res.data);
  }

  async function updateStatus(next: string) {
    if (!selected) return;
    await api.patch(`/api/admin/enquiries/${selected.id}`, { status: next });
    await open(selected.id);
    await load();
  }

  async function addNote(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected) return;
    const fd = new FormData(e.currentTarget);
    await api.post(`/api/admin/enquiries/${selected.id}/notes`, { note: fd.get('note') });
    e.currentTarget.reset();
    await open(selected.id);
  }

  async function remove(id: number) {
    if (!confirm('Delete this enquiry?')) return;
    await api.delete(`/api/admin/enquiries/${id}`);
    setSelected(null);
    await load();
  }

  async function markSpam() {
    if (!selected) return;
    setActionError('');
    try {
      await api.post(`/api/admin/enquiries/${selected.id}/spam`, { is_spam: true });
      setNotice('Marked as spam.');
      await open(selected.id);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not mark spam');
    }
  }

  async function convertTicket() {
    if (!selected) return;
    setActionError('');
    try {
      const res = await api.post<{ ref?: string }>(`/api/admin/enquiries/${selected.id}/convert-ticket`);
      setNotice(res.ref ? `Converted to ticket ${res.ref}.` : 'Converted to a ticket.');
      await open(selected.id);
      await load();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not convert enquiry');
    }
  }

  return (
    <AdminCard
      title="Enquiries"
      actions={
        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
            className={inputClass + ' w-48'}
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass + ' w-40'}>
            <option value="">All statuses</option>
            {['new', 'pending', 'in_progress', 'completed', 'archived'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="button" className={btnPrimary} onClick={load}>
            Filter
          </button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-muted">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Subject</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-zinc-100 hover:bg-zinc-50">
                  <td className="py-2 pr-3">
                    <button type="button" className="font-medium text-brand" onClick={() => open(r.id)}>
                      {r.name}
                    </button>
                    <div className="text-xs text-muted">{r.email}</div>
                  </td>
                  <td className="py-2 pr-3">{r.subject}</td>
                  <td className="py-2 capitalize">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="rounded-lg border border-zinc-200 p-4">
          {!selected ? (
            <p className="text-sm text-muted">Select an enquiry to view details.</p>
          ) : (
            <div className="space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{selected.subject}</h2>
                  <p className="text-muted">
                    {selected.name} · {selected.email}
                  </p>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" className={btnGhost} onClick={markSpam}>
                    Spam
                  </button>
                  <button type="button" className={btnGhost} onClick={convertTicket}>
                    Convert to ticket
                  </button>
                  <button type="button" className={btnGhost} onClick={() => remove(selected.id)}>
                    Delete
                  </button>
                </div>
              </div>
              {notice && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">{notice}</p>}
              {actionError && <p className="rounded-lg bg-red-50 px-3 py-2 text-red-700">{actionError}</p>}
              <p>
                <strong>Division:</strong> {selected.business_division}
              </p>
              <p>
                <strong>Type:</strong> {selected.enquiry_type}
              </p>
              <p className="whitespace-pre-wrap rounded-lg bg-zinc-50 p-3">{selected.message}</p>
              <Field label="Status">
                <select
                  className={inputClass}
                  value={selected.status}
                  onChange={(e) => updateStatus(e.target.value)}
                >
                  {['new', 'pending', 'in_progress', 'completed', 'archived'].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>
              <div>
                <h3 className="font-semibold">Internal notes</h3>
                <ul className="mt-2 space-y-2">
                  {(selected.notes || []).map((n) => (
                    <li key={n.id} className="rounded bg-zinc-50 p-2">
                      <p>{n.note}</p>
                      <p className="text-xs text-muted">
                        {n.admin_name || 'Admin'} · {new Date(n.created_at).toLocaleString()}
                      </p>
                    </li>
                  ))}
                </ul>
                <form onSubmit={addNote} className="mt-3 flex gap-2">
                  <input name="note" required className={inputClass} placeholder="Add note…" />
                  <button type="submit" className={btnPrimary}>
                    Add
                  </button>
                </form>
              </div>
              <Link to={`mailto:${selected.email}`} className="text-brand">
                Reply by email
              </Link>
            </div>
          )}
        </div>
      </div>
    </AdminCard>
  );
}
