import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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
    month: 'long',
    year: 'numeric',
  });
}

export function InsightDetailPage() {
  const { slug } = useParams();
  const [insight, setInsight] = useState<Insight | null>(null);

  useEffect(() => {
    if (!slug) return;
    api.get<{ data: Insight }>(`/api/insights/${slug}`).then((r) => setInsight(r.data));
  }, [slug]);

  if (!insight) {
    return (
      <div className="container-tgr section-y">
        <p className="text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <>
      <Seo
        title={insight.seo_title || insight.title}
        description={insight.seo_description || insight.excerpt}
        path={`/insights/${insight.slug}`}
      />
      <article>
        <section className="border-b border-line bg-white">
          <div className="container-tgr section-y">
            <Reveal>
              <Link to="/insights" className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
                <ArrowLeft size={16} /> All insights
              </Link>
              <div className="mt-8 grid items-start gap-8 lg:mt-10 lg:grid-cols-[1fr_0.85fr] lg:gap-12">
                <div>
                  <p className="eyebrow">{insight.category}</p>
                  {formatDate(insight.published_at) && (
                    <p className="mt-3 text-sm text-muted">{formatDate(insight.published_at)}</p>
                  )}
                  <h1 className="heading-hero mt-4 max-w-3xl text-ink sm:mt-5">{insight.title}</h1>
                  <p className="body-lg mt-5 max-w-2xl">{insight.excerpt}</p>
                </div>
                <InsightTopicVisual
                  category={insight.category}
                  title={insight.title}
                  featured
                  className="hidden lg:block"
                />
              </div>
            </Reveal>
          </div>
        </section>

        <section className="bg-surface">
          <div className="container-tgr section-y">
            <Reveal>
              <div className="mx-auto max-w-3xl rounded-[1.25rem] border border-line bg-white px-5 py-8 sm:px-8 sm:py-10 md:px-10">
                <div className="prose-tgr" dangerouslySetInnerHTML={{ __html: insight.body || '' }} />
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Link to="/insights" className="text-sm font-semibold text-brand">
                  ← Back to insights
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand"
                >
                  Start a conversation <ArrowRight size={16} />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </article>
    </>
  );
}
