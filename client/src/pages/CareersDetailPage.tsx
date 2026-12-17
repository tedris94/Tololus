import { FormEvent, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Seo } from '../components/Seo';
import { api } from '../services/api';

type CareerDetail = {
  slug: string;
  title: string;
  location?: string | null;
  employment_type?: string | null;
  summary?: string | null;
  description?: string | null;
  requirements?: string | null;
  closes_at?: string | null;
};

const fieldClass =
  'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15';

export function CareersDetailPage() {
  const { slug = '' } = useParams();
  const [job, setJob] = useState<CareerDetail | null>(null);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api
      .get<CareerDetail>(`/api/careers/${slug}`)
      .then(setJob)
      .catch(() => setMissing(true));
  }, [slug]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    const formEl = e.currentTarget;
    const fd = new FormData(formEl);
    const payload = new FormData();
    payload.append('full_name', String(fd.get('full_name') || ''));
    payload.append('email', String(fd.get('email') || ''));
    const phone = String(fd.get('phone') || '');
    const cover = String(fd.get('cover_letter') || '');
    if (phone) payload.append('phone', phone);
    if (cover) payload.append('cover_letter', cover);
    const file = fd.get('cv');
    if (file instanceof File && file.size > 0) payload.append('cv', file);

    setSubmitting(true);
    try {
      const res = await api.form<{ message?: string }>(`/api/careers/${slug}/apply`, payload);
      setSuccess(res.message || 'Application submitted.');
      formEl.reset();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not submit application');
    } finally {
      setSubmitting(false);
    }
  }

  if (missing) {
    return (
      <section className="container-tgr section-y">
        <p className="text-muted">This role is no longer available.</p>
        <Link to="/careers" className="mt-4 inline-block text-sm font-semibold text-brand">
          Back to careers
        </Link>
      </section>
    );
  }

  if (!job) return <section className="container-tgr section-y text-sm text-muted">Loading…</section>;

  return (
    <>
      <Seo title={job.title} description={job.summary || job.title} path={`/careers/${slug}`} />
      <section className="container-tgr py-10 md:py-14">
        <Link to="/careers" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
          <ArrowLeft size={16} /> All roles
        </Link>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-brand">Careers</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-ink">{job.title}</h1>
        <p className="mt-3 text-sm text-muted">
          {[job.location, job.employment_type?.replace(/_/g, ' ')].filter(Boolean).join(' · ')}
          {job.closes_at ? ` · Closes ${String(job.closes_at).slice(0, 10)}` : ''}
        </p>
        {job.summary && <p className="mt-6 max-w-3xl text-base leading-relaxed text-ink">{job.summary}</p>}
        {job.description && (
          <div
            className="prose-tgr mt-8 max-w-3xl"
            dangerouslySetInnerHTML={{ __html: job.description }}
          />
        )}
        {job.requirements && (
          <div className="mt-8 max-w-3xl">
            <h2 className="font-display text-xl font-bold">Requirements</h2>
            <div className="prose-tgr mt-3" dangerouslySetInnerHTML={{ __html: job.requirements }} />
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-12 max-w-xl rounded-2xl border border-line bg-white p-5 md:p-6">
          <h2 className="font-display text-xl font-bold">Apply</h2>
          <p className="mt-1 text-sm text-muted">Share your details and a CV. We will only use this to review your application.</p>
          <label className="mt-4 block text-sm font-medium">
            Full name
            <input name="full_name" required minLength={2} className={fieldClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Email
            <input name="email" type="email" required className={fieldClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Phone
            <input name="phone" type="tel" className={fieldClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Cover letter
            <textarea name="cover_letter" rows={5} className={fieldClass} />
          </label>
          <label className="mt-4 block text-sm font-medium">
            CV
            <input name="cv" type="file" accept=".pdf,.doc,.docx,application/pdf" className="mt-1 block w-full text-sm text-muted" />
          </label>
          {formError && <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
          {success && <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{success}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="mt-5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {submitting ? 'Submitting…' : 'Submit application'}
          </button>
        </form>
      </section>
    </>
  );
}
