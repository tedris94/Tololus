import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '../components/Seo';
import { Reveal } from '../components/Reveal';
import { InsightTopicVisual } from '../components/InsightTopicVisual';
import { api, Insight } from '../services/api';

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function InsightsPage() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('topic') || 'All';

  useEffect(() => {
    api.get<{ data: Insight[] }>('/api/insights').then((r) => setInsights(r.data));
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(insights.map((item) => item.category).filter(Boolean)));
    return ['All', ...unique];
  }, [insights]);

  const filtered = useMemo(
    () => (activeCategory === 'All' ? insights : insights.filter((item) => item.category === activeCategory)),
    [insights, activeCategory]
  );

  const featured = filtered[0] || null;
  const remaining = filtered.slice(1);

  function setTopic(topic: string) {
    if (topic === 'All') {
      setSearchParams({}, { replace: true });
      return;
    }
    setSearchParams({ topic }, { replace: true });
  }

  return (
    <>
      <Seo
        title="Insights"
        description="Perspectives from across the TGR group on business, education, technology and the opportunities shaping the sectors we serve."
        path="/insights"
      />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-orb left-[-14%] top-[12%] h-48 w-48 bg-brand/15 sm:h-56 sm:w-56" />
        <div
          className="hero-orb right-[-10%] top-[40%] h-56 w-56 bg-brand/10 sm:h-72 sm:w-72"
          style={{ animationDelay: '1.2s' }}
        />
        <div className="container-tgr grid items-end gap-10 pb-14 pt-10 sm:pb-16 sm:pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pb-20 lg:pt-20">
          <Reveal>
            <p className="eyebrow">Insights & Updates</p>
            <h1 className="heading-hero mt-4 max-w-2xl text-ink sm:mt-5">Ideas for what comes next.</h1>
            <p className="body-lg mt-5 max-w-xl sm:mt-6">
              Perspectives from across the TGR group on business, education, technology and the opportunities shaping
              the sectors we serve.
            </p>
          </Reveal>
          <Reveal delay={90} className="hidden lg:block">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-line bg-navy p-7 text-white shadow-xl shadow-navy/10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(7,91,234,0.45),transparent_55%)]" />
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55">Editorial focus</p>
                <p className="mt-4 font-display text-2xl font-bold leading-snug">
                  Practical perspectives across six connected sectors.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {categories
                    .filter((c) => c !== 'All')
                    .map((category) => (
                      <span
                        key={category}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-white/80"
                      >
                        {category}
                      </span>
                    ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TOPIC NAV */}
      {categories.length > 1 && (
        <section className="border-y border-line bg-white">
          <div className="container-tgr py-4 sm:py-5">
            <div
              className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Filter insights by topic"
            >
              {categories.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTopic(category)}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                      active
                        ? 'bg-brand text-white'
                        : 'border border-line bg-surface text-ink hover:border-brand/35 hover:text-brand'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED */}
      {featured && (
        <section className="bg-white">
          <div className="container-tgr section-y">
            <Reveal>
              <p className="eyebrow">Featured</p>
              <article className="mt-6 grid items-stretch gap-8 lg:mt-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
                <Link
                  to={`/insights/${featured.slug}`}
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                  aria-label={`Read article: ${featured.title}`}
                >
                  <InsightTopicVisual
                    category={featured.category}
                    title={featured.title}
                    featured
                    className="h-full transition duration-500 group-hover:scale-[1.01]"
                  />
                </Link>
                <div className="flex flex-col justify-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                    {featured.category}
                  </p>
                  {formatDate(featured.published_at) && (
                    <p className="mt-2 text-sm text-muted">{formatDate(featured.published_at)}</p>
                  )}
                  <h2 className="mt-4 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-[1.15] tracking-tight text-ink">
                    <Link
                      to={`/insights/${featured.slug}`}
                      className="transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                    >
                      {featured.title}
                    </Link>
                  </h2>
                  <p className="body-lg mt-4 max-w-xl">{featured.excerpt}</p>
                  <Link
                    to={`/insights/${featured.slug}`}
                    className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand"
                    aria-label={`Read article: ${featured.title}`}
                  >
                    Read article <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                  </Link>
                </div>
              </article>
            </Reveal>
          </div>
        </section>
      )}

      {/* LATEST THINKING */}
      <section className="border-t border-line bg-surface">
        <div className="container-tgr section-y">
          <Reveal>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Archive</p>
                <h2 className="heading-section mt-3 text-ink">Latest thinking</h2>
              </div>
              <p className="text-sm text-muted">
                {filtered.length} {filtered.length === 1 ? 'article' : 'articles'}
                {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
              </p>
            </div>
          </Reveal>

          {!filtered.length && (
            <p className="mt-10 text-muted">No insights available in this topic yet.</p>
          )}

          {remaining.length > 0 && (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-6">
              {remaining.map((insight, i) => {
                const wide = i === 0 && remaining.length > 1;
                return (
                  <Reveal
                    key={insight.id}
                    delay={i * 60}
                    className={wide ? 'lg:col-span-7' : remaining.length === 1 ? 'lg:col-span-12' : 'lg:col-span-5'}
                  >
                    <article className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg hover:shadow-navy/5">
                      <Link
                        to={`/insights/${insight.slug}`}
                        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                        aria-label={`Read article: ${insight.title}`}
                      >
                        <InsightTopicVisual
                          category={insight.category}
                          title={insight.title}
                          className={`rounded-none ${wide ? 'min-h-[14rem]' : ''}`}
                        />
                      </Link>
                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand sm:text-[11px]">
                          {insight.category}
                        </p>
                        {formatDate(insight.published_at) && (
                          <p className="mt-1.5 text-xs text-muted">{formatDate(insight.published_at)}</p>
                        )}
                        <h3 className="heading-card mt-3 text-ink">
                          <Link
                            to={`/insights/${insight.slug}`}
                            className="transition hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                          >
                            {insight.title}
                          </Link>
                        </h3>
                        <p className="body-sm mt-3 flex-1">{insight.excerpt}</p>
                        <Link
                          to={`/insights/${insight.slug}`}
                          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand"
                          aria-label={`Read article: ${insight.title}`}
                        >
                          Read article{' '}
                          <ArrowRight size={14} className="transition duration-300 group-hover:translate-x-1" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}

          {featured && remaining.length === 0 && (
            <p className="mt-8 text-sm text-muted">
              More articles will appear here as TGR publishes additional perspectives.
            </p>
          )}
        </div>
      </section>

      {/* EDITORIAL CTA */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rotate-12 rounded-[2rem] bg-navy/20" />
        <div className="container-tgr section-y relative flex flex-col gap-7 sm:gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">Continue the conversation</p>
            <h2 className="heading-section mt-3 max-w-xl text-white">
              Looking for a perspective shaped around your goals?
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Connect with TGR to discuss opportunities, ideas and practical solutions across our business portfolio.
            </p>
          </Reveal>
          <Reveal delay={80}>
            <Link
              to="/contact"
              className="inline-flex min-h-[2.875rem] w-full items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand shadow-lg shadow-navy/10 hover:bg-surface sm:w-auto"
            >
              Start a Conversation
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
