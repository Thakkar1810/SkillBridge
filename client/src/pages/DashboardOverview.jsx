import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  CalendarCheck,
  FolderKanban,
  Info,
  Rocket,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { api, formatDate, formatINR, formatTimeAgo, useAuth } from '../lib/api';
import { BridgeMatchModal, SectorBadgeIcon, StarRating, StatusPill, UserAvatar } from '../components/Visuals';

export function DashboardOverview() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminOverview />;
  return <MemberOverview />;
}

function MemberOverview() {
  const { user } = useAuth();
  const isProvider = ['business', 'professional'].includes(user?.role);

  const [bookings, setBookings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [pros, setPros] = useState([]);
  const [categories, setCategories] = useState([]);
  const [matchModal, setMatchModal] = useState(null);

  useEffect(() => {
    api('/bookings').then(setBookings).catch(() => {});
    api('/projects').then(setProjects).catch(() => {});
    api('/contracts').then(setContracts).catch(() => {});
    api('/professionals').then((r) => setPros((r.items || []).slice(0, 3))).catch(() => {});
    api('/categories').then((r) => setCategories(Array.isArray(r) ? r : [])).catch(() => {});
  }, []);

  const activeContracts = contracts.filter((c) => c.status === 'active');
  const activeContract = activeContracts[0];
  const approvedMilestones = activeContract
    ? activeContract.milestones.filter((m) => m.status === 'approved').length
    : 0;
  const totalMilestones = activeContract?.milestones?.length || 1;
  const progressPct = activeContract ? Math.max(20, Math.round((approvedMilestones / totalMilestones) * 100)) : 60;

  return (
    <div className="space-y-6">
      {/* Welcome Banner matching SkillBridge Customer Dashboard Overview.png */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#d9f0ff] px-6 py-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Welcome back, <span className="text-blue-600">{(user.businessName || user.name).split(' ')[0]}</span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {isProvider
                ? 'Manage incoming client bookings, submit project quotes, and deliver milestones cleanly.'
                : 'Let’s find the perfect service or verified professional for your next project.'}
            </p>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-lg font-extrabold italic text-blue-700 dark:text-sky-300">Dream it. Get it done!</p>
            <p className="text-xs text-slate-500">Trust Passport Score: {user.trustScore || 85}/100</p>
          </div>
        </div>
      </div>

      {/* 4 Wave KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sb-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-sky-300">
              <CalendarCheck size={22} />
            </div>
            <div>
              <p className="text-2xl font-extrabold">{bookings.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Bookings</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Active
          </span>
        </div>

        <div className="sb-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-300">
              <Briefcase size={22} />
            </div>
            <div>
              <p className="text-2xl font-extrabold">{projects.length}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{isProvider ? 'Open & Quoted' : 'Active Projects'}</p>
            </div>
          </div>
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950 dark:text-sky-300">
            {activeContracts.length} Contracts
          </span>
        </div>

        <div className="sb-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-300">
              <Star size={22} />
            </div>
            <div>
              <p className="text-2xl font-extrabold">{Number(user.ratingAvg || 4.8).toFixed(1)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Your Rating</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950 dark:text-amber-300">
            <Star size={11} className="fill-amber-400 text-amber-400" /> Verified
          </span>
        </div>

        <div className="sb-card p-5 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 dark:bg-cyan-950/70 dark:text-cyan-300">
              <Wallet size={22} />
            </div>
            <div>
              <p className="text-2xl font-extrabold">{formatINR(user.walletBalance)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Wallet Balance</p>
            </div>
          </div>
          <Link to="/app/payments" className="text-xs font-bold text-blue-600 hover:underline dark:text-sky-400">
            View Wallet →
          </Link>
        </div>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Upcoming Bookings + Service Categories */}
        <div className="space-y-6">
          <div className="sb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <CalendarCheck size={17} className="text-blue-600" /> Upcoming Bookings
              </h2>
              <Link to="/app/bookings" className="text-xs font-bold text-blue-600 hover:underline">
                View All →
              </Link>
            </div>

            {bookings.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 p-6 text-center text-xs text-slate-500 dark:bg-slate-800/50">
                No bookings yet. <Link to="/services" className="font-bold text-blue-600 hover:underline">Explore Services →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 3).map((b) => (
                  <div
                    key={b._id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-100 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <SectorBadgeIcon category={b.service?.category} size={20} className="p-3 rounded-xl shrink-0" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold">{b.service?.title || 'Service Booking'}</p>
                        <p className="truncate text-xs text-slate-500">
                          {isProvider ? b.customer?.name : b.provider?.businessName || b.provider?.name}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatDate(b.date)} • {b.timeSlot}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 sm:justify-end">
                      <StatusPill status={b.status} />
                      <Link to={`/app/bookings/${b._id}`} className="sb-btn-outline py-1.5 px-3 text-xs">
                        View Details →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Service Categories Quick Tiles */}
          <div className="sb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Service Categories</h2>
              <Link to="/services" className="text-xs font-bold text-blue-600 hover:underline">Explore All →</Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat.name}
                  to={`/services?category=${encodeURIComponent(cat.name)}`}
                  className="flex items-center gap-2.5 rounded-2xl border border-slate-100 p-3 hover:border-blue-300 hover:bg-blue-50/40 transition dark:border-slate-800 dark:hover:bg-slate-800"
                >
                  <SectorBadgeIcon category={cat.name} size={16} className="p-2 rounded-xl" />
                  <span className="truncate text-xs font-bold">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Active Projects + Recommended Professionals + Dark Promo CTA */}
        <div className="space-y-6">
          <div className="sb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <FolderKanban size={17} className="text-blue-600" /> Active Projects & Milestones
              </h2>
              <Link to="/app/contracts" className="text-xs font-bold text-blue-600 hover:underline">View All →</Link>
            </div>

            {activeContract ? (
              <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/60">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold">{activeContract.project?.title || 'Active Milestone Contract'}</p>
                    <p className="text-xs text-slate-500">Agreed Escrow: {formatINR(activeContract.agreedPrice)}</p>
                  </div>
                  <span className="text-xs font-extrabold text-blue-600">{progressPct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-slate-700">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-500" style={{ width: `${progressPct}%` }} />
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">
                    Milestone: <strong>{activeContract.milestones.find((m) => m.status !== 'approved')?.title || 'Completed'}</strong>
                  </span>
                  <Link to={`/app/contracts/${activeContract._id}`} className="sb-btn-outline py-1 px-3 text-xs">
                    Track Progress →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-slate-50 p-5 text-center text-xs text-slate-500 dark:bg-slate-800/50">
                No active milestone contract yet. <Link to="/app/projects" className="font-bold text-blue-600 hover:underline">Open Projects →</Link>
              </div>
            )}
          </div>

          {/* Recommended Professionals with Match Badges */}
          <div className="sb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <Star size={17} className="text-amber-500" /> Recommended Professionals
              </h2>
              <Link to="/professionals" className="text-xs font-bold text-blue-600 hover:underline">View All →</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {pros.map((pro, idx) => {
                const matchScore = 95 - idx * 3;
                const mockMatch = {
                  provider: pro,
                  score: matchScore,
                  breakdown: { skills: 38 - idx * 2, experience: 23, rating: 15, budget: 14, availability: 5 },
                  reasons: [
                    `Strong expertise in ${(pro.skills || []).slice(0, 3).join(', ')}`,
                    `${pro.experienceYears}+ years verified experience in ${pro.city}`,
                    `${pro.ratingAvg}/5 verified rating (${pro.reviewCount} reviews)`,
                  ],
                };
                return (
                  <div key={pro._id} className="rounded-2xl border border-slate-100 p-3 text-center space-y-2 dark:border-slate-800">
                    <div className="flex justify-center">
                      <UserAvatar name={pro.name} size="md" verified={pro.verified} />
                    </div>
                    <div>
                      <p className="truncate text-xs font-extrabold">{pro.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{pro.headline}</p>
                      <p className="mt-1 flex justify-center text-[11px]">
                        <StarRating rating={pro.ratingAvg} count={pro.reviewCount} />
                      </p>
                    </div>
                    <Link to={`/professionals/${pro._id}`} className="block rounded-xl border border-blue-200 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-50 dark:border-slate-700 dark:text-sky-300">
                      View Profile →
                    </Link>
                    <button
                      onClick={() => setMatchModal(mockMatch)}
                      className="flex w-full items-center justify-center gap-1 rounded-full bg-emerald-50 py-1 text-[11px] font-extrabold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-pointer"
                    >
                      {matchScore}% Match <Info size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dark Navy CTA Card matching Customer Dashboard mockup */}
          <div className="rounded-3xl bg-gradient-to-r from-[#0c1836] via-[#132959] to-[#1d4ed8] p-6 text-white shadow-lg flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-extrabold">Post a Project & Get Matched with Best Professionals!</h3>
              <p className="text-xs text-blue-100">Smart matching • Transparent pricing • Trusted milestone escrow</p>
              <Link to={isProvider ? '/app/projects' : '/app/new-project'} className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-blue-700 hover:bg-blue-50">
                {isProvider ? 'Browse Open Projects' : 'Post a Project'} <ArrowRight size={13} />
              </Link>
            </div>
            <div className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Target size={32} className="text-cyan-300" />
            </div>
          </div>
        </div>
      </div>

      <BridgeMatchModal open={Boolean(matchModal)} onClose={() => setMatchModal(null)} match={matchModal} />
    </div>
  );
}

function AdminOverview() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/admin/stats').then(setStats).catch(() => {});
  }, []);

  if (!stats) {
    return <div className="p-6 text-sm text-slate-500">Loading Admin Analytics Command Center…</div>;
  }

  const pieData = [
    { name: 'Customers', value: stats.customers || 1, color: '#2563eb' },
    { name: 'Professionals', value: stats.professionals || 1, color: '#8b5cf6' },
    { name: 'Businesses', value: stats.businesses || 1, color: '#10b981' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Back Admin Banner */}
      <div className="rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#dff3ff] px-6 py-6 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Welcome Back, Admin</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Here’s what’s happening across your SkillBridge platform today.
        </p>
      </div>

      {/* 5 KPI Cards matching Admin Dashboard Overview mockup */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: 'Total Users', val: stats.users, Icon: Users, cls: 'bg-blue-50 text-blue-600', note: `${stats.pendingVerifications} verify` },
          { label: 'Professionals', val: stats.professionals, Icon: Briefcase, cls: 'bg-indigo-50 text-indigo-600', note: 'Verified' },
          { label: 'Businesses', val: stats.businesses, Icon: Building2, cls: 'bg-emerald-50 text-emerald-600', note: 'Agencies' },
          { label: 'Projects', val: stats.projects, Icon: FolderKanban, cls: 'bg-amber-50 text-amber-600', note: `${stats.services} Services` },
          { label: 'Bookings', val: stats.bookings, Icon: CalendarCheck, cls: 'bg-violet-50 text-violet-600', note: `${stats.openComplaints} Tickets` },
        ].map((k) => (
          <div key={k.label} className="sb-card p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${k.cls} dark:bg-slate-800`}>
                <k.Icon size={20} />
              </div>
              <div>
                <p className="text-xl font-extrabold">{k.val}</p>
                <p className="text-xs text-slate-500">{k.label}</p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {k.note}
            </span>
          </div>
        ))}
      </div>

      {/* Charts + Recent Activities Row */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.85fr_0.9fr]">
        <div className="sb-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <TrendingUp size={16} className="text-blue-600" /> Platform Overview
            </h2>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
              Live Growth
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.series}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="users" stroke="#2563eb" fill="#93c5fd" fillOpacity={0.3} strokeWidth={2.5} />
                <Area type="monotone" dataKey="projects" stroke="#8b5cf6" fill="#c4b5fd" fillOpacity={0.25} strokeWidth={2.5} />
                <Area type="monotone" dataKey="bookings" stroke="#10b981" fill="#6ee7b7" fillOpacity={0.25} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sb-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold">User Distribution</h2>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={44} outerRadius={68} paddingAngle={4}>
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 text-xs">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} /> {d.name}
                </span>
                <strong>{d.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="sb-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Recent Activities</h2>
            <Link to="/app/admin-bookings" className="text-xs font-bold text-blue-600 hover:underline">View All →</Link>
          </div>
          <div className="space-y-2.5">
            {(stats.activities || []).map((a) => (
              <div key={a.id} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/60">
                <Sparkles size={14} className="mt-0.5 shrink-0 text-blue-600" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{a.text}</p>
                  <p className="text-[10px] text-slate-400">{formatTimeAgo(a.at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Categories, Top Professionals, Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="sb-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Top Categories</h2>
            <Link to="/app/categories" className="text-xs font-bold text-blue-600 hover:underline">Manage →</Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {(stats.topCategories || []).slice(0, 6).map((c) => (
              <div key={c.name} className="rounded-2xl border border-slate-100 p-3 text-center dark:border-slate-800">
                <SectorBadgeIcon category={c.name} size={18} className="mx-auto p-2 rounded-xl" />
                <p className="mt-1.5 truncate text-xs font-bold">{c.name}</p>
                <p className="text-[11px] font-semibold text-blue-600">{c.percent}% ({c.count})</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sb-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">Top Professionals</h2>
            <Link to="/app/users" className="text-xs font-bold text-blue-600 hover:underline">All Users →</Link>
          </div>
          <div className="space-y-2.5">
            {(stats.topProfessionals || []).slice(0, 4).map((p) => (
              <div key={p._id} className="flex items-center justify-between rounded-2xl border border-slate-100 p-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar name={p.name} size="sm" verified={p.verified} />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold">{p.name}</p>
                    <p className="truncate text-[11px] text-slate-500">
                      <StarRating rating={p.ratingAvg} count={`${p.reviewCount} reviews`} />
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-blue-600">{formatINR(p.hourlyRateMin)}/hr</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sb-card p-5 space-y-3">
          <h2 className="text-sm font-extrabold">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Verify Users', to: '/app/users', Icon: BadgeCheck, cls: 'bg-blue-50 text-blue-700' },
              { label: 'Process Refunds', to: '/app/payments', Icon: Wallet, cls: 'bg-emerald-50 text-emerald-700' },
              { label: 'Support Tickets', to: '/app/complaints', Icon: Rocket, cls: 'bg-violet-50 text-violet-700' },
              { label: 'Edit Categories', to: '/app/categories', Icon: Briefcase, cls: 'bg-amber-50 text-amber-700' },
            ].map((q) => (
              <Link
                key={q.label}
                to={q.to}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl p-4 text-center text-xs font-extrabold transition hover:scale-[1.02] ${q.cls} dark:bg-slate-800 dark:text-slate-100`}
              >
                <q.Icon size={20} />
                {q.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
