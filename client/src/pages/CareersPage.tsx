import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { api } from '../services/api';

export type Career = {
  id: number;
  slug: string;
  title: string;
  location?: string | null;
  employment_type?: string | null;
  summary?: string | null;
  published_at?: string | null;
  closes_at?: string | null;
};

function labelType(value?: string | null) {
  if (!value) return null;
  return value.replace(/_/g, ' ');
}

export function CareersPage() {
  const [rows, setRows] = useState<Career[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<{ data: Career[] }>('/api/careers')
      .then((r) => setRows(r.data || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load careers'));
  }, []);

  return (
    <>
      <Seo
        title="Careers"
        description="Open roles at Tololus Global Resources."
        path="/careers"
      />
      <section className="bg-navy text-white">
        <div className="container-tgr py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Careers</p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Work with TGR
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70 md:text-base">
            Current openings across the group. Apply with your details and a CV.
          </p>
        </div>
      </section>
      <section className="container-tgr section-y">
        {error && <p className="text-sm text-red-700">{error}</p>}
        {!error && !rows.length && (
          <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
            <p className="font-semibold text-ink">No open roles right now</p>
            <p className="mt-2 text-sm text-muted">Check back soon, or send a general enquiry if you would like to be considered.</p>
            <Link to="/contact" className="mt-4 inline-block text-sm font-semibold text-brand">
              Contact TGR
            </Link>
          </div>
        )}
        <div className="grid gap-4">
          {rows.map((job) => (
            <Link
              key={job.id}
              to={`/careers/${job.slug}`}
              className="group rounded-2xl border border-line bg-white p-5 transition hover:border-brand/40 md:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-ink group-hover:text-brand">{job.title}</h2>
                  <p className="mt-2 text-sm text-muted">
                    {[job.location, labelType(job.employment_type)].filter(Boolean).join(' · ') || 'TGR'}
                  </p>
                  {job.summary && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/80">{job.summary}</p>}
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
                  View role <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
