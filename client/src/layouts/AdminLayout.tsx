import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileText,
  HelpCircle,
  Image,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquare,
  Navigation,
  Newspaper,
  Quote,
  ScrollText,
  Settings,
  Shield,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Seo } from '../components/Seo';
import { api } from '../services/api';

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  caps?: string[];
};

type Group = { label: string; items: NavItem[] };

const groups: Group[] = [
  {
    label: 'CMS',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true, caps: ['dashboard.view'] },
      { to: '/admin/businesses', label: 'Businesses', icon: Building2, caps: ['cms.view'] },
      { to: '/admin/team', label: 'Team', icon: UserRound, caps: ['cms.view'] },
      { to: '/admin/insights', label: 'Insights', icon: Newspaper, caps: ['cms.view'] },
      { to: '/admin/sections', label: 'Sections', icon: FileText, caps: ['cms.view'] },
      { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle, caps: ['cms.view'] },
      { to: '/admin/testimonials', label: 'Testimonials', icon: Quote, caps: ['cms.view'] },
      { to: '/admin/media', label: 'Media', icon: Image, caps: ['cms.media'] },
      { to: '/admin/navigation', label: 'Navigation', icon: Navigation, caps: ['cms.view'] },
      { to: '/admin/settings', label: 'Settings', icon: Settings, caps: ['settings.manage', 'cms.view'] },
    ],
  },
  {
    label: 'Support',
    items: [
      { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare, caps: ['enquiries.view'] },
      { to: '/admin/tickets', label: 'Tickets', icon: LifeBuoy, caps: ['tickets.view'] },
    ],
  },
  {
    label: 'HR',
    items: [
      { to: '/admin/departments', label: 'Departments', icon: Building2, caps: ['departments.manage', 'employees.view'] },
      { to: '/admin/employees', label: 'Employees', icon: Users, caps: ['employees.view'] },
      { to: '/admin/leave', label: 'Leave', icon: CalendarDays, caps: ['leave.view', 'leave.request', 'leave.approve'] },
    ],
  },
  {
    label: 'Recruitment',
    items: [
      { to: '/admin/vacancies', label: 'Vacancies', icon: Briefcase, caps: ['jobs.view'] },
      { to: '/admin/applications', label: 'Applications', icon: ClipboardList, caps: ['applications.view'] },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/users', label: 'Users', icon: Users, caps: ['users.view', 'users.manage'] },
      { to: '/admin/roles', label: 'Roles', icon: Shield, caps: ['roles.manage', 'users.view'] },
      { to: '/admin/audit', label: 'Audit', icon: ScrollText, caps: ['audit.view'] },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    ],
  },
];

type Notice = {
  id: number;
  title: string;
  body?: string;
  link?: string | null;
  read_at?: string | null;
  created_at?: string;
};

export function AdminLayout() {
  const { user, loading, logout, hasCapability } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    if (!user) return;
    api
      .get<{ data: Notice[] }>('/api/admin/notifications?pageSize=8')
      .then((r) => setNotices(r.data || []))
      .catch(() => setNotices([]));
  }, [user]);

  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-surface text-muted">Loading…</div>;
  }
  if (!user) return <Navigate to="/login" replace />;

  const unread = notices.filter((n) => !n.read_at).length;

  function visible(item: NavItem) {
    if (!item.caps?.length) return true;
    return item.caps.some((cap) => hasCapability(cap));
  }

  async function onLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Seo title="Admin" path="/admin" />
      <div className="flex min-h-screen">
        {open && (
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-30 bg-navy/40 md:hidden"
            onClick={() => setOpen(false)}
          />
        )}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition md:static md:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <Link to="/admin" className="font-display text-lg font-extrabold tracking-tight">
              TGR <span className="text-brand">Admin</span>
            </Link>
            <button type="button" className="md:hidden" onClick={() => setOpen(false)} aria-label="Close sidebar">
              <X size={18} />
            </button>
          </div>
          <nav className="flex-1 space-y-5 overflow-y-auto p-3">
            {groups.map((group) => {
              const items = group.items.filter(visible);
              if (!items.length) return null;
              return (
                <div key={group.label}>
                  <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/40">
                    {group.label}
                  </p>
                  <div className="space-y-0.5">
                    {items.map((link) => (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.end}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                            isActive ? 'bg-brand text-white' : 'text-white/75 hover:bg-white/5 hover:text-white'
                          }`
                        }
                      >
                        <link.icon size={16} />
                        {link.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="border-t border-white/10 p-4">
            <p className="truncate text-sm font-medium text-white">{user.name}</p>
            <p className="truncate text-xs text-white/50">{user.email}</p>
            <button
              type="button"
              onClick={onLogout}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <LogOut size={15} /> Log out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 md:px-6">
            <button
              type="button"
              className="rounded-lg border border-line p-2 md:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label="Open sidebar"
            >
              <Menu size={18} />
            </button>
            <p className="hidden text-sm text-muted sm:block">Tololus management</p>
            <div className="ml-auto flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  className="relative rounded-lg border border-line p-2 text-ink hover:bg-surface"
                  aria-label="Notifications"
                  onClick={() => {
                    setBellOpen((v) => !v);
                    setMenuOpen(false);
                  }}
                >
                  <Bell size={16} />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </button>
                {bellOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-line bg-white p-2 shadow-lg">
                    <div className="flex items-center justify-between px-2 py-1">
                      <p className="text-sm font-semibold">Notifications</p>
                      <Link to="/admin/notifications" className="text-xs font-semibold text-brand" onClick={() => setBellOpen(false)}>
                        View all
                      </Link>
                    </div>
                    <ul className="max-h-72 overflow-y-auto">
                      {notices.map((n) => (
                        <li key={n.id}>
                          <Link
                            to={n.link || '/admin/notifications'}
                            onClick={() => setBellOpen(false)}
                            className="block rounded-lg px-2 py-2 hover:bg-surface"
                          >
                            <p className={`text-sm ${n.read_at ? 'text-muted' : 'font-semibold text-ink'}`}>{n.title}</p>
                            {n.body && <p className="line-clamp-2 text-xs text-muted">{n.body}</p>}
                          </Link>
                        </li>
                      ))}
                      {!notices.length && <li className="px-2 py-4 text-sm text-muted">No notifications.</li>}
                    </ul>
                  </div>
                )}
              </div>
              <Link to="/" target="_blank" className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
                View site <ExternalLink size={14} />
              </Link>
              <div className="relative hidden sm:block">
                <button
                  type="button"
                  className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-surface"
                  onClick={() => {
                    setMenuOpen((v) => !v);
                    setBellOpen(false);
                  }}
                >
                  {user.name}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-line bg-white p-2 shadow-lg">
                    <p className="truncate px-2 py-1 text-sm font-medium">{user.name}</p>
                    <p className="truncate px-2 pb-2 text-xs text-muted">{user.email}</p>
                    <button
                      type="button"
                      onClick={onLogout}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut size={14} /> Log out
                    </button>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-ink hover:bg-surface sm:hidden"
                aria-label="Log out"
              >
                <LogOut size={14} /> Log out
              </button>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
