import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Search, X } from 'lucide-react';
import { Seo } from '../components/Seo';
import { api, Faq } from '../services/api';

const ALL = 'All questions';

const CATEGORY_ORDER = [
  'About TGR',
  'Our Businesses',
  'Partnerships',
  'Healthcare',
  'Accounts and Services',
  'Careers and Recruitment',
  'Support and Enquiries',
  'Privacy and Security',
];

function faqAnchor(faq: Faq) {
  return faq.slug || `faq-${faq.id}`;
}

function matchesQuery(faq: Faq, q: string) {
  if (!q) return true;
  const hay = [faq.question, faq.answer, faq.category || '', faq.keywords || '']
    .join(' ')
    .toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term));
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 1);
  if (!terms.length) return <>{text}</>;

  const pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'ig');
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, i) =>
        terms.some((t) => part.toLowerCase() === t) ? (
          <mark key={i} className="faq-mark">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function FaqPage() {
  const searchId = useId();
  const listId = useId();
  const liveId = useId();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [searchParams, setSearchParams] = useSearchParams();
  const openedFromHash = useRef(false);

  const query = searchParams.get('q') || '';
  const category = searchParams.get('category') || ALL;

  useEffect(() => {
    api
      .get<{ data: Faq[] }>('/api/faqs')
      .then((r) => setFaqs(r.data || []))
      .catch(() => setFaqs([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const present = new Set(faqs.map((f) => f.category || 'General').filter(Boolean));
    const ordered = CATEGORY_ORDER.filter((c) => present.has(c));
    const extras = [...present].filter((c) => !CATEGORY_ORDER.includes(c)).sort();
    return [ALL, ...ordered, ...extras];
  }, [faqs]);

  const filtered = useMemo(() => {
    return faqs.filter((faq) => {
      const catOk = category === ALL || (faq.category || 'General') === category;
      return catOk && matchesQuery(faq, query);
    });
  }, [faqs, category, query]);

  useEffect(() => {
    if (loading || openedFromHash.current) return;
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const match = faqs.find((f) => faqAnchor(f) === hash);
    if (match) {
      openedFromHash.current = true;
      setOpenIds(new Set([faqAnchor(match)]));
      requestAnimationFrame(() => {
        document.getElementById(faqAnchor(match))?.scrollIntoView({ block: 'start' });
      });
    }
  }, [faqs, loading]);

  function setQuery(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next) params.set('q', next);
    else params.delete('q');
    setSearchParams(params, { replace: true });
  }

  function setCategory(next: string) {
    const params = new URLSearchParams(searchParams);
    if (next && next !== ALL) params.set('category', next);
    else params.delete('category');
    setSearchParams(params, { replace: true });
  }

  function toggle(id: string) {
    setOpenIds((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  }

  const jsonLd = useMemo(() => {
    if (!filtered.length) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: filtered.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };
  }, [filtered]);

  return (
    <>
      <Seo
        title="Frequently asked questions"
        description="Find answers about Tololus Global Resources, our businesses, partnerships, careers, accounts, and digital services."
        path="/faq"
      />
      {jsonLd && (
        <Helmet>
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        </Helmet>
      )}

      <div className="faq-page bg-surface">
        <header className="border-b border-line bg-white">
          <div className="container-tgr py-10 md:py-14">
            <p className="eyebrow">Help Centre</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-ink md:text-5xl">
              Frequently asked questions
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted md:text-lg">
              Find answers about TGR, our businesses, partnerships, careers and using our digital
              services.
            </p>

            <div className="faq-search mt-8 max-w-xl">
              <label htmlFor={searchId} className="mb-2 block text-sm font-medium text-ink">
                Search questions and answers
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  size={18}
                  aria-hidden
                />
                <input
                  id={searchId}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions and answers"
                  className="w-full rounded-xl border border-line bg-white py-3 pl-10 pr-11 text-base text-ink outline-none ring-brand/20 placeholder:text-muted focus:border-brand focus:ring-2"
                  autoComplete="off"
                  enterKeyHint="search"
                />
                {query && (
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="container-tgr py-8 md:py-12">
          <div className="faq-layout">
            <nav className="faq-categories" aria-label="FAQ categories">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
                Categories
              </p>
              <div className="faq-category-scroll" role="tablist" aria-label="Filter by category">
                {categories.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`faq-category-btn ${active ? 'is-active' : ''}`}
                      onClick={() => setCategory(cat)}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </nav>

            <section aria-labelledby="faq-results-heading" className="min-w-0">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="faq-results-heading" className="font-display text-2xl font-bold text-ink md:text-3xl">
                    {category === ALL ? 'All questions' : category}
                  </h2>
                  <p id={liveId} className="mt-1 text-sm text-muted" aria-live="polite">
                    {loading
                      ? 'Loading questions…'
                      : `${filtered.length} question${filtered.length === 1 ? '' : 's'}${
                          query ? ` matching “${query}”` : ''
                        }`}
                  </p>
                </div>
                {(query || category !== ALL) && (
                  <button
                    type="button"
                    className="text-sm font-semibold text-brand underline-offset-2 hover:underline"
                    onClick={() => {
                      setSearchParams({}, { replace: true });
                    }}
                  >
                    Reset filters
                  </button>
                )}
              </div>

              {loading ? (
                <p className="text-sm text-muted">Loading…</p>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center">
                  <p className="font-display text-xl font-bold text-ink">No matching answers found.</p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                    Try a different search or send us your question.
                  </p>
                  <Link to="/contact" className="btn-primary mt-6 inline-flex">
                    Contact TGR
                  </Link>
                </div>
              ) : null}

              {!loading && filtered.length > 0 && (
                <div id={listId} className="space-y-3">
                  {filtered.map((faq) => {
                    const id = faqAnchor(faq);
                    const panelId = `${id}-panel`;
                    const open = openIds.has(id);
                    return (
                      <div
                        key={faq.id}
                        id={id}
                        className="faq-item scroll-mt-[5.5rem] rounded-2xl border border-line bg-white"
                      >
                        <h3 className="m-0">
                          <button
                            type="button"
                            className="faq-trigger flex w-full items-start justify-between gap-4 px-5 py-4 text-left md:px-6 md:py-5"
                            aria-expanded={open}
                            aria-controls={panelId}
                            onClick={() => toggle(id)}
                          >
                            <span className="text-[1.0625rem] font-semibold leading-snug text-ink md:text-lg">
                              <Highlight text={faq.question} query={query} />
                            </span>
                            <span
                              className={`mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-sm font-bold text-brand transition ${
                                open ? 'bg-brand text-white border-brand' : 'bg-surface'
                              }`}
                              aria-hidden
                            >
                              {open ? '−' : '+'}
                            </span>
                          </button>
                        </h3>
                        {open && (
                          <div
                            id={panelId}
                            role="region"
                            className="faq-panel px-5 pb-5 md:px-6 md:pb-6"
                          >
                            {faq.category && (
                              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                                {faq.category}
                              </p>
                            )}
                            <div className="space-y-3 text-[0.9375rem] leading-[1.7] text-[#3f4654] md:text-base">
                              {faq.answer.split(/\n+/).map((para, idx) => (
                                <p key={idx}>
                                  <Highlight text={para} query={query} />
                                </p>
                              ))}
                            </div>
                            {faq.related_link && (
                              <p className="mt-4">
                                <Link
                                  to={faq.related_link}
                                  className="text-sm font-semibold text-brand underline underline-offset-2"
                                >
                                  {faq.related_label || 'Learn more'}
                                </Link>
                              </p>
                            )}
                            <p className="mt-3">
                              <a
                                href={`#${id}`}
                                className="text-xs font-medium text-muted underline-offset-2 hover:text-brand hover:underline"
                              >
                                Link to this question
                              </a>
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          <aside className="faq-cta mt-12 rounded-2xl border border-line bg-navy px-6 py-8 text-white md:mt-16 md:px-10 md:py-10">
            <h2 className="font-display text-2xl font-bold md:text-3xl">Still have a question?</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
              Tell us what you need help with and we’ll direct your enquiry to the appropriate TGR
              team.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Contact Us
              </Link>
              <Link
                to="/admin/tickets"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Submit a Support Ticket
              </Link>
            </div>
            <p className="mt-4 text-xs text-white/55">
              Support tickets require a signed-in account. Public visitors can use Contact Us.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
