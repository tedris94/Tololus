import { FormEvent, useEffect, useState } from 'react';
import { api } from '../services/api';
import { btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';
import { ConfirmButton, EmptyState, PageHeader, StatusBadge, ToastBanner } from './ui';
import { useAuth } from '../context/AuthContext';

type Department = {
  id: number;
  name: string;
  code?: string | null;
  description?: string | null;
  is_active?: boolean;
};

type Employee = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  department_id?: number | null;
  department_name?: string | null;
  position_title?: string | null;
  employee_code?: string | null;
  hire_date?: string | null;
  employment_status?: string;
  work_location?: string | null;
};

type LeaveType = { id: number; name: string };
type LeaveRequest = {
  id: number;
  first_name: string;
  last_name: string;
  leave_type_name: string;
  start_date: string;
  end_date: string;
  days: number;
  status: string;
  reason?: string | null;
};

type Page<T> = { data: T[]; meta?: { total: number; page: number; pageCount: number } };

function errMsg(err: unknown) {
  return err instanceof Error ? err.message : 'Request failed';
}

export function DepartmentsAdmin() {
  const [rows, setRows] = useState<Department[]>([]);
  const [editing, setEditing] = useState<Partial<Department> | null>(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  async function load() {
    const res = await api.get<{ data: Department[] }>('/api/admin/departments');
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
  }, []);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const body = {
      name: editing.name,
      code: editing.code || null,
      description: editing.description || null,
      is_active: editing.is_active !== false,
    };
    try {
      if (editing.id) await api.put(`/api/admin/departments/${editing.id}`, body);
      else await api.post('/api/admin/departments', body);
      setEditing(null);
      setToast('Department saved.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  async function remove(id: number) {
    setError('');
    try {
      await api.delete(`/api/admin/departments/${id}`);
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Organise teams across TGR."
        actions={
          <button type="button" className={btnPrimary} onClick={() => setEditing({ name: '', is_active: true })}>
            Add department
          </button>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {editing && (
        <form onSubmit={save} className="mb-4 grid gap-3 rounded-xl border border-line bg-white p-4 md:grid-cols-2">
          <Field label="Name">
            <input className={inputClass} required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
          </Field>
          <Field label="Code">
            <input className={inputClass} value={editing.code || ''} onChange={(e) => setEditing({ ...editing, code: e.target.value })} />
          </Field>
          <Field label="Description">
            <input className={inputClass} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 self-end text-sm">
            <input type="checkbox" checked={editing.is_active !== false} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} />
            Active
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPrimary} type="submit">Save</button>
            <button className={btnGhost} type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      {!rows.length ? (
        <EmptyState title="No departments" body="Add a department to start assigning employees." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Code</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2 font-medium">{row.name}</td>
                  <td className="px-4 py-2">{row.code || '—'}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={row.is_active === false ? 'closed' : 'active'} />
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button type="button" className={btnGhost} onClick={() => setEditing(row)}>Edit</button>
                    <ConfirmButton className={`${btnGhost} ml-2`} confirmText="Delete this department?" onConfirm={() => remove(row.id)}>
                      Delete
                    </ConfirmButton>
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

const emptyEmployee = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department_id: '' as number | '',
  employee_code: '',
  hire_date: '',
  employment_status: 'active',
  work_location: '',
};

export function EmployeesAdmin() {
  const [rows, setRows] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<typeof emptyEmployee & { id?: number } | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  async function load(search = q) {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    const res = await api.get<Page<Employee>>(`/api/admin/employees?${params}`);
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
    api.get<{ data: Department[] }>('/api/admin/departments').then((r) => setDepartments(r.data || [])).catch(() => undefined);
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setError('');
    const body = {
      first_name: editing.first_name,
      last_name: editing.last_name,
      email: editing.email,
      phone: editing.phone || null,
      department_id: editing.department_id === '' ? null : Number(editing.department_id),
      employee_code: editing.employee_code || null,
      hire_date: editing.hire_date || null,
      employment_status: editing.employment_status || 'active',
      work_location: editing.work_location || null,
    };
    try {
      if (editing.id) await api.put(`/api/admin/employees/${editing.id}`, body);
      else await api.post('/api/admin/employees', body);
      setEditing(null);
      setToast('Employee saved.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Employees"
        subtitle="Staff records linked to departments."
        actions={
          <div className="flex gap-2">
            <input className={inputClass + ' w-48'} value={q} placeholder="Search…" onChange={(e) => setQ(e.target.value)} />
            <button type="button" className={btnGhost} onClick={() => load().catch((e) => setError(errMsg(e)))}>Search</button>
            <button type="button" className={btnPrimary} onClick={() => setEditing({ ...emptyEmployee })}>Add employee</button>
          </div>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {editing && (
        <form onSubmit={save} className="mb-4 grid gap-3 rounded-xl border border-line bg-white p-4 md:grid-cols-2">
          <Field label="First name"><input className={inputClass} required value={editing.first_name} onChange={(e) => setEditing({ ...editing, first_name: e.target.value })} /></Field>
          <Field label="Last name"><input className={inputClass} required value={editing.last_name} onChange={(e) => setEditing({ ...editing, last_name: e.target.value })} /></Field>
          <Field label="Email"><input className={inputClass} type="email" required value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
          <Field label="Phone"><input className={inputClass} value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
          <Field label="Department">
            <select className={inputClass} value={editing.department_id} onChange={(e) => setEditing({ ...editing, department_id: e.target.value ? Number(e.target.value) : '' })}>
              <option value="">None</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <Field label="Employee code"><input className={inputClass} value={editing.employee_code} onChange={(e) => setEditing({ ...editing, employee_code: e.target.value })} /></Field>
          <Field label="Hire date"><input className={inputClass} type="date" value={editing.hire_date?.slice(0, 10) || ''} onChange={(e) => setEditing({ ...editing, hire_date: e.target.value })} /></Field>
          <Field label="Status">
            <select className={inputClass} value={editing.employment_status} onChange={(e) => setEditing({ ...editing, employment_status: e.target.value })}>
              {['active', 'on_leave', 'terminated'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="Work location"><input className={inputClass} value={editing.work_location} onChange={(e) => setEditing({ ...editing, work_location: e.target.value })} /></Field>
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPrimary} type="submit">Save</button>
            <button className={btnGhost} type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
      {!rows.length ? (
        <EmptyState title="No employees" body="Add a record or adjust the search." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Department</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2">
                    <p className="font-medium">{row.first_name} {row.last_name}</p>
                    <p className="text-xs text-muted">{row.email}</p>
                  </td>
                  <td className="px-4 py-2">{row.department_name || '—'}</td>
                  <td className="px-4 py-2"><StatusBadge status={row.employment_status} /></td>
                  <td className="px-4 py-2 text-right">
                    <button
                      type="button"
                      className={btnGhost}
                      onClick={() =>
                        setEditing({
                          id: row.id,
                          first_name: row.first_name,
                          last_name: row.last_name,
                          email: row.email,
                          phone: row.phone || '',
                          department_id: row.department_id || '',
                          employee_code: row.employee_code || '',
                          hire_date: row.hire_date || '',
                          employment_status: row.employment_status || 'active',
                          work_location: row.work_location || '',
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

export function LeaveAdmin() {
  const { hasCapability } = useAuth();
  const canApprove = hasCapability('leave.approve');
  const canRequest = hasCapability('leave.request') || canApprove;
  const [rows, setRows] = useState<LeaveRequest[]>([]);
  const [types, setTypes] = useState<LeaveType[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [open, setOpen] = useState(false);

  async function load(next = status) {
    const params = new URLSearchParams();
    if (next) params.set('status', next);
    const res = await api.get<Page<LeaveRequest>>(`/api/admin/leave-requests?${params}`);
    setRows(res.data || []);
  }

  useEffect(() => {
    load().catch((e) => setError(errMsg(e)));
    api.get<{ data: LeaveType[] }>('/api/admin/leave-types').then((r) => setTypes(r.data || [])).catch(() => undefined);
  }, []);

  async function decide(id: number, next: 'approved' | 'rejected') {
    setError('');
    try {
      await api.post(`/api/admin/leave-requests/${id}/decide`, { status: next });
      setToast(`Leave ${next}.`);
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError('');
    try {
      await api.post('/api/admin/leave-requests', {
        leave_type_id: Number(fd.get('leave_type_id')),
        start_date: String(fd.get('start_date')),
        end_date: String(fd.get('end_date')),
        reason: String(fd.get('reason') || '') || undefined,
      });
      setOpen(false);
      setToast('Leave request submitted.');
      await load();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  return (
    <div>
      <PageHeader
        title="Leave"
        subtitle="Requests and decisions."
        actions={
          <div className="flex gap-2">
            <select className={inputClass + ' w-40'} value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {['pending', 'approved', 'rejected'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button type="button" className={btnGhost} onClick={() => load().catch((err) => setError(errMsg(err)))}>Filter</button>
            {canRequest && (
              <button type="button" className={btnPrimary} onClick={() => setOpen((v) => !v)}>Request leave</button>
            )}
          </div>
        }
      />
      <ToastBanner message={toast} tone="success" onClose={() => setToast('')} />
      <ToastBanner message={error} onClose={() => setError('')} />
      {open && (
        <form onSubmit={create} className="mb-4 grid gap-3 rounded-xl border border-line bg-white p-4 md:grid-cols-2">
          <Field label="Type">
            <select name="leave_type_id" required className={inputClass}>
              <option value="">Select</option>
              {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
          <Field label="Reason"><input name="reason" className={inputClass} /></Field>
          <Field label="Start"><input name="start_date" type="date" required className={inputClass} /></Field>
          <Field label="End"><input name="end_date" type="date" required className={inputClass} /></Field>
          <div className="md:col-span-2">
            <button className={btnPrimary} type="submit">Submit</button>
          </div>
        </form>
      )}
      {!rows.length ? (
        <EmptyState title="No leave requests" body="Requests you can see will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-2">Employee</th>
                <th className="px-4 py-2">Type</th>
                <th className="px-4 py-2">Dates</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-line/70">
                  <td className="px-4 py-2 font-medium">{row.first_name} {row.last_name}</td>
                  <td className="px-4 py-2">{row.leave_type_name}</td>
                  <td className="px-4 py-2">{String(row.start_date).slice(0, 10)} – {String(row.end_date).slice(0, 10)} ({row.days}d)</td>
                  <td className="px-4 py-2"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-2 text-right">
                    {canApprove && row.status === 'pending' && (
                      <span className="inline-flex gap-2">
                        <button type="button" className={btnPrimary} onClick={() => decide(row.id, 'approved')}>Approve</button>
                        <button type="button" className={btnGhost} onClick={() => decide(row.id, 'rejected')}>Reject</button>
                      </span>
                    )}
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
