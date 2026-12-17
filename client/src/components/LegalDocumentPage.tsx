import { ReactNode, useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Seo } from './Seo';
import {
  LegalContact,
  LegalMeta,
  LegalSection,
  LegalSummaryItem,
  formatLegalDate,
} from '../content/legalShared';

type Props = {
  title: string;
  description: string;
  path: string;
  intro: string;
  companionNote: string;
  meta: LegalMeta;
  summary: LegalSummaryItem[];
  summaryDisclaimer: string;
  sections: LegalSection[];
  contact: LegalContact;
  contactHeading: string;
  contactIntro: string;
  relatedLinks?: Array<{ to: string; label: string }>;
  skipTargetId: string;
  tocAriaLabel: string;
  childrenAfterSections?: ReactNode;
};

export function LegalDocumentPage({
  title,
  description,
  path,
  intro,
  companionNote,
  meta,
  summary,
  summaryDisclaimer,
  sections,
  contact,
  contactHeading,
  contactIntro,
  relatedLinks = [],
  skipTargetId,
  tocAriaLabel,
  childrenAfterSections,
}: Props) {
  const tocId = useId();
  const [tocOpen, setTocOpen] = useState(false);
  const [activeId, setActiveId] = useState(sections[0]?.id || '');

  const effectiveLabel = formatLegalDate(meta.effectiveDate);
  const updatedLabel = formatLegalDate(meta.lastUpdated);
  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);

  useEffect(() => {
    const nodes = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) setActiveId(visible[0].target.id);
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [sectionIds]);

  return (
    <>
      <Seo title={title} description={description} path={path} />

      <a href={`#${skipTargetId}`} className="privacy-skip-link">
        Skip to {title.toLowerCase()} content
      </a>

      <div className="privacy-page bg-surface">
        <header className="privacy-hero border-b border-line bg-white">
          <div className="container-tgr py-10 md:py-12">
            <p className="eyebrow">Legal</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              {title}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted md:text-[1.0625rem] md:leading-[1.7]">
              {intro}
            </p>

            <dl className="privacy-meta mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {effectiveLabel && (
                <div>
                  <dt className="inline font-medium text-ink">Effective: </dt>
                  <dd className="inline">{effectiveLabel}</dd>
                </div>
              )}
              {updatedLabel && (
                <div>
                  <dt className="inline font-medium text-ink">Last updated: </dt>
                  <dd className="inline">{updatedLabel}</dd>
                </div>
              )}
              <div>
                <dt className="inline font-medium text-ink">Document version: </dt>
                <dd className="inline">{meta.version}</dd>
              </div>
              {!effectiveLabel && !updatedLabel && (
                <div className="basis-full text-sm text-muted">
                  Effective and last-updated dates will appear here once approved for publication.
                </div>
              )}
            </dl>

            <p className="mt-5 max-w-3xl border-l-2 border-brand/40 pl-4 text-sm leading-relaxed text-ink/80">
              {companionNote}
            </p>
          </div>
        </header>

        <div className="container-tgr py-8 md:py-12 lg:py-14">
          <div className="privacy-layout">
            <nav className="privacy-toc" aria-label={tocAriaLabel}>
              <div className="privacy-toc-inner">
                <button
                  type="button"
                  className="privacy-toc-toggle"
                  aria-expanded={tocOpen}
                  aria-controls={`${tocId}-panel`}
                  onClick={() => setTocOpen((v) => !v)}
                >
                  <span>On this page</span>
                  <ChevronDown
                    size={18}
                    className={`transition ${tocOpen ? 'rotate-180' : ''}`}
                    aria-hidden
                  />
                </button>
                <p id={tocId} className="privacy-toc-heading">
                  On this page
                </p>
                <div id={`${tocId}-panel`} className={`privacy-toc-panel ${tocOpen ? 'is-open' : ''}`}>
                  <ol className="privacy-toc-list">
                    {sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className={activeId === section.id ? 'is-active' : undefined}
                          onClick={() => setTocOpen(false)}
                        >
                          <span className="privacy-toc-num">{section.number}</span>
                          <span>{section.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </nav>

            <article id={skipTargetId} className="privacy-content" tabIndex={-1}>
              <section className="privacy-summary" aria-labelledby={`${skipTargetId}-summary-heading`}>
                <h2 id={`${skipTargetId}-summary-heading`} className="privacy-h2">
                  Plain-language summary
                </h2>
                <p className="privacy-p">{summaryDisclaimer}</p>
                <dl className="privacy-summary-list">
                  {summary.map((item) => (
                    <div key={item.label} className="privacy-summary-item">
                      <dt>{item.label}</dt>
                      <dd>{item.text}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              {sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="privacy-section"
                  aria-labelledby={`${section.id}-heading`}
                >
                  <h2 id={`${section.id}-heading`} className="privacy-h2">
                    <span className="privacy-section-num">{section.number}.</span> {section.title}
                  </h2>
                  {section.content.map((para, idx) => (
                    <p key={`${section.id}-p-${idx}`} className="privacy-p">
                      {renderInline(para)}
                    </p>
                  ))}
                  {section.subsections?.map((sub) => (
                    <div key={sub.title} className="privacy-subsection">
                      <h3 className="privacy-h3">{sub.title}</h3>
                      <ul className="privacy-ul">
                        {sub.content.map((item, idx) => (
                          <li key={`${sub.title}-${idx}`}>{renderInline(item)}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </section>
              ))}

              {childrenAfterSections}

              <aside className="privacy-contact-panel" aria-labelledby={`${skipTargetId}-contact-heading`}>
                <h2 id={`${skipTargetId}-contact-heading`} className="privacy-h2">
                  {contactHeading}
                </h2>
                <p className="privacy-p">{contactIntro}</p>
                <ul className="privacy-contact-details">
                  <li>
                    <span className="label">Organisation</span>
                    <span>{contact.organisationDisplayName}</span>
                  </li>
                  <li>
                    <span className="label">Email</span>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </li>
                  <li>
                    <span className="label">Phone</span>
                    <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`}>{contact.phone}</a>
                  </li>
                  <li>
                    <span className="label">Address</span>
                    <span>{contact.address}</span>
                  </li>
                </ul>
                <p className="privacy-p mt-4">
                  General enquiries:{' '}
                  <Link to={contact.contactPagePath} className="privacy-link">
                    Contact page
                  </Link>
                  {relatedLinks.length > 0 && (
                    <>
                      .{' '}
                      {relatedLinks.map((link, i) => (
                        <span key={link.to}>
                          {i > 0 ? ' · ' : null}
                          <Link to={link.to} className="privacy-link">
                            {link.label}
                          </Link>
                        </span>
                      ))}
                      .
                    </>
                  )}
                  {relatedLinks.length === 0 ? '.' : null}
                </p>
              </aside>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}

export function renderInline(text: string) {
  const parts = text.split(/(`[^`]+`|https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="privacy-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (/^https?:\/\//.test(part)) {
      const href = part.replace(/[.,)]$/, '');
      const trailing = part.slice(href.length);
      return (
        <span key={i}>
          <a href={href} className="privacy-link" rel="noopener noreferrer" target="_blank">
            {href}
          </a>
          {trailing}
        </span>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
