import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { api, Business } from '../services/api';

export function BusinessDetailPage() {
  const { slug } = useParams();
  const [business, setBusiness] = useState<Business | null>(null);
  const [related, setRelated] = useState<Business[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    api
      .get<{ data: Business; related: Business[] }>(`/api/businesses/${slug}`)
      .then((r) => {
        setBusiness(r.data);
        setRelated(r.related || []);
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-red-600">{error}</p>
        <Link to="/businesses" className="mt-4 inline-block text-brand">
          Back to businesses
        </Link>
      </div>
    );
  }

  if (!business) {
    return <div className="mx-auto max-w-6xl px-4 py-20 text-muted">Loading…</div>;
  }

  return (
    <>
      <Seo
        title={business.seo_title || business.name}
        description={business.seo_description || business.summary}
        path={`/businesses/${business.slug}`}
      />
      <section className="mx-auto max-w-6xl px-4 py-10 md:px-6">
        <nav className="text-sm text-muted" aria-label="Breadcrumb">
          <Link to="/" className="hover:text-brand">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link to="/businesses" className="hover:text-brand">
            Our Businesses
          </Link>
          <span className="mx-2">/</span>
          <span className="text-ink">{business.name}</span>
        </nav>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-brand">{business.sector_label}</p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight md:text-5xl">{business.name}</h1>
        <p className="mt-5 max-w-3xl text-lg text-muted">{business.summary}</p>
        <Link
          to={`/contact?division=${encodeURIComponent(business.name)}`}
          className="mt-8 inline-flex rounded-lg bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          Enquire About This Division
        </Link>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Division Overview</p>
          <h2 className="mt-3 text-3xl font-bold">A focused service, connected to a broader group.</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted">{business.overview}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Service Focus</p>
        <h2 className="mt-3 text-3xl font-bold">How {business.name.split(' ')[0]} can help.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {(business.focus_items || []).map((item) => (
            <div key={item.title} className="rounded-2xl border border-line bg-white p-6">
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted">
                {item.description || 'Speak with the division to explore requirements, scope, and an appropriate path forward.'}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Where We Add Value</p>
          <h2 className="mt-3 text-3xl font-bold">Designed around real customer needs.</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {(business.value_points || []).map((v) => (
              <li key={v} className="rounded-xl border border-line bg-surface px-4 py-5 text-sm font-medium">
                {v}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Across the Group</p>
          <h2 className="mt-3 text-3xl font-bold">Explore related TGR divisions.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((r) => (
              <Link key={r.id} to={`/businesses/${r.slug}`} className="rounded-xl border border-line bg-white p-5 hover:border-brand">
                <p className="text-xs font-semibold uppercase text-brand">{r.sector_label}</p>
                <h3 className="mt-2 font-bold">{r.name}</h3>
                <p className="mt-2 text-sm text-muted line-clamp-3">{r.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
