import { FormEvent, useEffect, useState } from 'react';
import { api } from '../services/api';
import { btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';
import { EmptyState, PageHeader, StatusBadge, ToastBanner } from './ui';

type Vacancy = {
  id: number;
  title: string;
  slug?: string;
  location?: string | null;
  employment_type?: string;
  summary?: string | null;
  description?: string;
  requirements?: string | null;
  status?: string;
  closes_at?: string | null;
};

type Application = {
  id: number;
  full_name: string;
  email: string;
  phone?: string | null;
  status: string;
  vacancy_title?: string;
  created_at?: string;
  cover_letter?: string | null;
};

type Page<T> = { data: T[] };

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

const blankVacancy = {
  title: '',
  location: '',
  employment_type: 'full_time',
  summary: '',
  description: '',
  requirements: '',
  status: 'draft',
  closes_at: '',
};

export function VacanciesAdmin() {
  const [rows, setRows] = useState<Vacancy[]>([]);
  const [editing, setEditing] = useState<(typeof blankVacancy & { id?: number }) | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  async function load() {
    const res = await api.get<Page<Vacancy>>('/api/admin/vacancies');
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const body = {
      title: editing.title,
      location: editing.location || null,
      employment_type: editing.employment_type || 'full_time',
      summary: editing.summary || null,
      description: editing.description,
      requirements: editing.requirements || null,
      status: editing.status,
      closes_at: editing.closes_at || null,
    };
    try {
      if (editing.id) await api.put(`/api/admin/vacancies/${editing.id}`, body);
      else await api.post('/api/admin/vacancies', body);
      setEditing(null);
      setToast('Vacancy saved.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Vacancies"
        subtitle="Published roles appear on the public careers page."
        actions={
          <button type="button" className={btnPrimary} onClick={() => setEditing({ ...blankVacancy })}>
            Add vacancy
          </button>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {editing && (
        <form onSubmit={save} className="mb-4 grid gap-3 rounded-xl border border-line bg-white p-4">
          <Field label="Title"><input className={inputClass} required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Location"><input className={inputClass} value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></Field>
            <Field label="Type">
              <select className={inputClass} value={editing.employment_type} onChange={(e) => setEditing({ ...editing, employment_type: e.target.value })}>
                {['full_time', 'part_time', 'contract', 'internship'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select className={inputClass} value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                {['draft', 'published', 'closed'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Summary"><input className={inputClass} value={editing.summary} onChange={(e) => setEditing({ ...editing, summary: e.target.value })} /></Field>
          <Field label="Description"><textarea className={inputClass} required rows={4} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
          <Field label="Requirements"><textarea className={inputClass} rows={3} value={editing.requirements} onChange={(e) => setEditing({ ...editing, requirements: e.target.value })} /></Field>
          <Field label="Closes"><input className={inputClass} type="date" value={editing.closes_at?.slice(0, 10) || ''} onChange={(e) => setEditing({ ...editing, closes_at: e.target.value })} /></Field>
          <div className="flex gap-2">
            <button className={btnPrimary} type="submit">Save</button>
            <button className={btnGhost} type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      {!rows.length ? (
        <EmptyState title="No vacancies" body="Create a role to start receiving applications." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Title</th>
                <th className="px-4 py-2">Location</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2 font-medium">{row.title}</td>
                  <td className="px-4 py-2">{row.location || '—'}</td>
                  <td className="px-4 py-2"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-2 text-right">
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() =>
                        setEditing({
                          id: row.id,
                          title: row.title,
                          location: row.location || '',
                          employment_type: row.employment_type || 'full_time',
                          summary: row.summary || '',
                          description: row.description || '',
                          requirements: row.requirements || '',
                          status: row.status || 'draft',
                          closes_at: row.closes_at || '',
                        })
                      }
                    >
                      Edit
                    </button>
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

const STATUSES = ['submitted', 'screening', 'interview', 'offer', 'hired', 'rejected', 'withdrawn'];

export function ApplicationsAdmin() {
  const [rows, setRows] = useState<Application[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  async function load(next = status) {
    const params = new URLSearchParams();
    if (next) params.set('status', next);
    const res = await api.get<Page<Application>>(`/api/admin/applications?${params}`);
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  async function update(id: number, next: string) {
    setError('');
    try {
      await api.patch(`/api/admin/applications/${id}`, { status: next });
      setToast('Application updated.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle="Candidates who applied through careers."
        actions={
          <div className="flex gap-2">
            <select className={inputClass + ' w-44'} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" className={btnGhost} onClick={() => load().catch((err) => setError(errMsg(err)))}>Filter</button>
          </div>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {!rows.length ? (
        <EmptyState title="No applications" body="Applications appear after someone applies on the careers page." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Candidate</th>
                <th className="px-4 py-2">Role</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2">
                    <p className="font-medium">{row.full_name}</p>
                    <p className="text-xs text-muted">{row.email}</p>
                  </td>
                  <td className="px-4 py-2">{row.vacancy_title || '—'}</td>
                  <td className="px-4 py-2">
                    <select className={inputClass + ' w-40'} value={row.status} onChange={(e) => update(row.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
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
