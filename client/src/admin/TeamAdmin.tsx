import { FormEvent, useEffect, useState } from 'react';
import { api, TeamMember } from '../services/api';
import { AdminCard, btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';

const empty = {
  name: '',
  role: '',
  bio: '',
  photo_url: '',
  email: '',
  linkedin: '',
  facebook: '',
  youtube: '',
  twitter: '',
  instagram: '',
  github: '',
  sort_order: 0,
  published: true,
};

export function TeamAdmin() {
  const [rows, setRows] = useState<TeamMember[]>([]);
  const [form, setForm] = useState<typeof empty & { id?: number }>(empty);
  const [editing, setEditing] = useState(false);

  async function load() {
    setRows((await api.get<{ data: TeamMember[] }>('/api/admin/team')).data);
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      photo_url: form.photo_url || null,
      email: form.email || null,
      linkedin: form.linkedin || null,
      facebook: form.facebook || null,
      youtube: form.youtube || null,
      twitter: form.twitter || null,
      instagram: form.instagram || null,
      github: form.github || null,
    };
    if (form.id) await api.put(`/api/admin/team/${form.id}`, payload);
    else await api.post('/api/admin/team', payload);
    setEditing(false);
    setForm(empty);
    await load();
  }

  return (
    <AdminCard
      title="Team"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm(empty);
            setEditing(true);
          }}
        >
          Add member
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Name">
            <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Role">
            <input className={inputClass} required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Bio">
              <textarea
                className={inputClass}
                rows={3}
                required
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Photo URL">
            <input
              className={inputClass}
              value={form.photo_url}
              onChange={(e) => setForm({ ...form, photo_url: e.target.value })}
              placeholder="/uploads/..."
            />
          </Field>
          <Field label="Email">
            <input
              className={inputClass}
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="LinkedIn URL">
            <input
              className={inputClass}
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/..."
            />
          </Field>
          <Field label="Facebook URL">
            <input
              className={inputClass}
              value={form.facebook}
              onChange={(e) => setForm({ ...form, facebook: e.target.value })}
              placeholder="https://facebook.com/..."
            />
          </Field>
          <Field label="X (Twitter) URL">
            <input
              className={inputClass}
              value={form.twitter}
              onChange={(e) => setForm({ ...form, twitter: e.target.value })}
              placeholder="https://x.com/..."
            />
          </Field>
          <Field label="Instagram URL">
            <input
              className={inputClass}
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              placeholder="https://instagram.com/..."
            />
          </Field>
          <Field label="GitHub URL">
            <input
              className={inputClass}
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              placeholder="https://github.com/..."
            />
          </Field>
          <Field label="Sort order">
            <input
              type="number"
              className={inputClass}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button type="submit" className={btnPrimary}>
              Save
            </button>
            <button type="button" className={btnGhost} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border border-zinc-200 p-4">
            <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-brand/10 text-lg font-bold text-brand">
              {r.photo_url ? (
                <img src={r.photo_url} alt={r.name} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                r.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
              )}
            </div>
            <p className="font-bold">{r.name}</p>
            <p className="text-sm text-brand">{r.role}</p>
            <p className="mt-2 line-clamp-3 text-sm text-muted">{r.bio}</p>
            <div className="mt-3 flex gap-3 text-sm">
              <button
                type="button"
                className="text-brand"
                onClick={() => {
                  setForm({
                    id: r.id,
                    name: r.name,
                    role: r.role,
                    bio: r.bio,
                    photo_url: r.photo_url || '',
                    email: r.email || '',
                    linkedin: r.linkedin || '',
                    facebook: r.facebook || '',
                    youtube: r.youtube || '',
                    twitter: r.twitter || '',
                    instagram: r.instagram || '',
                    github: r.github || '',
                    sort_order: r.sort_order || 0,
                    published: r.published !== false,
                  });
                  setEditing(true);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-red-600"
                onClick={async () => {
                  if (confirm('Delete this team member?')) {
                    await api.delete(`/api/admin/team/${r.id}`);
                    await load();
                  }
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminCard>
  );
}
