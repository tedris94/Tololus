import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Seo } from '../components/Seo';
import { EnquiryForm } from '../components/EnquiryForm';
import { api } from '../services/api';

type ContactInfo = {
  email?: string;
  phone?: string;
  address?: string;
  hours?: string;
  map_embed_url?: string;
  map_link?: string;
};

export function ContactPage() {
  const [contact, setContact] = useState<ContactInfo>({});

  useEffect(() => {
    api
      .get<{ data: Record<string, unknown> }>('/api/settings/public')
      .then((r) => setContact((r.data?.contact as ContactInfo) || {}))
      .catch(() => undefined);
  }, []);

  const address =
    contact.address || 'Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory';
  const phone = contact.phone || '+234 (0) 800 000 0000';
  const email = contact.email || 'info@tololus.com';
  const hours = contact.hours || 'Mon–Fri, 9:00–17:00 WAT';

  const mapLink =
    contact.map_link ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  const mapEmbed = useMemo(() => {
    if (contact.map_embed_url) return contact.map_embed_url;
    return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=&z=13&ie=UTF8&iwloc=&output=embed`;
  }, [contact.map_embed_url, address]);

  const hourRows = parseHours(hours);

  return (
    <>
      <Seo
        title="Contact Us"
        description="Reach Tololus Global Resources — we welcome questions, partnerships, and collaboration."
        path="/contact"
      />

      <section className="relative overflow-hidden bg-brand text-white">
        <div className="pointer-events-none absolute inset-0 opacity-20">
          <div className="absolute -left-20 top-0 h-full w-1/2 rotate-12 bg-white/10" />
          <div className="absolute right-0 top-10 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/75">Tololus Global Resources</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight md:text-6xl">Contact Us</h1>
          <p className="mt-4 max-w-2xl text-base text-white/85 md:text-lg">
            Reach the group office — we welcome questions, visits, and collaboration across our six business divisions.
          </p>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:grid-cols-2 md:gap-16 md:px-6 md:py-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Get In Touch</p>
            <div className="mt-2 h-px w-14 bg-brand" />
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-ink">Send Us A Message</h2>
            <p className="mt-3 text-sm text-muted">
              Share your enquiry and we’ll direct you to the appropriate TGR business division.
            </p>
            <div className="mt-8">
              <EnquiryForm variant="contact" />
            </div>
            <p className="mt-5 text-xs leading-relaxed text-muted">
              We typically respond within two working days. Urgent matters may be directed to our phone lines.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Location</p>
            <div className="mt-2 h-px w-14 bg-brand" />

            <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
              <div className="aspect-[16/11] w-full bg-zinc-100">
                <iframe
                  title="Tololus office location map"
                  src={mapEmbed}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
              <a
                href={mapLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand hover:text-brand-dark"
              >
                Open in Google Maps <ExternalLink size={14} />
              </a>
            </div>

            <div className="mt-8 space-y-7">
              <InfoBlock label="Address" icon={<MapPin size={16} className="text-brand" />}>
                <p className="font-medium text-ink">{address}</p>
              </InfoBlock>

              <InfoBlock label="Telephone" icon={<Phone size={16} className="text-brand" />}>
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="block font-semibold text-ink hover:text-brand">
                  {phone}
                </a>
                <a href={`mailto:${email}`} className="mt-1 inline-flex items-center gap-2 text-sm text-muted hover:text-brand">
                  <Mail size={14} /> {email}
                </a>
              </InfoBlock>

              <InfoBlock label="Office Hours">
                <div className="grid gap-3 sm:grid-cols-2">
                  {hourRows.map((row) => (
                    <div key={row.label}>
                      <p className="text-sm font-semibold text-ink">{row.label}</p>
                      <p className="mt-1 text-sm text-muted">{row.value}</p>
                    </div>
                  ))}
                </div>
              </InfoBlock>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoBlock({
  label,
  icon,
  children,
}: {
  label: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        {icon}
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">{label}</p>
      </div>
      {children}
    </div>
  );
}

function parseHours(hours: string): Array<{ label: string; value: string }> {
  if (hours.includes('|')) {
    return hours.split('|').map((part) => {
      const [label, ...rest] = part.split(':');
      return {
        label: (label || 'Hours').trim(),
        value: rest.join(':').trim() || part.trim(),
      };
    });
  }
  return [
    { label: 'Weekdays', value: hours },
    { label: 'Weekend', value: 'By appointment' },
  ];
}
