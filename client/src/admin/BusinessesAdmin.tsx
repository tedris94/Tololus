import { FormEvent, useEffect, useState } from 'react';
import { api, Business } from '../services/api';
import { AdminCard, btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';

const empty = {
  slug: '',
  name: '',
  sector_label: '',
  summary: '',
  overview: '',
  focus_items: [] as Array<{ title: string; description?: string }>,
  value_points: [] as string[],
  sort_order: 0,
  published: true,
  seo_title: '',
  seo_description: '',
};

export function BusinessesAdmin() {
  const [rows, setRows] = useState<Business[]>([]);
  const [form, setForm] = useState<typeof empty & { id?: number }>(empty);
  const [editing, setEditing] = useState(false);

  async function load() {
    const res = await api.get<{ data: Business[] }>('/api/admin/businesses');
    setRows(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      focus_items: form.focus_items,
      value_points: form.value_points,
    };
    if (form.id) await api.put(`/api/admin/businesses/${form.id}`, payload);
    else await api.post('/api/admin/businesses', payload);
    setEditing(false);
    setForm(empty);
    await load();
  }

  async function remove(id: number) {
    if (!confirm('Delete this business?')) return;
    await api.delete(`/api/admin/businesses/${id}`);
    await load();
  }

  return (
    <AdminCard
      title="Businesses"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm(empty);
            setEditing(true);
          }}
        >
          Add business
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Name">
            <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Slug">
            <input className={inputClass} required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </Field>
          <Field label="Sector label">
            <input
              className={inputClass}
              required
              value={form.sector_label}
              onChange={(e) => setForm({ ...form, sector_label: e.target.value })}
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
          <div className="md:col-span-2">
            <Field label="Summary">
              <textarea
                className={inputClass}
                rows={2}
                required
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Overview">
              <textarea
                className={inputClass}
                rows={4}
                required
                value={form.overview}
                onChange={(e) => setForm({ ...form, overview: e.target.value })}
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Value points (one per line)">
              <textarea
                className={inputClass}
                rows={3}
                value={(form.value_points || []).join('\n')}
                onChange={(e) =>
                  setForm({
                    ...form,
                    value_points: e.target.value.split('\n').filter(Boolean),
                  })
                }
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Focus items JSON">
              <textarea
                className={inputClass}
                rows={4}
                value={JSON.stringify(form.focus_items || [], null, 2)}
                onChange={(e) => {
                  try {
                    setForm({ ...form, focus_items: JSON.parse(e.target.value) });
                  } catch {
                    /* ignore while typing */
                  }
                }}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm">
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

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-muted">
              <th className="py-2">Name</th>
              <th className="py-2">Sector</th>
              <th className="py-2">Published</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-zinc-100">
                <td className="py-2 font-medium">{r.name}</td>
                <td className="py-2">{r.sector_label}</td>
                <td className="py-2">{(r as Business & { published?: boolean }).published ? 'Yes' : 'No'}</td>
                <td className="py-2">
                  <button
                    type="button"
                    className="mr-2 text-brand"
                    onClick={() => {
                      setForm({
                        id: r.id,
                        slug: r.slug,
                        name: r.name,
                        sector_label: r.sector_label,
                        summary: r.summary,
                        overview: r.overview,
                        focus_items: r.focus_items || [],
                        value_points: r.value_points || [],
                        sort_order: 0,
                        published: true,
                        seo_title: r.seo_title || '',
                        seo_description: r.seo_description || '',
                      });
                      setEditing(true);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="text-red-600" onClick={() => remove(r.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}
