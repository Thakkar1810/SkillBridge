import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  MapPin,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { SectorBadgeIcon } from '../components/Visuals';

const FALLBACK_SECTORS = [
  { name: 'Healthcare', tagline: 'Hospitals, Clinics, Wellness' },
  { name: 'Technology', tagline: 'Development, IT Support' },
  { name: 'Education', tagline: 'Tutoring, Training, Prep' },
  { name: 'Home Services', tagline: 'Repairs, Cleaning, Interiors' },
  { name: 'Business & Finance', tagline: 'Consulting, GST, Accounting' },
  { name: 'Design & Creative', tagline: 'Design, Branding, Editing' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [city, setCity] = useState('');
  const [plainNeed, setPlainNeed] = useState('');
  const [translation, setTranslation] = useState(null);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    api('/categories')
      .then((res) => setCategories(Array.isArray(res) ? res : []))
      .catch(() => setCategories(FALLBACK_SECTORS));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCat) params.set('category', selectedCat);
    if (city) params.set('city', city);
    navigate(`/services?${params.toString()}`);
  };

  const runQuickTranslate = async (sample) => {
    const text = sample || plainNeed;
    if (!text.trim()) return;
    setPlainNeed(text);
    setTranslating(true);
    try {
      const res = await api('/need-translator', { method: 'POST', data: { text } });
      setTranslation(res);
    } catch {
      // Ignore network hiccup
    } finally {
      setTranslating(false);
    }
  };

  const sectorTiles = categories.length ? categories : FALLBACK_SECTORS;

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-8 sm:px-6">
      {/* Hero Banner matching SkillBridge Marketplace Landing Page mockup */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] border border-blue-100 bg-gradient-to-br from-white via-[#eef5ff] to-[#dff4ff] px-6 py-10 shadow-xl shadow-blue-900/5 dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60 sm:px-10 sm:py-12"
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.12fr_0.88fr]">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/85 px-3.5 py-1.5 text-xs font-bold text-blue-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300">
              <Sparkles size={14} /> Plain-Language Matching • Transparent Milestones
            </span>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              The right people.
              <br />
              The right services.
              <br />
              <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-teal-400 bg-clip-text text-transparent">
                All connected.
              </span>
            </h1>

            <p className="max-w-xl text-base text-slate-600 dark:text-slate-300">
              Customers, businesses, and verified professionals connect across healthcare, technology, education, home services, creative design, and finance—with zero jargon or guesswork.
            </p>

            {/* Inline Hero Search Pill */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-lg shadow-blue-900/5 dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:rounded-full"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search size={17} className="shrink-0 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What service or expertise do you need?"
                  className="w-full bg-transparent py-2 text-sm outline-none"
                />
              </div>
              <div className="h-6 w-px hidden sm:block bg-slate-200 dark:bg-slate-700" />
              <select
                value={selectedCat}
                onChange={(e) => setSelectedCat(e.target.value)}
                className="rounded-xl bg-transparent px-3 py-2 text-sm font-medium text-slate-700 outline-none dark:text-slate-200"
              >
                <option value="">All Categories</option>
                {sectorTiles.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="h-6 w-px hidden sm:block bg-slate-200 dark:bg-slate-700" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl bg-transparent px-3 py-2 text-sm font-medium text-slate-700 outline-none dark:text-slate-200"
              >
                <option value="">Your Location</option>
                <option value="Ahmedabad">Ahmedabad</option>
                <option value="Vadodara">Vadodara</option>
                <option value="Surat">Surat</option>
                <option value="Anand">Anand</option>
              </select>
              <button type="submit" className="sb-btn-primary shrink-0 text-sm">
                Explore services <ArrowRight size={15} />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <Link to="/post-project" className="sb-btn-outline text-sm">
                <Rocket size={15} className="text-blue-600" /> Post a project →
              </Link>
              <Link to="/login" className="text-sm font-semibold text-blue-700 hover:underline dark:text-sky-400">
                Try 1-Click Role Demo →
              </Link>
            </div>
          </div>

          {/* Interactive SkillBridge 3-Party Bridge Visual */}
          <div className="relative rounded-3xl border border-blue-100 bg-white/80 p-6 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/80">
            {/* Floating Status Callouts matching mockup */}
            <div className="mb-6 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-xs font-extrabold text-blue-700 dark:text-sky-300">92% Match</p>
                <p className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-emerald-600">
                  Best for you <Check size={11} />
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/80 p-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">Quote received</p>
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">₹12,000</p>
              </div>
              <div className="rounded-2xl border border-cyan-100 bg-cyan-50/80 p-2.5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <p className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">Project</p>
                <p className="inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  On track <Check size={11} />
                </p>
              </div>
            </div>

            {/* Glowing Bridge Arc */}
            <div className="relative my-4 flex items-center justify-between px-2 py-8">
              <svg className="pointer-events-none absolute inset-x-6 top-2 h-24 w-[calc(100%-3rem)]" viewBox="0 0 360 90" fill="none">
                <path
                  d="M20 74 Q 180 -10 340 74"
                  stroke="url(#bridgeGrad)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="bridgeGrad" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2563eb" />
                    <stop offset="0.5" stopColor="#06b6d4" />
                    <stop offset="1" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>

              <Link to="/services" className="relative z-10 flex flex-col items-center gap-2 group">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg group-hover:scale-105 transition">
                  <Users size={24} />
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm border border-blue-100 dark:bg-slate-800 dark:border-slate-700">
                  Customer
                </span>
              </Link>

              <Link to="/businesses" className="relative z-10 -mt-10 flex flex-col items-center gap-2 group">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-xl group-hover:scale-105 transition">
                  <Building2 size={28} />
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm border border-blue-100 dark:bg-slate-800 dark:border-slate-700">
                  Business
                </span>
              </Link>

              <Link to="/professionals" className="relative z-10 flex flex-col items-center gap-2 group">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-indigo-500 text-white shadow-lg group-hover:scale-105 transition">
                  <Code2 size={24} />
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm border border-blue-100 dark:bg-slate-800 dark:border-slate-700">
                  Professional
                </span>
              </Link>
            </div>

            <div className="mt-2 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-xs dark:bg-slate-800/80">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Escrow & Double-Booking Shield</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                <ShieldCheck size={15} /> Active
              </span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Stats Strip */}
      <section className="sb-card mx-auto grid max-w-5xl grid-cols-2 gap-6 px-6 py-5 sm:grid-cols-4">
        {[
          { icon: Users, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60', stat: '50K+', label: 'Community Vision Users' },
          { icon: Building2, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60', stat: '11 Sectors', label: 'Verified Service Verticals' },
          { icon: Briefcase, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60', stat: '100% Atomic', label: 'Double-Booking Lock' },
          { icon: Star, color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/60', stat: '4.8 / 5', label: 'Verified Rating Standard' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3.5">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.color}`}>
              <item.icon size={20} />
            </div>
            <div>
              <p className="text-xl font-extrabold">{item.stat}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Sector Showcase: One bridge. Every kind of service. */}
      <section className="space-y-6 text-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">
            One bridge. <span className="text-blue-600">Every kind of service.</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Discover verified experts across everyday life and technical projects—tailored booking forms for every sector.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {sectorTiles.slice(0, 6).map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/services?category=${encodeURIComponent(cat.name)}`)}
              className="sb-card group flex items-center justify-between gap-3 p-4 text-left transition hover:-translate-y-1 hover:border-blue-300 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SectorBadgeIcon category={cat.name} size={20} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{cat.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {cat.tagline || (cat.subcategories || []).slice(0, 2).join(', ')}
                  </p>
                </div>
              </div>
              <ArrowRight size={15} className="shrink-0 text-slate-400 group-hover:text-blue-600 transition" />
            </button>
          ))}
        </div>

        <div>
          <Link to="/services" className="text-sm font-bold text-blue-600 hover:underline">
            Explore all {sectorTiles.length} sectors →
          </Link>
        </div>
      </section>

      {/* Unique Feature Spotlight: Interactive Plain-Language Need Translator */}
      <section className="sb-card overflow-hidden border-blue-200 bg-gradient-to-r from-blue-50/90 via-white to-cyan-50/90 p-6 sm:p-8 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
              <Sparkles size={13} /> Non-IT Friendly Innovation
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              Not sure about technical words? Describe it in everyday language.
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Try SkillBridge’s <strong>Plain-Language Need Translator</strong>: type what you need like you’re talking to a friend, and get instant skill tags, fair budget ranges, and a milestone safety plan.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                'I want customers to order cakes from my bakery online',
                'My living room AC is leaking water',
                'Need GST return filing for my store',
              ].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => runQuickTranslate(ex)}
                  className="rounded-full border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 cursor-pointer"
                >
                  “{ex}”
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-md dark:border-slate-700 dark:bg-slate-900 space-y-4">
            <div className="flex gap-2">
              <input
                value={plainNeed}
                onChange={(e) => setPlainNeed(e.target.value)}
                placeholder="Type what you want done in simple words…"
                className="sb-input text-sm"
              />
              <button
                type="button"
                onClick={() => runQuickTranslate()}
                disabled={translating}
                className="sb-btn-primary shrink-0 text-sm px-5"
              >
                {translating ? 'Working…' : 'Translate'}
              </button>
            </div>

            {translation ? (
              <div className="space-y-3 rounded-xl bg-blue-50/70 p-4 text-sm dark:bg-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-blue-700 dark:text-sky-300">Sector: {translation.category}</span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                    {formatINR(translation.estimate?.min)} – {formatINR(translation.estimate?.max)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{translation.plainExplanation}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(translation.skills || []).map((sk) => (
                    <span key={sk} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 shadow-xs dark:bg-slate-900 dark:text-slate-200">
                      {sk}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => navigate(`/post-project?need=${encodeURIComponent(plainNeed)}`)}
                  className="sb-btn-primary w-full text-xs py-2"
                >
                  Auto-Fill & Post This Project →
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-blue-200 p-4 text-center text-xs text-slate-500 dark:border-slate-700">
                Click any example chip or type your own need above to see instant plain-language translation!
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How SkillBridge Works + 3 Gradient Feature Cards matching mockup */}
      <section className="space-y-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold">How SkillBridge works?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Get started in just three simple, transparent steps.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { step: 1, icon: Search, title: 'Search & Discover', desc: 'Find the right service or verified professional' },
              { step: 2, icon: Scale, title: 'Compare & Connect', desc: 'Compare quotes and negotiate fairly' },
              { step: 3, icon: CheckCircle2, title: 'Get It Done', desc: 'Track milestones & release escrow safely' },
            ].map((s) => (
              <div key={s.step} className="flex items-center gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {s.step}
                </div>
                <div>
                  <p className="text-sm font-bold">{s.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
              <Target size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Smart Matching</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Explainable 5-factor BridgeMatch™ scores show exactly why a professional fits your budget, skills, and schedule.
            </p>
            <Link to="/professionals" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-blue-600 hover:underline dark:text-sky-400">
              Browse professionals <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-3xl border border-cyan-100 bg-gradient-to-br from-cyan-50 via-white to-teal-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-cyan-950/60">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-md">
              <Scale size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Fair Price Negotiation</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Discuss and finalize clear prices with transparent counter-offer history and policy-protected cancellations.
            </p>
            <Link to="/post-project" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal-600 hover:underline dark:text-teal-400">
              Estimate your project <ArrowRight size={14} />
            </Link>
          </div>

          <div className="rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-purple-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/60">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-md">
              <Trophy size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Project Milestones</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Track progress step-by-step and release escrow funds only when you approve each deliverable.
            </p>
            <Link to="/how-it-works" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-violet-600 hover:underline dark:text-violet-400">
              See how milestones work <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
