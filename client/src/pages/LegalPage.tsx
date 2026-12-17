import { useEffect, useState } from 'react';
import { Seo } from '../components/Seo';
import { api, PageSection } from '../services/api';

export function LegalPage({ pageKey, path }: { pageKey: 'privacy' | 'terms'; path: string }) {
  const [section, setSection] = useState<PageSection | null>(null);

  useEffect(() => {
    api.get<{ data: PageSection[] }>(`/api/pages/${pageKey}`).then((r) => setSection(r.data[0] || null));
  }, [pageKey]);

  return (
    <>
      <Seo title={section?.title || pageKey} description={section?.body?.slice(0, 150)} path={path} />
      <section className="mx-auto max-w-3xl px-4 py-14 md:px-6 md:py-20">
        <h1 className="text-4xl font-extrabold tracking-tight">{section?.title}</h1>
        <p className="mt-8 leading-relaxed text-muted whitespace-pre-line">{section?.body}</p>
      </section>
    </>
  );
}
