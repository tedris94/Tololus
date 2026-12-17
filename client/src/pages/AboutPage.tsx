import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Cpu,
  GraduationCap,
  HeartPulse,
  Layers3,
  Network,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { Reveal } from '../components/Reveal';
import { api, Business, PageSection, TeamMember } from '../services/api';

function sectionMap(sections: PageSection[]) {
  const map: Record<string, PageSection> = {};
  for (const s of sections) map[s.section_key] = s;
  return map;
}

const sectorIcons: Record<string, typeof ShoppingBag> = {
  'Digital Commerce': ShoppingBag,
  'Healthcare Facilitation': HeartPulse,
  'Education Consultancy': GraduationCap,
  'Hospitality & Dining': UtensilsCrossed,
  'Real Estate & Development': Building2,
  'Technology & Innovation': Cpu,
};

const VALUE_POINTS = [
  {
    title: 'Focused Expertise',
    body: 'Each business responds to the needs of its own sector.',
  },
  {
    title: 'Shared Standards',
    body: 'Clear, responsible and professional service across the group.',
  },
  {
    title: 'Connected Perspective',
    body: 'Broader insight shaped by experience across multiple industries.',
  },
  {
    title: 'Long-Term Relationships',
    body: 'Partnerships built around useful and sustainable outcomes.',
  },
];

const PRINCIPLE_DISPLAY: Record<string, string> = {
  'Customer Focus': 'People and outcomes first.',
  Adaptability: 'Adapt with purpose.',
  'Professional Trust': 'Earn trust through clarity.',
  'Practical Innovation': 'Improve what matters.',
};

function shortSector(label: string) {
  return label
    .replace(' Facilitation', '')
    .replace(' Consultancy', '')
    .replace(' & Dining', '')
    .replace(' & Development', '')
    .replace(' & Innovation', '');
}

function AboutEcosystemVisual({ labels }: { labels: string[] }) {
  const nodes = labels.slice(0, 6);
  while (nodes.length < 6) {
    nodes.push(['Commerce', 'Healthcare', 'Education', 'Hospitality', 'Real Estate', 'Technology'][nodes.length]);
  }

  const positions = nodes.map((_, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return {
      x: 50 + Math.cos(angle) * 36,
      y: 50 + Math.sin(angle) * 36,
    };
  });

  return (
    <div className="eco-diagram" role="img" aria-label="TGR group with six connected business sectors">
      <svg className="eco-diagram__svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="none" stroke="#075BEA" strokeOpacity="0.14" strokeDasharray="2 2.5" />
        <circle cx="50" cy="50" r="22" fill="url(#aboutEcoGlow)" />
        <defs>
          <radialGradient id="aboutEcoGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#075BEA" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#075BEA" stopOpacity="0" />
          </radialGradient>
        </defs>
        {positions.map((pos, i) => (
          <line
            key={nodes[i]}
            x1="50"
            y1="50"
            x2={pos.x}
            y2={pos.y}
            stroke="#0D1728"
            strokeOpacity="0.12"
            strokeWidth="0.6"
          />
        ))}
      </svg>
      <div className="eco-hub">TGR</div>
      {nodes.map((label, i) => (
        <span
          key={`${label}-${i}`}
          className="eco-node"
          style={{
            left: `${positions[i].x}%`,
            top: `${positions[i].y}%`,
            animationDelay: `${i * 0.35}s`,
          }}
        >
          {shortSector(label)}
        </span>
      ))}
    </div>
  );
}

