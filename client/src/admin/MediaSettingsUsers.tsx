import { FormEvent, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AdminCard, btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';

type Media = { id: number; path: string; original_name?: string; alt?: string; mime?: string; created_at: string };

export function MediaAdmin() {
  const [rows, setRows] = useState<Media[]>([]);
  async function load() {
    setRows((await api.get<{ data: Media[] }>('/api/admin/media')).data);
  }
  useEffect(() => {
    load();
  }, []);

  async function onUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('file') as File;
    if (!file) return;
    await api.upload('/api/admin/media', file, String(fd.get('alt') || ''));
    e.currentTarget.reset();
    await load();
  }

  return (
    <AdminCard title="Media">
      <form onSubmit={onUpload} className="mb-6 flex flex-wrap items-end gap-3 rounded-lg border border-zinc-200 p-4">
        <Field label="Image file">
          <input name="file" type="file" accept="image/*" required className="text-sm" />
        </Field>
        <Field label="Alt text">
          <input name="alt" className={inputClass} />
        </Field>
        <button type="submit" className={btnPrimary}>
          Upload
        </button>
      </form>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((m) => (
          <div key={m.id} className="rounded-lg border border-zinc-200 p-3">
            <img src={m.path} alt={m.alt || ''} className="h-32 w-full rounded object-cover" loading="lazy" />
            <p className="mt-2 truncate text-xs text-muted">{m.original_name || m.path}</p>
            <button
              type="button"
              className="mt-2 text-sm text-red-600"
              onClick={async () => {
                if (confirm('Delete media?')) {
                  await api.delete(`/api/admin/media/${m.id}`);
                  await load();
                }
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}

type ContactSettings = {
  email?: string;
  phone?: string;
  address?: string;
  hours?: string;
  map_link?: string;
};
type BrandSettings = {
  name?: string;
  shortName?: string;
  tagline?: string;
  footerBlurb?: string;
};
type SeoSettings = {
  defaultTitle?: string;
  defaultDescription?: string;
  ogImage?: string;
};

export function SettingsAdmin() {
  const [contact, setContact] = useState<ContactSettings>({});
  const [brand, setBrand] = useState<BrandSettings>({});
  const [seo, setSeo] = useState<SeoSettings>({});
  const [social, setSocial] = useState<Record<string, string>>({});
  const [advanced, setAdvanced] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get<{ data: Record<string, unknown> }>('/api/admin/settings').then((r) => {
      const d = r.data || {};
      setContact((d.contact as ContactSettings) || {});
      setBrand((d.brand as BrandSettings) || {});
      setSeo((d.seo as SeoSettings) || {});
      setSocial((d.social as Record<string, string>) || {});
      setAdvanced(JSON.stringify(d, null, 2));
    });
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    setMsg('');
    try {
      const payload = showAdvanced
        ? (JSON.parse(advanced) as Record<string, unknown>)
        : { contact, brand, seo, social };
      await api.put('/api/admin/settings', payload);
      setMsg('Settings saved.');
      setAdvanced(JSON.stringify(payload, null, 2));
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed');
    }
  }

  return (
    <AdminCard title="Website Settings">
      <p className="mb-4 text-sm text-muted">Structured contact, brand, and SEO settings for the public site.</p>
      <form onSubmit={save} className="space-y-6">
        <section className="grid gap-3 md:grid-cols-2">
          <h2 className="md:col-span-2 text-sm font-semibold uppercase tracking-wide text-muted">Brand</h2>
          <Field label="Site name">
            <input className={inputClass} value={brand.name || ''} onChange={(e) => setBrand({ ...brand, name: e.target.value })} />
          </Field>
          <Field label="Short name">
            <input className={inputClass} value={brand.shortName || ''} onChange={(e) => setBrand({ ...brand, shortName: e.target.value })} />
          </Field>
          <Field label="Tagline">
            <input className={inputClass} value={brand.tagline || ''} onChange={(e) => setBrand({ ...brand, tagline: e.target.value })} />
          </Field>
          <Field label="Footer blurb">
            <input className={inputClass} value={brand.footerBlurb || ''} onChange={(e) => setBrand({ ...brand, footerBlurb: e.target.value })} />
          </Field>
        </section>
        <section className="grid gap-3 md:grid-cols-2">
          <h2 className="md:col-span-2 text-sm font-semibold uppercase tracking-wide text-muted">Contact</h2>
          <Field label="Email">
            <input className={inputClass} type="email" value={contact.email || ''} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <input className={inputClass} value={contact.phone || ''} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
          </Field>
          <Field label="Address">
            <input className={inputClass} value={contact.address || ''} onChange={(e) => setContact({ ...contact, address: e.target.value })} />
          </Field>
          <Field label="Hours">
            <input className={inputClass} value={contact.hours || ''} onChange={(e) => setContact({ ...contact, hours: e.target.value })} />
          </Field>
        </section>
        <section className="grid gap-3 md:grid-cols-2">
          <h2 className="md:col-span-2 text-sm font-semibold uppercase tracking-wide text-muted">SEO defaults</h2>
          <Field label="Default title">
            <input className={inputClass} value={seo.defaultTitle || ''} onChange={(e) => setSeo({ ...seo, defaultTitle: e.target.value })} />
          </Field>
          <Field label="OG image URL">
            <input className={inputClass} value={seo.ogImage || ''} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} />
          </Field>
          <Field label="Default description">
            <textarea className={inputClass} rows={3} value={seo.defaultDescription || ''} onChange={(e) => setSeo({ ...seo, defaultDescription: e.target.value })} />
          </Field>
        </section>
        <section className="grid gap-3 md:grid-cols-2">
          <h2 className="md:col-span-2 text-sm font-semibold uppercase tracking-wide text-muted">Social</h2>
          {['linkedin', 'twitter', 'facebook', 'instagram', 'youtube'].map((key) => (
            <Field key={key} label={key}>
              <input
                className={inputClass}
                value={social[key] || ''}
                onChange={(e) => setSocial({ ...social, [key]: e.target.value })}
              />
            </Field>
          ))}
        </section>
        <div>
          <button type="button" className={btnGhost} onClick={() => setShowAdvanced((v) => !v)}>
            {showAdvanced ? 'Hide advanced JSON' : 'Show advanced JSON'}
          </button>
          {showAdvanced && (
            <textarea className={inputClass + ' mt-3 font-mono'} rows={14} value={advanced} onChange={(e) => setAdvanced(e.target.value)} />
          )}
        </div>
        {msg && <p className="text-sm text-brand">{msg}</p>}
        <button type="submit" className={btnPrimary}>
          Save settings
        </button>
      </form>
    </AdminCard>
  );
}

type NavRow = { id?: number; label: string; href: string; location: 'header' | 'footer'; sort_order?: number; published?: boolean };

export function NavigationAdmin() {
  const [rows, setRows] = useState<NavRow[]>([]);
  const [form, setForm] = useState<NavRow>({ label: '', href: '/', location: 'header', sort_order: 0, published: true });
  const [editing, setEditing] = useState(false);
  async function load() {
    setRows((await api.get<{ data: NavRow[] }>('/api/admin/navigation')).data);
  }
  useEffect(() => {
    load();
  }, []);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/navigation/${form.id}`, form);
    else await api.post('/api/admin/navigation', form);
    setEditing(false);
    await load();
  }
  return (
    <AdminCard
      title="Navigation"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm({ label: '', href: '/', location: 'header', sort_order: 0, published: true });
            setEditing(true);
          }}
        >
          Add item
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Label">
            <input className={inputClass} required value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          </Field>
          <Field label="Href">
            <input className={inputClass} required value={form.href} onChange={(e) => setForm({ ...form, href: e.target.value })} />
          </Field>
          <Field label="Location">
            <select
              className={inputClass}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value as 'header' | 'footer' })}
            >
              <option value="header">header</option>
              <option value="footer">footer</option>
            </select>
          </Field>
          <Field label="Sort order">
            <input
              type="number"
              className={inputClass}
              value={form.sort_order || 0}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
            />
          </Field>
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPrimary} type="submit">
              Save
            </button>
            <button className={btnGhost} type="button" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-muted">
            <th className="py-2">Label</th>
            <th className="py-2">Href</th>
            <th className="py-2">Location</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="py-2">{r.label}</td>
              <td className="py-2">{r.href}</td>
              <td className="py-2">{r.location}</td>
              <td className="py-2">
                <button
                  type="button"
                  className="mr-2 text-brand"
                  onClick={() => {
                    setForm(r);
                    setEditing(true);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="text-red-600"
                  onClick={async () => {
                    if (confirm('Delete?')) {
                      await api.delete(`/api/admin/navigation/${r.id}`);
                      await load();
                    }
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminCard>
  );
}

type UserRow = { id?: number; name: string; email: string; role: 'super_admin' | 'admin'; is_active: boolean; password?: string };

export function UsersAdmin() {
  const { user, hasCapability } = useAuth();
  const canManageUsers = hasCapability('users.view') || hasCapability('users.manage');
  const [rows, setRows] = useState<UserRow[]>([]);
  const [form, setForm] = useState<UserRow>({ name: '', email: '', role: 'admin', is_active: true, password: '' });
  const [editing, setEditing] = useState(false);

  async function load() {
    setRows((await api.get<{ data: UserRow[] }>('/api/admin/users')).data);
  }
  useEffect(() => {
    if (canManageUsers) load();
  }, [user, canManageUsers]);

  if (!canManageUsers) {
    return <p className="text-sm text-red-600">You do not have permission to manage users.</p>;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/users/${form.id}`, form);
    else await api.post('/api/admin/users', form);
    setEditing(false);
    await load();
  }

  return (
    <AdminCard
      title="Admin Users"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm({ name: '', email: '', role: 'admin', is_active: true, password: '' });
            setEditing(true);
          }}
        >
          Add user
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Name">
            <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Email">
            <input className={inputClass} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Role">
            <select
              className={inputClass}
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as 'super_admin' | 'admin' })}
            >
              <option value="admin">admin</option>
              <option value="super_admin">super_admin</option>
            </select>
          </Field>
          <Field label={form.id ? 'New password (optional)' : 'Password'}>
            <input
              className={inputClass}
              type="password"
              required={!form.id}
              value={form.password || ''}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
            Active
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPrimary} type="submit">
              Save
            </button>
            <button className={btnGhost} type="button" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-muted">
            <th className="py-2">Name</th>
            <th className="py-2">Email</th>
            <th className="py-2">Role</th>
            <th className="py-2">Active</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="py-2">{r.name}</td>
              <td className="py-2">{r.email}</td>
              <td className="py-2">{r.role}</td>
              <td className="py-2">{r.is_active ? 'Yes' : 'No'}</td>
              <td className="py-2">
                <button
                  type="button"
                  className="text-brand"
                  onClick={() => {
                    setForm({ ...r, password: '' });
                    setEditing(true);
                  }}
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminCard>
  );
}

export function ActivityAdmin() {
  const [rows, setRows] = useState<Array<{ id: number; action: string; entity: string; admin_name?: string; created_at: string }>>([]);
  useEffect(() => {
    api.get<{ data: typeof rows }>('/api/admin/activity').then((r) => setRows(r.data));
  }, []);
  return (
    <AdminCard title="Activity Log">
      <ul className="space-y-3 text-sm">
        {rows.map((r) => (
          <li key={r.id} className="border-b border-zinc-100 pb-3">
            <p className="font-medium">
              {r.action} · {r.entity}
            </p>
            <p className="text-xs text-muted">
              {r.admin_name || 'System'} · {new Date(r.created_at).toLocaleString()}
            </p>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}
