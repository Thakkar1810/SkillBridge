import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  AlertCircle,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarCheck,
  FileCheck2,
  FolderKanban,
  Heart,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { api, getToken, useAuth } from '../lib/api';
import { BrandLogo, ThemeToggle, UserAvatar } from './Visuals';
import { LiveChatWidget } from './LiveChatWidget';

const PUBLIC_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Explore Services' },
  { to: '/professionals', label: 'Find Professionals' },
  { to: '/businesses', label: 'Find Businesses' },
  { to: '/post-project', label: 'Post a Project' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) return;
    api('/notifications')
      .then((res) => setUnread(res.unreadCount || 0))
      .catch(() => {});
  }, [user, location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-blue-100/80 sb-glass dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <BrandLogo variant="nav" />
          </Link>

          <nav className="hidden xl:flex items-center gap-0.5">
            {PUBLIC_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-blue-50 hover:text-blue-700 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            {user ? (
              <>
                <Link
                  to="/app/notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-700 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Bell size={17} />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                      {unread}
                    </span>
                  )}
                </Link>
                <Link
                  to="/app"
                  className="hidden sm:inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-blue-200 bg-white py-1 pl-1.5 pr-3 text-xs font-bold text-slate-800 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <UserAvatar name={user.name} size="xs" verified={user.verified} />
                  <span className="max-w-[90px] truncate">{user.name.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:text-rose-600 dark:border-slate-700 cursor-pointer"
                >
                  <LogOut size={15} />
                </button>
              </>
            ) : (
              <Link to="/login" className="sb-btn-primary whitespace-nowrap text-xs py-2 px-4">
                Sign In
              </Link>
            )}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="xl:hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700 cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="xl:hidden border-t border-blue-100 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-2 gap-2">
              {PUBLIC_LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2 text-sm font-semibold ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              {user && (
                <Link to="/app" className="col-span-2 rounded-xl bg-blue-50 px-3 py-2 text-center text-sm font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
                  Go to Dashboard →
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-blue-100 bg-white/90 py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
          <div className="space-y-3">
            <BrandLogo variant="full" className="h-11 w-auto object-contain" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Connecting customers, trusted businesses, and verified professionals with plain-language intake, fair negotiation, and milestone escrow protection.
            </p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/services" className="hover:text-blue-600">Explore Services</Link></li>
              <li><Link to="/professionals" className="hover:text-blue-600">Find Professionals</Link></li>
              <li><Link to="/businesses" className="hover:text-blue-600">Find Businesses</Link></li>
              <li><Link to="/post-project" className="hover:text-blue-600">Post a Project</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Platform Trust</h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/how-it-works" className="hover:text-blue-600">How BridgeMatch™ Works</Link></li>
              <li><Link to="/about" className="hover:text-blue-600">About & Architecture</Link></li>
              <li><Link to="/contact" className="hover:text-blue-600">Contact Support</Link></li>
            </ul>
          </div>
          <div className="rounded-2xl bg-blue-50/70 p-4 dark:bg-slate-900">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-sky-400">
              <ShieldCheck size={14} /> Built for Clarity & Safety
            </p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Atomic double-booking prevention, policy-governed cancellations, and simulated escrow references (`SIM-...` / `REF-...`). Healthcare listings are strictly for appointment discovery.
            </p>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-slate-100 px-4 pt-5 text-center text-xs text-slate-500 dark:border-slate-800 sm:px-6">
          © {new Date().getFullYear()} SkillBridge — Where skills meet opportunities.
        </div>
      </footer>

      <LiveChatWidget />
    </div>
  );
}

export function AppLayout() {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [unreadChats, setUnreadChats] = useState(0);
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) return;
    const loadCounts = () => {
      api('/notifications')
        .then((res) => setUnreadNotifs(res.unreadCount || 0))
        .catch(() => {});
      api('/chats')
        .then((threads) => setUnreadChats(threads.reduce((s, t) => s + (t.unreadCount || 0), 0)))
        .catch(() => {});
    };
    loadCounts();
    const timer = setInterval(loadCounts, 12000);

    // Optional Socket.IO listener when running on stateful server
    let socket = null;
    try {
      if (window.location.hostname === 'localhost') {
        socket = io({ auth: { token: getToken() }, transports: ['websocket'] });
        socket.on('notification', (n) => {
          setToast(n.text);
          setUnreadNotifs((c) => c + 1);
          setTimeout(() => setToast(''), 5000);
        });
      }
    } catch {
      // Serverless Vercel uses polling cleanly
    }

    return () => {
      clearInterval(timer);
      if (socket) socket.disconnect();
    };
  }, [user, location.pathname]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="sb-card px-6 py-4 text-sm font-semibold text-blue-600">Loading SkillBridge workspace…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="sb-card max-w-md p-8 text-center space-y-4">
          <BrandLogo variant="full" className="mx-auto h-12 w-auto" />
          <h2 className="text-xl font-bold">Sign in to open your workspace</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Access your bookings, milestone contracts, chat inbox, and Trust Passport.
          </p>
          <Link to="/login" className="sb-btn-primary w-full">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const isProvider = ['business', 'professional'].includes(user.role);
  const isAdmin = user.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/app', label: 'Dashboard', Icon: LayoutDashboard, end: true },
        { to: '/app/users', label: 'Users & Verification', Icon: Users },
        { to: '/app/categories', label: 'Categories', Icon: Tag },
        { to: '/app/admin-bookings', label: 'All Bookings', Icon: CalendarCheck },
        { to: '/app/projects', label: 'Projects', Icon: FolderKanban },
        { to: '/app/payments', label: 'Transactions & Refunds', Icon: Wallet },
        { to: '/app/complaints', label: 'Support Tickets', Icon: AlertCircle },
        { to: '/app/messages', label: 'Contact Messages', Icon: MessageSquare },
        { to: '/app/notifications', label: 'Notifications', Icon: Bell, badge: unreadNotifs },
        { to: '/app/profile', label: 'Settings', Icon: Settings },
      ]
    : [
        { to: '/app', label: 'Dashboard', Icon: LayoutDashboard, end: true },
        ...(isProvider
          ? [
              { to: '/app/services', label: 'My Services', Icon: Briefcase },
              { to: '/app/availability', label: 'Availability', Icon: CalendarClock },
            ]
          : []),
        { to: '/app/bookings', label: 'My Bookings', Icon: CalendarCheck },
        { to: '/app/projects', label: isProvider ? 'Projects & Quotes' : 'My Projects', Icon: FolderKanban },
        ...(!isProvider ? [{ to: '/app/new-project', label: 'Post a Project', Icon: PlusCircle }] : []),
        { to: '/app/contracts', label: 'Contracts & Milestones', Icon: FileCheck2 },
        { to: '/app/favorites', label: 'Favorites', Icon: Heart },
        { to: '/app/chat', label: 'Chat', Icon: MessageSquare, badge: unreadChats },
        { to: '/app/notifications', label: 'Notifications', Icon: Bell, badge: unreadNotifs },
        { to: '/app/cancellations', label: 'Cancellations', Icon: RotateCcw },
        { to: '/app/complaints', label: 'Complaints', Icon: AlertCircle },
        { to: '/app/payments', label: 'Wallet & Payments', Icon: Wallet },
        { to: '/app/profile', label: 'Profile & Trust', Icon: UserCheck },
        { to: '/app/support', label: 'Help & Support', Icon: HelpCircle },
      ];

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/services?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <div className="flex min-h-screen bg-[#f4f8ff] dark:bg-[#070d1b]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden" />
      )}

      {/* Deep Navy Left Sidebar matching mockups */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#0c1836] text-slate-200 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 pt-5 pb-4">
          <Link to="/">
            <BrandLogo variant="nav" forceDark />
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white cursor-pointer">
            <X size={18} />
          </button>
        </div>

        {/* User Profile Strip */}
        <div className="mx-4 mb-4 flex flex-col items-center rounded-2xl bg-white/5 p-3.5 text-center border border-white/10">
          <UserAvatar name={user.businessName || user.name} size="md" online verified={user.verified} />
          <p className="mt-2 truncate w-full text-sm font-bold text-white">{user.businessName || user.name}</p>
          <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-sky-300">
            {isAdmin ? 'Super Admin' : user.role}
          </span>
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {navItems.map(({ to, label, Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-900/40'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon size={17} />
                <span className="truncate">{label}</span>
              </span>
              {badge > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Need Help + Logout */}
        <div className="space-y-3 p-4 border-t border-white/10">
          <div className="rounded-2xl bg-white/5 p-3.5 border border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Sparkles size={14} className="text-cyan-400" />
              Need Help?
            </div>
            <p className="mt-1 text-[11px] text-slate-400">Our support team is here for you!</p>
            <Link
              to="/app/support"
              className="mt-2.5 flex w-full items-center justify-center gap-1 rounded-xl bg-blue-600 py-2 text-xs font-bold text-white hover:bg-blue-500"
            >
              Contact Support →
            </Link>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-rose-300 cursor-pointer"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-blue-100/80 sb-glass px-4 py-3 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700 cursor-pointer"
            >
              <Menu size={18} />
            </button>
            <div className="hidden md:flex items-center gap-1 text-sm font-medium text-slate-600 dark:text-slate-300">
              <Link to="/" className="whitespace-nowrap rounded-lg px-2.5 py-1 hover:bg-blue-50 dark:hover:bg-slate-800">Home</Link>
              <Link to="/services" className="whitespace-nowrap rounded-lg px-2.5 py-1 hover:bg-blue-50 dark:hover:bg-slate-800">Explore Services</Link>
              <Link to="/professionals" className="whitespace-nowrap rounded-lg px-2.5 py-1 hover:bg-blue-50 dark:hover:bg-slate-800">Find Professionals</Link>
              <Link to="/businesses" className="whitespace-nowrap rounded-lg px-2.5 py-1 hover:bg-blue-50 dark:hover:bg-slate-800">Find Businesses</Link>
              <Link to="/post-project" className="whitespace-nowrap rounded-lg px-2.5 py-1 hover:bg-blue-50 dark:hover:bg-slate-800">Post a Project</Link>
            </div>
            <form onSubmit={handleQuickSearch} className="relative hidden sm:block lg:hidden xl:block w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search anything…"
                className="w-full rounded-full border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/app/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <Bell size={17} />
              {unreadNotifs > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifs}
                </span>
              )}
            </Link>
            <Link to="/app/profile" className="flex items-center gap-2 rounded-full border border-blue-100 bg-white py-1 pl-1.5 pr-3 dark:border-slate-700 dark:bg-slate-800">
              <UserAvatar name={user.name} size="xs" verified={user.verified} />
              <span className="hidden sm:inline text-xs font-bold">{user.name.split(' ')[0]}</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-24 right-5 z-50 max-w-xs sb-card p-3.5 text-xs font-semibold border-l-4 border-l-blue-600">
          {toast}
        </div>
      )}

      <LiveChatWidget />
    </div>
  );
}
