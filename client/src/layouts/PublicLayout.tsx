import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../components/Logo';
import { BackToTop } from '../components/BackToTop';
import { useAuth } from '../context/AuthContext';
import { api, NavItem } from '../services/api';

const fallbackNav = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Businesses', href: '/businesses' },
  { label: 'Team', href: '/team' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
];

export function PublicLayout() {
  const { user, loading: authLoading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [nav, setNav] = useState(fallbackNav);
  const [footerNav, setFooterNav] = useState<NavItem[]>([]);
  const [contact, setContact] = useState<Record<string, string>>({});

  useEffect(() => {
    api
      .get<{ data: NavItem[] }>('/api/navigation?location=header')
      .then((r) => {
        if (r.data?.length) setNav(r.data.map((i) => ({ label: i.label, href: i.href })));
      })
      .catch(() => undefined);
    api
      .get<{ data: NavItem[] }>('/api/navigation?location=footer')
      .then((r) => setFooterNav(r.data || []))
      .catch(() => undefined);
    api
      .get<{ data: Record<string, unknown> }>('/api/settings/public')
      .then((r) => setContact((r.data?.contact as Record<string, string>) || {}))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-surface">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg bg-brand px-3 py-2 text-white"
      >
        Skip to main content
      </a>
      <header
        className={`sticky top-0 z-40 transition duration-300 ${
          scrolled
            ? 'border-b border-line/80 bg-white/90 shadow-sm shadow-navy/5 backdrop-blur-md'
            : 'border-b border-transparent bg-surface/80 backdrop-blur-sm'
        }`}
      >
        <div className="container-tgr flex h-16 items-center justify-between md:h-[4.25rem]">
          <Logo />
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main navigation">
            {nav.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `rounded-lg px-2.5 py-2 text-[13px] font-medium transition ${
                    isActive ? 'bg-brand/8 text-brand' : 'text-ink/80 hover:bg-white hover:text-brand'
                  }`
                }
                end={item.href === '/'}
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/contact?division=Partnerships"
              className="btn-primary ml-2 !min-h-0 px-4 py-2 text-[13px]"
            >
              Partner With Us
            </Link>
            {!authLoading &&
              (user ? (
                <Link
                  to="/admin"
                  className="ml-1 rounded-lg border border-line bg-white px-3 py-2 text-[13px] font-semibold text-ink hover:border-brand/40 hover:text-brand"
                >
                  Dashboard
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="ml-1 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink/80 hover:bg-white hover:text-brand"
                >
                  Sign in
                </Link>
              ))}
          </nav>
          <div className="flex items-center gap-2 xl:hidden">
            {!authLoading &&
              (user ? (
                <Link
                  to="/admin"
                  className="rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
                >
                  Dashboard
                </Link>
              ) : (
                <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-semibold text-brand">
                  Sign in
                </Link>
              ))}
            <button
              type="button"
              className="rounded-xl border border-line bg-white p-2.5"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {open && (
          <div className="border-t border-line bg-white px-4 py-5 xl:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-surface"
                >
                  {item.label}
                </Link>
              ))}
              {!authLoading &&
                (user ? (
                  <Link
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-surface"
                  >
                    Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-medium text-ink hover:bg-surface"
                  >
                    Sign in
                  </Link>
                ))}
              <Link
                to="/contact?division=Partnerships"
                onClick={() => setOpen(false)}
                className="btn-primary mt-2 w-full"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        <Outlet />
      </main>

      <BackToTop />

      <footer className="bg-navy text-white">
        <div className="container-tgr grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 sm:gap-10 lg:grid-cols-4 lg:gap-12 lg:py-16">
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo light />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              Connecting opportunities across six specialized business divisions. Creating lasting value.
            </p>
            <Link to="/contact" className="mt-5 inline-block text-sm font-semibold text-white hover:text-brand">
              Start a conversation →
            </Link>
          </div>
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Navigate</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {(footerNav.length
                ? footerNav.filter((i) => !['Privacy Policy', 'Terms of Use', 'FAQ'].includes(i.label))
                : fallbackNav
              ).map((i) => (
                <li key={`${i.label}-${i.href}`}>
                  <Link to={i.href} className="hover:text-white">
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Our Businesses</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link to="/businesses/tostom-ecommerce" className="hover:text-white">
                  TOSTOM E-Commerce
                </Link>
              </li>
              <li>
                <Link to="/businesses/modooba-healthcare" className="hover:text-white">
                  MODOOBA Healthcare
                </Link>
              </li>
              <li>
                <Link to="/businesses/tgr-educational-consults" className="hover:text-white">
                  TGR Educational Consults
                </Link>
              </li>
              <li>
                <Link to="/businesses/nature-delight" className="hover:text-white">
                  Nature Delight
                </Link>
              </li>
              <li>
                <Link to="/businesses/tololus-realta" className="hover:text-white">
                  TOLO'LUS REALTA
                </Link>
              </li>
              <li>
                <Link to="/businesses/digital-solutions" className="hover:text-white">
                  Digital Solutions
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Contact</h3>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-white/75">
              <li>{contact.email || 'info@tololus.com'}</li>
              <li>{contact.phone || '+234 (0) 800 000 0000'}</li>
              <li>
                {contact.address ||
                  'Wokili Street Power Line F01 Kubwa Bawari Abuja 901101, Federal Capital Territory'}
              </li>
              <li>{contact.hours || 'Mon–Fri, 9:00–17:00 WAT'}</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-tgr flex flex-col gap-3 py-5 text-xs text-white/50 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Tololus Global Resources. All rights reserved.</p>
            <p className="font-medium text-white/70">One vision. Six pathways.</p>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              <Link to="/privacy" className="hover:text-white">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white">
                Terms of Use
              </Link>
              <Link to="/faq" className="hover:text-white">
                FAQ
              </Link>
              <Link to={user ? '/admin' : '/login'} className="hover:text-white">
                {user ? 'Dashboard' : 'Sign in'}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