export function AboutPage() {
  const [sections, setSections] = useState<Record<string, PageSection>>({});
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    api.get<{ data: PageSection[] }>('/api/pages/about').then((r) => setSections(sectionMap(r.data)));
    api.get<{ data: Business[] }>('/api/businesses').then((r) => setBusinesses(r.data));
    api.get<{ data: TeamMember[] }>('/api/team').then((r) => setTeam(r.data.slice(0, 4)));
  }, []);

  const hero = sections.hero;
  const overview = sections.overview;
  const vision = sections.vision;
  const mission = sections.mission;
  const principles = (sections.principles?.meta?.items as Array<{ title: string; body: string }>) || [];

  const sectors = useMemo(
    () => Array.from(new Set(businesses.map((b) => b.sector_label).filter(Boolean))),
    [businesses]
  );

  const ecosystemLabels = sectors.length
    ? sectors
    : ['Digital Commerce', 'Healthcare', 'Education', 'Hospitality', 'Real Estate', 'Technology'];

  return (
    <>
      <Seo
        title="About TGR"
        description={
          hero?.body ||
          'TGR brings together focused businesses across commerce, healthcare, education, hospitality, real estate and technology.'
        }
        path="/about"
      />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-orb left-[-18%] top-[8%] h-48 w-48 bg-brand/15 sm:left-[-6%] sm:h-56 sm:w-56" />
        <div
          className="hero-orb right-[-16%] top-[48%] h-56 w-56 bg-brand/10 sm:right-[-4%] sm:top-[24%] sm:h-72 sm:w-72"
          style={{ animationDelay: '1.4s' }}
        />
        <div className="container-tgr grid items-center gap-10 pb-16 pt-10 sm:gap-12 sm:pb-20 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:pb-24 lg:pt-20">
          <Reveal>
            <p className="eyebrow">{(hero?.meta?.label as string) || 'About TGR'}</p>
            <h1 className="heading-hero mt-4 max-w-xl text-ink sm:mt-5">
              Six businesses.
              <br />
              <span className="text-brand">One shared direction.</span>
            </h1>
            <p className="mt-3 text-sm font-medium text-muted/90 sm:text-base">
              {hero?.title || 'One enterprise. A wider field of possibility.'}
            </p>
            <p className="body-lg mt-5 max-w-xl sm:mt-6">
              {hero?.body ||
                'TGR brings together focused businesses across commerce, healthcare, education, hospitality, real estate and technology—united by a commitment to practical service, trusted relationships and long-term value.'}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Link to="/businesses" className="btn-primary w-full sm:w-auto">
                Explore Our Businesses <ArrowRight size={16} />
              </Link>
              <Link to="/contact?division=Partnerships" className="btn-secondary w-full sm:w-auto">
                Partner With Us
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100} className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
            <div className="rounded-[1.5rem] border border-line bg-white p-5 shadow-xl shadow-navy/5 sm:p-7">
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">TGR Ecosystem</p>
                <Network size={16} className="text-brand" aria-hidden="true" />
              </div>
              <AboutEcosystemVisual labels={ecosystemLabels} />
              <p className="mt-4 text-center text-xs leading-relaxed text-muted sm:text-sm">
                Six focused businesses. One connected group.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* COMPANY OVERVIEW */}
      <section className="border-y border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">{(overview?.meta?.label as string) || 'Company Overview'}</p>
            <div className="mt-5 grid gap-10 lg:mt-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-14">
              <div>
                <h2 className="heading-section max-w-xl text-ink">
                  {overview?.title || 'Different capabilities. One shared commitment to value.'}
                </h2>
                <div className="mt-5 h-px w-16 bg-brand" />
                <p className="body-lg mt-6 max-w-xl">
                  {overview?.body ||
                    'Each TGR business serves a distinct market with its own specialist focus. As a group, we provide a shared foundation of professional standards, relationship-led service and practical innovation.'}
                </p>
              </div>
              <aside className="grid grid-cols-2 gap-3 sm:gap-4 lg:pt-2">
                <div className="rounded-[1.25rem] border border-line bg-surface/80 px-5 py-6">
                  <p className="stat-value">{businesses.length || 6}</p>
                  <p className="mt-2 text-sm font-medium text-muted">Businesses</p>
                </div>
                <div className="rounded-[1.25rem] border border-line bg-surface/80 px-5 py-6">
                  <p className="stat-value">{sectors.length || 6}</p>
                  <p className="mt-2 text-sm font-medium text-muted">Sectors</p>
                </div>
                <div className="col-span-2 rounded-[1.25rem] border border-line bg-navy px-5 py-6 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">Group structure</p>
                  <p className="mt-3 font-display text-lg font-bold leading-snug sm:text-xl">
                    One parent brand. Six specialist divisions.
                  </p>
                </div>
              </aside>
            </div>
          </Reveal>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="bg-surface">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">Purpose</p>
            <h2 className="heading-section mt-3 max-w-2xl text-ink">Vision and mission.</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-0 lg:mt-12 lg:grid-cols-2">
            <Reveal delay={60}>
              <div className="border-b border-line py-8 pr-0 lg:border-b-0 lg:border-r lg:py-2 lg:pr-10">
                <p className="font-display text-4xl font-extrabold tracking-tight text-brand/25 sm:text-5xl">01</p>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">Vision</p>
                <p className="mt-4 max-w-md font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {vision?.body ||
                    'To create wider access to valuable services and opportunities across the communities and sectors we serve.'}
                </p>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="py-8 pl-0 lg:py-2 lg:pl-10">
                <p className="font-display text-4xl font-extrabold tracking-tight text-brand/25 sm:text-5xl">02</p>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">Mission</p>
                <p className="mt-4 max-w-md font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                  {mission?.body ||
                    'To build focused, dependable businesses that combine sector knowledge, strong relationships and practical solutions.'}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* HOW THE GROUP CREATES VALUE */}
      <section className="border-y border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">Value</p>
            <h2 className="heading-section mt-3 max-w-2xl text-ink">How the group creates value.</h2>
          </Reveal>
          <ol className="mt-10 space-y-0 sm:mt-12">
            {VALUE_POINTS.map((item, i) => (
              <Reveal key={item.title} delay={i * 50}>
                <li
                  className={`grid grid-cols-1 gap-3 border-t border-line py-7 sm:grid-cols-[7rem_1fr] sm:items-baseline sm:gap-8 sm:py-8 ${
                    i === VALUE_POINTS.length - 1 ? 'border-b' : ''
                  }`}
                >
                  <span className="font-display text-sm font-bold tracking-[0.14em] text-brand">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="max-w-2xl">
                    <h3 className="heading-card text-ink">{item.title}</h3>
                    <p className="body-sm mt-2">{item.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* GUIDING PRINCIPLES */}
      <section className="bg-surface">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">{(sections.principles?.meta?.label as string) || 'Guiding Principles'}</p>
            <h2 className="heading-section mt-3 max-w-2xl text-ink">
              {sections.principles?.title || 'How we intend to create value.'}
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-0 md:mt-12 md:grid-cols-2">
            {principles.map((item, i) => (
              <Reveal key={item.title} delay={i * 50}>
                <div className="border-t border-line py-7 md:py-8">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
                    {String(i + 1).padStart(2, '0')} · {item.title}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
                    {PRINCIPLE_DISPLAY[item.title] || item.title}
                  </h3>
                  <p className="body-sm mt-3 max-w-md">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SIX-BUSINESS ECOSYSTEM */}
      <section className="border-y border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow">Our Businesses</p>
                <h2 className="heading-section mt-3 text-ink">Six focused businesses. One group.</h2>
                <p className="body-lg mt-4">
                  Each business maintains a distinct sector focus while contributing to TGR’s broader commitment to
                  useful services, strong relationships and sustainable value.
                </p>
              </div>
              <Link to="/businesses" className="text-sm font-semibold text-brand">
                View all businesses →
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((b, idx) => {
              const Icon = sectorIcons[b.sector_label] || Layers3;
              return (
                <Reveal key={b.id} delay={idx * 45}>
                  <Link
                    to={`/businesses/${b.slug}`}
                    className="group flex h-full flex-col justify-between rounded-[1.25rem] border border-line bg-surface/50 p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/35 hover:bg-white hover:shadow-lg hover:shadow-brand/5 sm:p-6"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand sm:text-[11px]">
                          {String(idx + 1).padStart(2, '0')} · {b.sector_label}
                        </p>
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand/8 text-brand sm:h-10 sm:w-10">
                          <Icon size={18} aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="heading-card mt-3 text-ink sm:mt-4">{b.name}</h3>
                      <p className="body-sm mt-2.5">{b.summary}</p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                      Explore <ArrowRight size={14} className="transition duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEADERSHIP — only when verified profiles exist */}
      {team.length > 0 && (
        <section className="relative overflow-hidden bg-navy text-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(7,91,234,0.25),transparent_50%)]" />
          <div className="container-tgr section-y relative">
            <Reveal>
              <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">Leadership</p>
                  <h2 className="heading-section mt-3 text-white">Meet Our Team</h2>
                  <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/65">
                    Experienced professionals committed to delivering excellence across our service divisions.
                  </p>
                </div>
                <Link to="/team" className="text-sm font-semibold text-white/80 hover:text-white">
                  View full team →
                </Link>
              </div>
            </Reveal>
            <div className="mt-8 grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 sm:mt-10 lg:grid-cols-4">
              {team.map((member, i) => (
                <Reveal key={member.id} delay={i * 50}>
                  <Link to="/team" className="group block">
                    <div className="team-portrait relative aspect-[4/5] overflow-hidden rounded-2xl">
                      {member.photo_url ? (
                        <img
                          src={member.photo_url}
                          alt={member.name}
                          className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center font-display text-4xl font-bold text-white/25">
                          {member.name
                            .split(' ')
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                      )}
                    </div>
                    <div className="mt-4">
                      <h3 className="font-display text-lg font-bold tracking-tight text-white">{member.name}</h3>
                      <p className="mt-1 text-sm text-white/55">{member.role}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PARTNERSHIP CTA */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rotate-12 rounded-[2rem] bg-navy/20" />
        <div className="container-tgr section-y relative flex flex-col gap-7 sm:gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
              Partnerships & Collaboration
            </p>
            <h2 className="heading-section mt-3 max-w-xl text-white">Let’s explore what we can build together.</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              Speak with TGR about partnerships, services or opportunities across our business portfolio.
            </p>
          </Reveal>
          <Reveal delay={80}>
            <Link
              to="/contact?division=Partnerships"
              className="inline-flex min-h-[2.875rem] w-full items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand shadow-lg shadow-navy/10 hover:bg-surface sm:w-auto"
            >
              Partner With Us
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
