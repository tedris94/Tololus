import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { Reveal } from '../components/Reveal';
import { TeamSocialLinks } from '../components/TeamSocialLinks';
import { api, TeamMember } from '../services/api';

function initials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');
}

function memberGroup(role: string): string {
  const r = role.toLowerCase();
  if (r.includes('digital') || r.includes('technology') || r.includes('software')) return 'Digital';
  if (r.includes('healthcare') || r.includes('health') || r.includes('medical')) return 'Healthcare';
  if (r.includes('operations') || r.includes('operation')) return 'Operations';
  if (r.includes('education') || r.includes('consult')) return 'Education';
  if (
    r.includes('chief') ||
    r.includes('ceo') ||
    r.includes('executive') ||
    r.includes('director') ||
    r.includes('head of') ||
    r.includes('leadership')
  ) {
    return 'Leadership';
  }
  return 'Other';
}

export function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api.get<{ data: TeamMember[] }>('/api/team').then((r) => setMembers(r.data));
  }, []);

  const filters = useMemo(() => {
    const groups = new Set(members.map((m) => memberGroup(m.role)));
    return ['All', ...Array.from(groups).sort()];
  }, [members]);

  const visible = useMemo(
    () => (filter === 'All' ? members : members.filter((m) => memberGroup(m.role) === filter)),
    [members, filter]
  );

  return (
    <>
      <Seo
        title="Our Team"
        description="Meet the leadership team at Tololus Global Resources."
        path="/team"
      />

      <section className="relative overflow-hidden bg-navy text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgba(7,91,234,0.28),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_80%,rgba(7,91,234,0.12),transparent_45%)]" />

        <div className="container-tgr relative section-y">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">Leadership</p>
              <h1 className="heading-section mt-4 text-white">Meet Our Team</h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
                Experienced professionals committed to delivering excellence across all our service divisions.
              </p>
            </div>
          </Reveal>

          {filters.length > 1 && (
            <Reveal delay={80}>
              <div
                className="mt-8 flex flex-wrap gap-2 sm:mt-10"
                role="tablist"
                aria-label="Filter team by area"
              >
                {filters.map((item) => {
                  const active = filter === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                        active
                          ? 'bg-white text-navy'
                          : 'bg-white/8 text-white/80 hover:bg-white/14 hover:text-white'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </Reveal>
          )}

          <div className="mt-10 grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 sm:mt-12 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((member, i) => (
              <Reveal key={member.id} delay={i * 50}>
                <article className="group">
                  <div className="team-portrait relative aspect-[4/5] overflow-hidden rounded-2xl">
                    {member.photo_url ? (
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        className="absolute inset-0 h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center font-display text-5xl font-bold text-white/25">
                        {initials(member.name)}
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/50 to-transparent" />
                  </div>
                  <div className="mt-4 px-0.5">
                    <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                      {member.name}
                    </h2>
                    <p className="mt-1 text-sm text-white/55">{member.role}</p>
                    <TeamSocialLinks member={member} />
                    {member.bio && (
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/45">{member.bio}</p>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {!members.length && (
            <p className="mt-10 text-white/55">Team profiles will appear here soon.</p>
          )}
          {members.length > 0 && !visible.length && (
            <p className="mt-10 text-white/55">No team members in this group yet.</p>
          )}
        </div>
      </section>

      <section className="bg-surface">
        <div className="container-tgr section-y">
          <div className="rounded-[1.25rem] border border-line bg-white px-6 py-10 sm:px-10">
            <h2 className="heading-card text-ink sm:text-2xl">Want to Join Our Team?</h2>
            <p className="body-sm mt-3 max-w-xl">
              We are always looking for talented individuals who share our vision of excellence and innovation.
            </p>
            <Link to="/contact" className="btn-primary mt-6">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
