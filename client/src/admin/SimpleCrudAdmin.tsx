import { FormEvent, useEffect, useState } from 'react';
import { api } from '../services/api';
import { AdminCard, btnGhost, btnPrimary, Field, inputClass } from './CrudHelpers';

type InsightRow = {
  id?: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  published: boolean;
};

export function InsightsAdmin() {
  const [rows, setRows] = useState<InsightRow[]>([]);
  const [form, setForm] = useState<InsightRow>({
    slug: '',
    title: '',
    category: '',
    excerpt: '',
    body: '',
    published: true,
  });
  const [editing, setEditing] = useState(false);

  async function load() {
    setRows((await api.get<{ data: InsightRow[] }>('/api/admin/insights')).data);
  }
  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/insights/${form.id}`, form);
    else await api.post('/api/admin/insights', form);
    setEditing(false);
    await load();
  }

  return (
    <AdminCard
      title="Insights"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm({ slug: '', title: '', category: '', excerpt: '', body: '', published: true });
            setEditing(true);
          }}
        >
          Add insight
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4">
          <Field label="Title">
            <input className={inputClass} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Slug">
            <input className={inputClass} required value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </Field>
          <Field label="Category">
            <input className={inputClass} required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <Field label="Excerpt">
            <textarea className={inputClass} rows={2} required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
          </Field>
          <Field label="Body (HTML allowed)">
            <textarea className={inputClass} rows={6} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Published
          </label>
          <div className="flex gap-2">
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
            <th className="py-2">Title</th>
            <th className="py-2">Category</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="py-2 font-medium">{r.title}</td>
              <td className="py-2">{r.category}</td>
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
                      await api.delete(`/api/admin/insights/${r.id}`);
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

type FaqRow = {
  id?: number;
  question: string;
  answer: string;
  category?: string;
  keywords?: string;
  slug?: string;
  related_link?: string;
  related_label?: string;
  sort_order?: number;
  published?: boolean;
};

const emptyFaq: FaqRow = {
  question: '',
  answer: '',
  category: 'About TGR',
  keywords: '',
  related_link: '',
  related_label: '',
  sort_order: 0,
  published: true,
};

export function FaqsAdmin() {
  const [rows, setRows] = useState<FaqRow[]>([]);
  const [form, setForm] = useState<FaqRow>(emptyFaq);
  const [editing, setEditing] = useState(false);
  async function load() {
    setRows((await api.get<{ data: FaqRow[] }>('/api/admin/faqs')).data);
  }
  useEffect(() => {
    load();
  }, []);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/faqs/${form.id}`, form);
    else await api.post('/api/admin/faqs', form);
    setEditing(false);
    await load();
  }
  return (
    <AdminCard
      title="FAQs"
      actions={
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setForm(emptyFaq);
            setEditing(true);
          }}
        >
          Add FAQ
        </button>
      }
    >
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Question">
            <input className={inputClass} required value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
          </Field>
          <Field label="Category">
            <input className={inputClass} value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Answer">
              <textarea className={inputClass} rows={4} required value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })} />
            </Field>
          </div>
          <Field label="Keywords">
            <input className={inputClass} value={form.keywords || ''} onChange={(e) => setForm({ ...form, keywords: e.target.value })} placeholder="comma-separated search terms" />
          </Field>
          <Field label="Sort order">
            <input
              className={inputClass}
              type="number"
              value={form.sort_order ?? 0}
              onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
            />
          </Field>
          <Field label="Related link">
            <input className={inputClass} value={form.related_link || ''} onChange={(e) => setForm({ ...form, related_link: e.target.value })} placeholder="/contact" />
          </Field>
          <Field label="Related label">
            <input className={inputClass} value={form.related_label || ''} onChange={(e) => setForm({ ...form, related_label: e.target.value })} />
          </Field>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input type="checkbox" checked={form.published !== false} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
            Published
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
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-lg border border-zinc-100 p-3">
            <div className="flex justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">{r.category}</p>
                <p className="font-medium">{r.question}</p>
                <p className="mt-1 text-sm text-muted line-clamp-2">{r.answer}</p>
              </div>
              <div className="shrink-0">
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
                      await api.delete(`/api/admin/faqs/${r.id}`);
                      await load();
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}

type Testimonial = { id?: number; quote: string; author: string; role?: string; location?: string; published?: boolean; sort_order?: number };

