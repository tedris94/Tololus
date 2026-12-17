import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  GraduationCap,
  HeartPulse,
  Layers3,
  Lightbulb,
  Network,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
  Cpu,
} from 'lucide-react';
import { Seo } from '../components/Seo';
import { EnquiryForm } from '../components/EnquiryForm';
import { Reveal } from '../components/Reveal';
import { TeamSocialLinks } from '../components/TeamSocialLinks';
import { api, Business, Insight, PageSection, TeamMember } from '../services/api';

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

const FALLBACK_SECTORS = [
  'Digital Commerce',
  'Healthcare',
  'Education',
  'Hospitality',
  'Real Estate',
  'Technology',
];

function shortSector(label: string) {
  return label
    .replace(' Facilitation', '')
    .replace(' Consultancy', '')
    .replace(' & Dining', '')
    .replace(' & Development', '')
    .replace(' & Innovation', '');
}

function highlightHeadline(title: string) {
  const parts = title.split(/(?<=\.)\s+/);
  if (parts.length >= 2) {
    return (
      <>
        <span className="block">{parts[0]}</span>
        <span className="block">
          {parts.slice(1).join(' ').split(' ').map((word, i) =>
            ['One', 'Vision', 'Progress.', 'Progress'].includes(word) ? (
              <span key={i} className="text-brand">
                {word}{' '}
              </span>
            ) : (
              <span key={i}>{word} </span>
            )
          )}
        </span>
      </>
    );
  }
  return title.split(' ').map((word, i) =>
    ['One', 'Vision', 'Progress.', 'Progress'].includes(word) ? (
      <span key={i} className="text-brand">
        {word}{' '}
      </span>
    ) : (
      <span key={i}>{word} </span>
    )
  );
}

