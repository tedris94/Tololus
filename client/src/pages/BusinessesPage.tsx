import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { api, Business } from '../services/api';

export function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);

  useEffect(() => {
    api.get<{ data: Business[] }>('/api/businesses').then((r) => setBusinesses(r.data));
  }, []);

  return (
    <>
      <Seo
        title="Our Businesses"
        description="Explore Tololus Global Resources’ six specialized business divisions."
        path="/businesses"
      />
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Our Businesses</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
          Six pathways. One shared direction.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Explore a portfolio designed to respond to distinct customer needs while creating opportunities across
          complementary sectors.
        </p>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {businesses.map((b, idx) => (
            <Link
              key={b.id}
              to={`/businesses/${b.slug}`}
              className="group rounded-2xl border border-line bg-white p-7 transition hover:border-brand/50"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                {String(idx + 1).padStart(2, '0')} · {b.sector_label}
              </p>
              <h2 className="mt-3 text-2xl font-bold">{b.name}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{b.summary}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                Explore <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-14 rounded-2xl bg-brand px-6 py-10 text-white md:px-10">
          <h2 className="text-2xl font-bold">Let’s Build Something Valuable Together.</h2>
          <p className="mt-3 max-w-xl text-white/85">
            Whether you are exploring a service, seeking a business partner, or discussing a new opportunity, we welcome
            a conversation.
          </p>
          <Link to="/contact" className="mt-6 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-semibold text-brand">
            Start a Conversation
          </Link>
        </div>
      </section>
    </>
  );
}