export function TestimonialsAdmin() {
  const [rows, setRows] = useState<Testimonial[]>([]);
  const [form, setForm] = useState<Testimonial>({ quote: '', author: '', role: '', location: '', published: true, sort_order: 0 });
  const [editing, setEditing] = useState(false);
  async function load() {
    setRows((await api.get<{ data: Testimonial[] }>('/api/admin/testimonials')).data);
  }
  useEffect(() => { load(); }, []);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/testimonials/${form.id}`, form);
    else await api.post('/api/admin/testimonials', form);
    setEditing(false);
    await load();
  }
  return (
    <AdminCard title="Testimonials" actions={<button type="button" className={btnPrimary} onClick={() => { setForm({ quote: '', author: '', role: '', location: '', published: true }); setEditing(true); }}>Add</button>}>
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4">
          <Field label="Quote"><textarea className={inputClass} rows={3} required value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} /></Field>
          <Field label="Author"><input className={inputClass} required value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} /></Field>
          <Field label="Role"><input className={inputClass} value={form.role || ''} onChange={(e) => setForm({ ...form, role: e.target.value })} /></Field>
          <Field label="Location"><input className={inputClass} value={form.location || ''} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
          <div className="flex gap-2">
            <button className={btnPrimary} type="submit">Save</button>
            <button className={btnGhost} type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
      <ul className="space-y-3">
        {rows.map((r) => (
          <li key={r.id} className="rounded-lg border border-zinc-100 p-3 text-sm">
            <p className="italic">“{r.quote}”</p>
            <p className="mt-2 font-medium">{r.author}</p>
            <div className="mt-2">
              <button type="button" className="mr-2 text-brand" onClick={() => { setForm(r); setEditing(true); }}>Edit</button>
              <button type="button" className="text-red-600" onClick={async () => { if (confirm('Delete?')) { await api.delete(`/api/admin/testimonials/${r.id}`); await load(); } }}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </AdminCard>
  );
}

type Section = { id?: number; page_key: string; section_key: string; title?: string; body?: string; meta?: Record<string, unknown>; sort_order?: number; published?: boolean };

export function SectionsAdmin() {
  const [rows, setRows] = useState<Section[]>([]);
  const [form, setForm] = useState<Section>({ page_key: 'home', section_key: '', title: '', body: '', meta: {}, sort_order: 0, published: true });
  const [editing, setEditing] = useState(false);
  async function load() {
    setRows((await api.get<{ data: Section[] }>('/api/admin/sections')).data);
  }
  useEffect(() => { load(); }, []);
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (form.id) await api.put(`/api/admin/sections/${form.id}`, form);
    else await api.post('/api/admin/sections', form);
    setEditing(false);
    await load();
  }
  return (
    <AdminCard title="Page Content" actions={<button type="button" className={btnPrimary} onClick={() => { setForm({ page_key: 'home', section_key: '', title: '', body: '', meta: {}, published: true }); setEditing(true); }}>Add section</button>}>
      {editing && (
        <form onSubmit={onSubmit} className="mb-6 grid gap-3 rounded-lg border border-zinc-200 p-4 md:grid-cols-2">
          <Field label="Page key"><input className={inputClass} required value={form.page_key} onChange={(e) => setForm({ ...form, page_key: e.target.value })} /></Field>
          <Field label="Section key"><input className={inputClass} required value={form.section_key} onChange={(e) => setForm({ ...form, section_key: e.target.value })} /></Field>
          <div className="md:col-span-2"><Field label="Title"><input className={inputClass} value={form.title || ''} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field></div>
          <div className="md:col-span-2"><Field label="Body"><textarea className={inputClass} rows={4} value={form.body || ''} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field></div>
          <div className="md:col-span-2"><Field label="Meta JSON"><textarea className={inputClass} rows={4} value={JSON.stringify(form.meta || {}, null, 2)} onChange={(e) => { try { setForm({ ...form, meta: JSON.parse(e.target.value) }); } catch { /* */ } }} /></Field></div>
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPrimary} type="submit">Save</button>
            <button className={btnGhost} type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
      <table className="min-w-full text-left text-sm">
        <thead><tr className="border-b border-zinc-200 text-muted"><th className="py-2">Page</th><th className="py-2">Section</th><th className="py-2">Title</th><th className="py-2">Actions</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-b border-zinc-100">
              <td className="py-2">{r.page_key}</td>
              <td className="py-2">{r.section_key}</td>
              <td className="py-2">{r.title}</td>
              <td className="py-2">
                <button type="button" className="mr-2 text-brand" onClick={() => { setForm(r); setEditing(true); }}>Edit</button>
                <button type="button" className="text-red-600" onClick={async () => { if (confirm('Delete?')) { await api.delete(`/api/admin/sections/${r.id}`); await load(); } }}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminCard>
  );
}
