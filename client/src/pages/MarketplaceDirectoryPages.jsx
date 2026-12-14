import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Heart,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Users,
} from 'lucide-react';
import { api, formatDate, formatINR, useAuth } from '../lib/api';
import { ServiceCover, TierBadge, UserAvatar } from '../components/Visuals';

const POPULAR_SKILLS = ['React.js', 'Node.js', 'Python', 'Figma', 'UI/UX Design', 'Digital Marketing', 'GST & Tax'];

export function ProfessionalsPage() {
  const { user, refreshMe } = useAuth();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [skill, setSkill] = useState('');
  const [minExp, setMinExp] = useState('');
  const [maxRate, setMaxRate] = useState('');
  const [minRating, setMinRating] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('relevant');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (q.trim()) p.set('q', q.trim());
      if (city) p.set('city', city);
      if (skill) p.set('skill', skill);
      if (minExp) p.set('minExp', minExp);
      if (maxRate) p.set('maxRate', maxRate);
      if (minRating) p.set('minRating', minRating);
      if (verifiedOnly) p.set('verifiedOnly', 'true');
      if (sort) p.set('sort', sort);
      const res = await api(`/professionals?${p.toString()}`);
      setItems(res.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [city, skill, minExp, maxRate, minRating, verifiedOnly, sort]);

  const savedPros = new Set((user?.favorites?.providers || []).map(String));

  const toggleFav = async (id) => {
    if (!user) return;
    await api('/favorites/toggle', { method: 'POST', data: { type: 'provider', targetId: id } });
    refreshMe();
  };

  const clearAll = () => {
    setQ('');
    setCity('');
    setSkill('');
    setMinExp('');
    setMaxRate('');
    setMinRating('');
    setVerifiedOnly(false);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Banner matching SkillBridge Professional Marketplace.png */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#dff3ff] px-6 py-8 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60 sm:px-10">
        <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300">
              ★ Trusted Professionals
            </span>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              Find the Right <span className="text-blue-600">Professionals</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Discover skilled professionals, compare verified Trust Passports, and connect directly for services or projects.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                load();
              }}
              className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:rounded-full"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search size={16} className="text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search for skills (e.g. React Developer, Graphic Designer…)"
                  className="w-full bg-transparent py-1.5 text-sm outline-none"
                />
              </div>
              <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-xl bg-transparent px-3 py-1.5 text-sm font-medium outline-none">
                <option value="">All Locations</option>
                <option value="Ahmedabad">Ahmedabad</option>
                <option value="Vadodara">Vadodara</option>
                <option value="Surat">Surat</option>
                <option value="Anand">Anand</option>
              </select>
              <button type="submit" className="sb-btn-primary text-sm py-2 px-5">
                Search →
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {POPULAR_SKILLS.map((sk) => (
                <button
                  key={sk}
                  onClick={() => setSkill((prev) => (prev === sk ? '' : sk))}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                    skill === sk
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-blue-100 bg-white text-slate-700 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {sk}
                </button>
              ))}
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-3">
            <div className="sb-card p-4 text-center">
              <Users size={22} className="mx-auto text-blue-600" />
              <p className="mt-2 text-lg font-extrabold">{items.length}+ Active</p>
              <p className="text-xs text-slate-500">Verified Experts</p>
            </div>
            <div className="sb-card p-4 text-center">
              <Star size={22} className="mx-auto text-amber-500" />
              <p className="mt-2 text-lg font-extrabold">4.8 / 5</p>
              <p className="text-xs text-slate-500">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="sb-card h-fit space-y-5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <SlidersHorizontal size={15} className="text-blue-600" /> Filters
            </h2>
            <button onClick={clearAll} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
              Clear All
            </button>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Location</label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="sb-input text-xs">
              <option value="">All Locations</option>
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Vadodara">Vadodara</option>
              <option value="Surat">Surat</option>
              <option value="Anand">Anand</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Skills</label>
            <div className="space-y-1.5 text-xs">
              {['React.js', 'Node.js', 'Python', 'Figma', 'UI/UX Design', 'SEO'].map((sk) => (
                <label key={sk} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={skill === sk}
                    onChange={() => setSkill((prev) => (prev === sk ? '' : sk))}
                    className="accent-blue-600"
                  />
                  <span>{sk}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Experience</label>
            <select value={minExp} onChange={(e) => setMinExp(e.target.value)} className="sb-input text-xs">
              <option value="">Any Experience</option>
              <option value="2">2+ Years</option>
              <option value="4">4+ Years</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold">Max Hourly Rate</label>
            <select value={maxRate} onChange={(e) => setMaxRate(e.target.value)} className="sb-input text-xs">
              <option value="">Any Rate</option>
              <option value="700">Up to ₹700/hr</option>
              <option value="1000">Up to ₹1,000/hr</option>
              <option value="1500">Up to ₹1,500/hr</option>
            </select>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs font-bold dark:border-slate-800 dark:bg-slate-800 cursor-pointer">
            <span>Verified Only</span>
            <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="accent-blue-600" />
          </label>

          <button onClick={clearAll} className="sb-btn-outline w-full text-xs py-2">
            <RotateCcw size={13} /> Reset
          </button>
        </aside>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Showing <strong>{items.length}</strong> Professionals
            </p>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="sb-input w-auto text-xs py-2">
              <option value="relevant">Sort: Most Relevant</option>
              <option value="rating">Top Rated</option>
              <option value="rate_asc">Lowest Hourly Rate</option>
              <option value="exp_desc">Most Experienced</option>
            </select>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3].map((i) => <div key={i} className="sb-card h-64 animate-pulse" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="sb-card p-8 text-center space-y-3">
              <p className="font-bold">No professionals matched that exact filter.</p>
              <button onClick={clearAll} className="sb-btn-outline text-xs">Clear Filters</button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((pro) => {
                const fav = savedPros.has(String(pro._id));
                return (
                  <div key={pro._id} className="sb-card flex flex-col justify-between p-5 space-y-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <TierBadge tier={pro.tier} />
                        {user && (
                          <button onClick={() => toggleFav(pro._id)} className="text-slate-400 hover:text-rose-500 cursor-pointer">
                            <Heart size={16} className={fav ? 'fill-rose-500 text-rose-500' : ''} />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3.5">
                        <UserAvatar name={pro.name} size="md" verified={pro.verified} />
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-extrabold">{pro.name}</h3>
                          <p className="truncate text-xs text-slate-500">{pro.headline}</p>
                          <p className="mt-1 text-xs font-bold text-amber-600">
                            ★ {Number(pro.ratingAvg || 4.8).toFixed(1)}{' '}
                            <span className="font-normal text-slate-400">({pro.reviewCount || 0} reviews)</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><MapPin size={12} className="text-blue-600" /> {pro.city}</span>
                        <span className="flex items-center gap-1"><Briefcase size={12} className="text-blue-600" /> {pro.experienceYears} Yrs Exp</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(pro.skills || []).slice(0, 4).map((sk) => (
                          <span key={sk} className="rounded-lg bg-blue-50/80 px-2.5 py-1 text-[11px] font-semibold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="text-sm font-extrabold text-blue-700 dark:text-sky-300">
                        {formatINR(pro.hourlyRateMin)} – {formatINR(pro.hourlyRateMax)} <span className="text-xs font-normal text-slate-500">/ hr</span>
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <Link to={`/professionals/${pro._id}`} className="sb-btn-outline py-2 px-2 text-xs">
                          View Profile →
                        </Link>
                        <Link to={user ? `/app/chat?peer=${pro._id}` : '/login'} className="sb-btn-primary py-2 px-2 text-xs">
                          <MessageCircle size={13} /> Chat Now
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function BusinessesPage() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const p = new URLSearchParams();
    if (q.trim()) p.set('q', q.trim());
    if (city) p.set('city', city);
    api(`/businesses?${p.toString()}`)
      .then((res) => setItems(res.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [city]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#dff3ff] px-6 py-8 dark:border-slate-800 dark:from-slate-900 dark:to-blue-950/60 sm:px-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200 dark:bg-blue-950 dark:text-sky-300">
            <Building2 size={13} /> Verified Agencies & Local Businesses
          </span>
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            Find Trusted <span className="text-blue-600">Businesses</span>
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Book multi-specialist teams, clinics, studios, and local agencies with GST/verification badges and group slot booking.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load();
            }}
            className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:rounded-full"
          >
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search businesses (e.g. Web agency, Interior studio, Clinic…)"
              className="flex-1 bg-transparent px-4 py-1.5 text-sm outline-none"
            />
            <select value={city} onChange={(e) => setCity(e.target.value)} className="bg-transparent px-3 py-1.5 text-sm outline-none">
              <option value="">All Cities</option>
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Vadodara">Vadodara</option>
              <option value="Surat">Surat</option>
              <option value="Anand">Anand</option>
            </select>
            <button type="submit" className="sb-btn-primary text-sm py-2 px-5">Search →</button>
          </form>
        </div>
      </section>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="sb-card h-64 animate-pulse" />)}</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((biz) => (
            <div key={biz._id} className="sb-card flex flex-col justify-between p-6 space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <TierBadge tier={biz.tier} />
                  {biz.gstNumber && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      GST Verified
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3.5">
                  <UserAvatar name={biz.businessName || biz.name} size="md" verified={biz.verified} />
                  <div>
                    <h2 className="text-lg font-extrabold">{biz.businessName || biz.name}</h2>
                    <p className="text-xs text-slate-500">{biz.businessType || biz.headline}</p>
                    <p className="mt-1 text-xs font-semibold text-amber-600">
                      ★ {Number(biz.ratingAvg || 4.8).toFixed(1)} ({biz.reviewCount || 0} reviews) • Team of {biz.teamSize || 5}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{biz.bio}</p>

                {biz.services?.length > 0 && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Featured Services</p>
                    {biz.services.slice(0, 2).map((s) => (
                      <Link
                        key={s._id}
                        to={`/services/${s._id}`}
                        className="flex items-center justify-between rounded-xl bg-blue-50/70 px-3 py-2 text-xs font-bold hover:bg-blue-100 dark:bg-slate-800"
                      >
                        <span className="truncate">{s.title}</span>
                        <span className="text-blue-600">{formatINR(s.priceMin)}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                <Link to={`/professionals/${biz._id}`} className="sb-btn-outline py-2 text-xs">
                  View Profile →
                </Link>
                <Link to={user ? `/app/chat?peer=${biz._id}` : '/login'} className="sb-btn-primary py-2 text-xs">
                  <MessageCircle size={13} /> Chat Now
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProviderProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api(`/professionals/${id}`)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-5xl p-8 text-sm text-slate-500">Loading Trust Passport…</div>;
  if (!data?.provider) return <div className="mx-auto max-w-2xl p-8 text-center font-bold">Profile not found.</div>;

  const { provider, services = [], reviews = [] } = data;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6">
      <Link to="/professionals" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline">
        <ArrowLeft size={15} /> Back to Directory
      </Link>

      {/* Profile Header + Trust Passport */}
      <div className="sb-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <UserAvatar name={provider.businessName || provider.name} size="lg" verified={provider.verified} />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold">{provider.businessName || provider.name}</h1>
                <TierBadge tier={provider.tier} />
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{provider.headline}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-1"><MapPin size={13} className="text-blue-600" /> {provider.city}</span>
                <span>{provider.experienceYears}+ years experience</span>
                <span className="font-bold text-amber-600">★ {provider.ratingAvg} ({provider.reviewCount} reviews)</span>
                <span>{provider.completedCount || 0} completed jobs</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-2.5 text-center dark:border-emerald-900 dark:bg-emerald-950/50">
              <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                <ShieldCheck size={14} /> Trust Passport Score
              </p>
              <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{provider.trustScore || 88} / 100</p>
            </div>
            <Link to={user ? `/app/chat?peer=${provider._id}` : '/login'} className="sb-btn-primary text-xs py-2 px-5">
              <MessageCircle size={14} /> Chat Now
            </Link>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{provider.bio}</p>

        <div className="flex flex-wrap gap-2">
          {(provider.skills || []).map((sk) => (
            <span key={sk} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
              {sk}
            </span>
          ))}
        </div>
      </div>

      {/* Services Offered */}
      <div className="space-y-4">
        <h2 className="text-xl font-extrabold">Services Listed ({services.length})</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {services.map((svc) => (
            <div key={svc._id} className="sb-card overflow-hidden flex flex-col justify-between">
              <ServiceCover category={svc.category} title={svc.title} className="h-32" />
              <div className="p-5 space-y-3">
                <h3 className="text-base font-extrabold">{svc.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{svc.description}</p>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-extrabold text-blue-600">
                    {formatINR(svc.priceMin)} – {formatINR(svc.priceMax)}
                  </span>
                  <Link to={`/services/${svc._id}`} className="sb-btn-outline py-1.5 px-3.5 text-xs">
                    Book Slot <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Reviews */}
      <div className="sb-card p-6 space-y-4">
        <h2 className="text-xl font-extrabold">Client Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500">No reviews recorded yet.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-100 p-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{r.author?.name || 'Customer'}</span>
                  <span className="text-xs font-bold text-amber-500">{'★'.repeat(r.rating)}</span>
                </div>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
                <p className="mt-2 text-[11px] text-slate-400">{formatDate(r.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