function EcosystemDiagram({ labels }: { labels: string[] }) {
  const nodes = labels.slice(0, 6);
  while (nodes.length < 6) nodes.push(FALLBACK_SECTORS[nodes.length]);

  const positions = nodes.map((_, i) => {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return {
      x: 50 + Math.cos(angle) * 36,
      y: 50 + Math.sin(angle) * 36,
      angle,
    };
  });

  return (
    <div className="eco-diagram" role="img" aria-label="TGR group with six connected business sectors">
      <svg className="eco-diagram__svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="38" fill="none" stroke="#075BEA" strokeOpacity="0.12" strokeDasharray="2 2.5" />
        <circle cx="50" cy="50" r="22" fill="url(#ecoGlow)" />
        <defs>
          <radialGradient id="ecoGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#075BEA" stopOpacity="0.18" />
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

export function HomePage() {
  const [sections, setSections] = useState<Record<string, PageSection>>({});
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [teamTotal, setTeamTotal] = useState(0);

  useEffect(() => {
    api.get<{ data: PageSection[] }>('/api/pages/home').then((r) => setSections(sectionMap(r.data)));
    api.get<{ data: Business[] }>('/api/businesses').then((r) => setBusinesses(r.data));
    api.get<{ data: Insight[] }>('/api/insights').then((r) => setInsights(r.data.slice(0, 3)));
    api.get<{ data: TeamMember[] }>('/api/team').then((r) => {
      setTeam(r.data.slice(0, 4));
      setTeamTotal(r.data.length);
    });
  }, []);

  const hero = sections.hero;
  const who = sections.who_we_are;
  const difference = sections.difference;
  const approach = sections.approach;
  const partnerships = sections.partnerships;
  const diffItems = (difference?.meta?.items as Array<{ title: string; body: string }>) || [];
  const steps = (approach?.meta?.steps as Array<{ title: string; body: string }>) || [];

  const sectors = useMemo(
    () => Array.from(new Set(businesses.map((b) => b.sector_label).filter(Boolean))),
    [businesses]
  );

  const impactStats = [
    { value: String(businesses.length || 6), label: 'Business Divisions' },
    { value: String(sectors.length || 6), label: 'Sectors Served' },
    { value: String(teamTotal || team.length || 4), label: 'Leadership Profiles' },
    { value: '1', label: 'Connected Group' },
  ];

  const ecosystemLabels = sectors.length ? sectors : FALLBACK_SECTORS;

  return (
    <>
      <Seo path="/" />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="hero-orb left-[-18%] top-[8%] h-48 w-48 bg-brand/15 sm:left-[-6%] sm:h-56 sm:w-56" />
        <div
          className="hero-orb right-[-20%] top-[42%] h-56 w-56 bg-brand/10 sm:right-[-4%] sm:top-[28%] sm:h-72 sm:w-72"
          style={{ animationDelay: '1.5s' }}
        />
        <div className="container-tgr grid items-center gap-10 pb-16 pt-10 sm:gap-12 sm:pb-20 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-24 lg:pt-20">
          <Reveal>
            <p className="eyebrow">{(hero?.meta?.eyebrow as string) || 'A Diversified Business Group'}</p>
            <h1 className="heading-hero mt-4 max-w-xl text-ink sm:mt-5">
              {highlightHeadline(hero?.title || 'Diverse Expertise. One Vision for Progress.')}
            </h1>
            <p className="body-lg mt-5 max-w-xl sm:mt-6">
              {hero?.body ||
                'From digital commerce and healthcare access to education, real estate, hospitality, and technology, we connect people with opportunities that move life and business forward.'}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
              <Link to="/businesses" className="btn-primary w-full sm:w-auto">
                Explore Our Businesses <ArrowRight size={16} />
              </Link>
              <Link to="/contact?division=Partnerships" className="btn-secondary w-full sm:w-auto">
                Partner With Us
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2 sm:mt-10">
              {['Six Specialized Divisions', 'Customer-Focused', 'Cross-Sector', 'Technology-Enabled'].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-line bg-white/80 px-3 py-1.5 text-[11px] font-medium text-muted sm:text-xs"
                >
                  {item}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="relative mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
            <div className="relative aspect-[5/4] overflow-hidden rounded-[1.25rem] border border-line bg-navy p-6 text-white shadow-xl shadow-navy/10 sm:aspect-square sm:rounded-[1.75rem] sm:p-8">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(7,91,234,0.45),transparent_55%)]" />
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-white/10" />
              <div className="absolute -bottom-8 -left-8 h-36 w-36 rounded-[2rem] bg-brand/30 blur-2xl" />
              <div className="relative flex h-full flex-col justify-between gap-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">TGR Ecosystem</p>
                  <p className="mt-3 font-display text-2xl font-bold leading-tight sm:mt-4 sm:text-3xl">
                    One group.
                    <br />
                    Six pathways.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {(sectors.length ? sectors : FALLBACK_SECTORS).slice(0, 4).map((sector) => (
                    <div
                      key={sector}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 backdrop-blur sm:rounded-2xl sm:py-3"
                    >
                      <p className="text-[11px] font-medium leading-snug text-white/85">{shortSector(sector)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs text-white/70 sm:text-sm">
                  <Network size={16} className="shrink-0 text-brand" />
                  Connected opportunities across industries
                </div>
              </div>
            </div>
          </Reveal>
        </div>
        <a
          href="#who-we-are"
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted lg:inline-flex"
        >
          Scroll <ArrowDown size={14} className="animate-bounce" />
        </a>
      </section>

      {/* WHO WE ARE */}
      <section id="who-we-are" className="border-y border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">{(who?.meta?.label as string) || 'Who We Are'}</p>
            <div className="mt-5 grid gap-8 lg:mt-6 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-12">
              <h2 className="heading-section max-w-md text-ink">
                {who?.title || 'One Vision. Multiple Ways to Create Value.'}
              </h2>
              <div>
                <div className="mb-5 h-px w-16 bg-brand" />
                <p className="body-lg max-w-xl">
                  {who?.body ||
                    'Tololus Global Resources brings together complementary services across six business areas. Our approach combines specialized expertise, strategic relationships, and customer-focused execution.'}
                </p>
                <Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand">
                  Discover TGR <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* BUSINESSES — responsive bento */}
      <section className="container-tgr section-y">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Our Businesses</p>
              <h2 className="heading-section mt-3 text-ink">Six Businesses. One Shared Vision.</h2>
            </div>
            <Link to="/businesses" className="text-sm font-semibold text-brand">
              Explore the Portfolio →
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(200px,auto)]">
          {businesses.map((b, idx) => {
            const Icon = sectorIcons[b.sector_label] || Layers3;
            const featured = idx === 0;
            return (
              <Reveal
                key={b.id}
                delay={idx * 50}
                className={
                  featured
                    ? 'sm:col-span-2 lg:col-span-3 lg:row-span-2'
                    : idx === 1 || idx === 2
                      ? 'lg:col-span-3'
                      : 'lg:col-span-2'
                }
              >
                <Link
                  to={`/businesses/${b.slug}`}
                  className={`group flex h-full min-h-[11.5rem] flex-col justify-between rounded-[1.25rem] border border-line p-5 transition duration-300 hover:-translate-y-1 hover:border-brand/35 hover:shadow-lg hover:shadow-brand/5 sm:p-6 ${
                    featured ? 'bg-navy text-white sm:min-h-[16rem] lg:min-h-0' : 'bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <p
                        className={`text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[11px] sm:tracking-[0.16em] ${
                          featured ? 'text-white/55' : 'text-brand'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')} · {b.sector_label}
                      </p>
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${
                          featured ? 'bg-white/10 text-white' : 'bg-brand/8 text-brand'
                        }`}
                      >
                        <Icon size={18} />
                      </span>
                    </div>
                    <h3 className={`heading-card mt-3 sm:mt-4 ${featured ? 'lg:text-3xl' : ''}`}>{b.name}</h3>
                    <p className={`body-sm mt-2.5 sm:mt-3 ${featured ? 'text-white/75' : ''}`}>{b.summary}</p>
                  </div>
                  <span
                    className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold sm:mt-6 ${
                      featured ? 'text-white' : 'text-brand'
                    }`}
                  >
                    Explore <ArrowRight size={14} className="transition duration-300 group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ECOSYSTEM */}
      <section className="relative overflow-hidden border-y border-line bg-white">
        <div className="absolute -left-24 top-10 hidden h-64 w-64 rounded-full bg-brand/5 blur-3xl sm:block" />
        <div className="absolute -right-16 bottom-0 hidden h-72 w-72 rounded-[3rem] bg-navy/5 sm:block" />
        <div className="container-tgr section-y relative grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <p className="eyebrow">Our Ecosystem</p>
            <h2 className="heading-section mt-3 max-w-md text-ink">
              One Group. Multiple Industries. Shared Possibilities.
            </h2>
            <p className="body-lg mt-5 max-w-lg">
              TGR brings together businesses across diverse industries, creating opportunities for collaboration,
              innovation and sustainable growth.
            </p>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand">
              Learn how we connect <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <EcosystemDiagram labels={ecosystemLabels} />
          </Reveal>
        </div>
      </section>

      {/* IMPACT — verified counts only */}
      <section className="bg-surface">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">Impact</p>
            <h2 className="heading-section mt-3 text-ink">Our Growing Impact.</h2>
            <p className="body-lg mt-4 max-w-2xl">
              Figures below are drawn from live site content — divisions, sectors, and leadership profiles currently
              published on TGR.
            </p>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-4">
            {impactStats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 70}>
                <div className="card-surface h-full px-4 py-6 sm:px-6 sm:py-8">
                  <p className="stat-value">{stat.value}</p>
                  <p className="mt-2.5 text-xs font-medium text-muted sm:mt-3 sm:text-sm">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DIFFERENCE */}
      <section className="border-y border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <p className="eyebrow">{(difference?.meta?.label as string) || 'The TGR Difference'}</p>
            <h2 className="heading-section mt-3 max-w-2xl text-ink">
              {difference?.title || 'Built Around Opportunities. Driven by Value.'}
            </h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 md:gap-6">
            {diffItems.map((item, i) => (
              <Reveal key={item.title} delay={i * 60}>
                <div className="relative h-full overflow-hidden rounded-[1.25rem] border border-line bg-surface/70 p-5 sm:p-7">
                  <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-brand/5" />
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                    {i === 0 ? (
                      <Layers3 size={18} />
                    ) : i === 1 ? (
                      <Sparkles size={18} />
                    ) : i === 2 ? (
                      <Network size={18} />
                    ) : (
                      <Lightbulb size={18} />
                    )}
                  </div>
                  <h3 className="heading-card text-ink">{item.title}</h3>
                  <p className="body-sm mt-3">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* APPROACH */}
      <section className="container-tgr section-y">
        <Reveal>
          <p className="eyebrow">{(approach?.meta?.label as string) || 'Our Approach'}</p>
          <h2 className="heading-section mt-3 text-ink">
            {approach?.title || 'From understanding to forward motion.'}
          </h2>
        </Reveal>
        <div className="relative mt-8 sm:mt-10">
          <div className="approach-line absolute left-0 right-0 top-8 hidden h-px lg:block" />
          <div className="approach-rail lg:hidden" aria-hidden="true" />
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 80}>
                <div className="relative rounded-[1.25rem] border border-line bg-white p-5 pl-14 sm:p-6 lg:pl-6">
                  <div className="absolute left-4 top-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-white shadow-md shadow-brand/20 sm:h-10 sm:w-10 sm:text-sm lg:static lg:mb-5 lg:left-auto lg:top-auto">
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <h3 className="heading-card text-ink lg:mt-0">{step.title}</h3>
                  <p className="body-sm mt-2">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,rgba(7,91,234,0.25),transparent_50%)]" />
        <div className="container-tgr section-y relative">
          <Reveal>
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">Leadership</p>
                <h2 className="heading-section mt-3 text-white">Meet Our Team</h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/65">
                  Experienced professionals committed to delivering excellence across all our service divisions.
                </p>
              </div>
              <Link to="/team" className="text-sm font-semibold text-white/80 hover:text-white">
                View full team →
              </Link>
            </div>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 min-[420px]:grid-cols-2 sm:mt-10 lg:grid-cols-4">
            {team.map((member, i) => (
              <Reveal key={member.id} delay={i * 60}>
                <article className="group">
                  <Link to="/team" className="block">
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
                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/50 to-transparent" />
                    </div>
                    <div className="mt-4">
                      <h3 className="font-display text-lg font-bold tracking-tight text-white">{member.name}</h3>
                      <p className="mt-1 text-sm text-white/55">{member.role}</p>
                    </div>
                  </Link>
                  <TeamSocialLinks member={member} />
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PARTNERSHIPS CTA */}
      <section className="relative overflow-hidden bg-brand text-white">
        <div className="absolute -left-20 top-0 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -right-10 bottom-0 h-72 w-72 rotate-12 rounded-[2rem] bg-navy/20" />
        <div className="container-tgr section-y relative flex flex-col gap-7 sm:gap-8 lg:flex-row lg:items-center lg:justify-between">
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">
              {(partnerships?.meta?.label as string) || 'Partnerships & Collaboration'}
            </p>
            <h2 className="heading-section mt-3 max-w-xl text-white">
              {partnerships?.title || "Let's Build Something Valuable Together."}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {partnerships?.body ||
                'Whether you are exploring a service, seeking a business partner, or discussing a new opportunity, we welcome a conversation.'}
            </p>
          </Reveal>
          <Reveal delay={100}>
            <Link
              to="/contact?division=Partnerships"
              className="inline-flex min-h-[2.875rem] w-full items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-brand shadow-lg shadow-navy/10 hover:bg-surface sm:w-auto"
            >
              Start a Conversation
            </Link>
          </Reveal>
        </div>
      </section>

      {/* INSIGHTS */}
      <section className="container-tgr section-y">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Insights & Updates</p>
              <h2 className="heading-section mt-3 text-ink">Ideas for what comes next.</h2>
            </div>
            <Link to="/insights" className="text-sm font-semibold text-brand">
              View all insights →
            </Link>
          </div>
        </Reveal>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
          {insights.map((insight, i) => (
            <Reveal key={insight.id} delay={i * 70}>
              <Link
                to={`/insights/${insight.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-lg hover:shadow-navy/5"
              >
                <div className="h-2 bg-gradient-to-r from-brand via-brand/60 to-navy/40" />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand sm:text-[11px]">
                    {insight.category}
                  </p>
                  <h3 className="heading-card mt-3 leading-snug text-ink group-hover:text-brand">{insight.title}</h3>
                  <p className="body-sm mt-3 flex-1">{insight.excerpt}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Read article <ArrowRight size={14} className="transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="border-t border-line bg-white">
        <div className="container-tgr section-y">
          <Reveal>
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
              <div>
                <p className="eyebrow">Contact & Enquiries</p>
                <h2 className="heading-section mt-3 text-ink">Tell Us What You’re Looking For.</h2>
                <p className="body-lg mt-4">
                  Share your enquiry and we’ll direct you to the appropriate TGR business division.
                </p>
              </div>
              <div className="rounded-[1.25rem] border border-line bg-surface/60 p-4 sm:p-6 md:p-8">
                <EnquiryForm variant="contact" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
