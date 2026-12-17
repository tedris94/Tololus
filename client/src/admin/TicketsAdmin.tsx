import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';
import { EmptyState, PageHeader, StatusBadge, ToastBanner } from './ui';

type Ticket = {
  id: number;
  ref: string;
  subject: string;
  description?: string;
  status: string;
  priority?: string;
  requester_name?: string;
  requester_email?: string;
  created_at?: string;
};

type Message = {
  id: number;
  body: string;
  is_internal?: boolean;
  created_at?: string;
  author_id?: number | null;
};

const STATUSES = ['open', 'pending', 'in_progress', 'resolved', 'closed'];

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

export function TicketsAdmin() {
  const { id } = useParams();
  if (id) return <TicketDetail id={Number(id)} />;
  return <TicketList />;
}

function TicketList() {
  const [rows, setRows] = useState<Ticket[]>([]);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  async function load() {
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q) params.set('search', q);
    const res = await api.get<{ data: Ticket[] }>(`/api/admin/tickets?${params}`);
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError('');
    try {
      await api.post('/api/admin/tickets', {
        subject: String(fd.get('subject')),
        description: String(fd.get('description')),
        priority: String(fd.get('priority') || 'normal'),
      });
      setCreating(false);
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Tickets"
        subtitle="Support requests and follow-up."
        actions={
          <div className="flex flex-wrap gap-2">
            <input className={inputClass + ' w-40'} value={q} placeholder="Search…" onChange={(e) => setQ(e.target.value)} />
            <select className={inputClass + ' w-36'} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" className={btnGhost} onClick={() => load().catch((err) => setError(errMsg(err)))}>Filter</button>
            <button type="button" className={btnPrimary} onClick={() => setCreating((v) => !v)}>New ticket</button>
          </div>
        }
      />
      <ToastBanner message={error} onClose={() => setError('')} />
      {creating && (
        <form onSubmit={create} className="mb-4 grid gap-3 rounded-xl border border-line bg-white p-4">
          <Field label="Subject"><input name="subject" required className={inputClass} /></Field>
          <Field label="Priority">
            <select name="priority" className={inputClass} defaultValue="normal">
              {['low', 'normal', 'high', 'urgent'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Description"><textarea name="description" required rows={4} className={inputClass} /></Field>
          <button className={btnPrimary} type="submit">Create</button>
        </form>
      )}
      {!rows.length ? (
        <EmptyState title="No tickets" body="Open a ticket or wait for enquiries to be converted." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Ref</th>
                <th className="px-4 py-2">Subject</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2">
                    <Link to={`/admin/tickets/${row.id}`} className="font-semibold text-brand">{row.ref}</Link>
                  </td>
                  <td className="px-4 py-2">
                    <p>{row.subject}</p>
                    <p className="text-xs text-muted">{row.requester_name || row.requester_email}</p>
                  </td>
                  <td className="px-4 py-2"><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function TicketDetail({ id }: { id: number }) {
  const { hasCapability } = useAuth();
  const canManage = hasCapability('tickets.manage');
  const [ticket, setTicket] = useState<(Ticket & { messages?: Message[] }) | null>(null);
  const [error, setError] = useState('');

  async function load() {
    const res = await api.get<Ticket & { messages?: Message[] }>(`/api/admin/tickets/${id}`);
    setTicket(res);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, [id]);

  async function updateStatus(status: string) {
    setError('');
    try {
      await api.patch(`/api/admin/tickets/${id}`, { status });
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  async function reply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError('');
    try {
      await api.post(`/api/admin/tickets/${id}/messages`, {
        body: String(fd.get('body')),
        is_internal: fd.get('is_internal') === 'on',
      });
      e.currentTarget.reset();
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  if (error && !ticket) return <p className="text-sm text-red-700">{error}</p>;
  if (!ticket) return <p className="text-sm text-muted">Loading ticket…</p>;

  return (
    <div>
      <PageHeader
        title={ticket.subject}
        subtitle={`${ticket.ref} · ${ticket.requester_name || ''} ${ticket.requester_email || ''}`}
        actions={<Link to="/admin/tickets" className={btnGhost}>Back to list</Link>}
      />
      <ToastBanner message={error} onClose={() => setError('')} />
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          {(ticket.messages || []).map((m) => (
            <article key={m.id} className={`rounded-xl border p-4 text-sm ${m.is_internal ? 'border-amber-200 bg-amber-50' : 'border-line bg-white'}`}>
              <p className="mb-2 text-xs text-muted">
                {m.is_internal ? 'Internal note' : 'Message'}
                {m.created_at ? ` · ${new Date(m.created_at).toLocaleString()}` : ''}
              </p>
              <p className="whitespace-pre-wrap">{m.body}</p>
            </article>
          ))}
          {!ticket.messages?.length && <EmptyState title="No messages" />}
          <form onSubmit={reply} className="rounded-xl border border-line bg-white p-4">
            <Field label="Reply">
              <textarea name="body" required rows={4} className={inputClass} />
            </Field>
            {canManage && (
              <label className="mt-2 flex items-center gap-2 text-sm text-muted">
                <input name="is_internal" type="checkbox" /> Internal note
              </label>
            )}
            <button className={`${btnPrimary} mt-3`} type="submit">Send</button>
          </form>
        </div>
        <aside className="h-fit rounded-xl border border-line bg-white p-4">
          <p className="text-sm font-semibold">Status</p>
          <div className="mt-2"><StatusBadge status={ticket.status} /></div>
          {canManage ? (
            <select className={`${inputClass} mt-3`} value={ticket.status} onChange={(e) => updateStatus(e.target.value)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          ) : null}
          {ticket.priority && <p className="mt-3 text-sm text-muted">Priority: {ticket.priority}</p>}
        </aside>
      </div>
    </div>
  );
}
