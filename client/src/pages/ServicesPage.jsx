import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react';
import { api, formatINR, useAuth } from '../lib/api';
import { SectorBadgeIcon, ServiceCover } from '../components/Visuals';

export function ServicesPage() {
  const { user, refreshMe } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState(searchParams.get('city') || '');
  const [maxPrice, setMaxPrice] = useState(25000);
  const [minExp, setMinExp] = useState('');
  const [minRating, setMinRating] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState('relevant');
  const [viewMode, setViewMode] = useState('grid');

  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [alternatives, setAlternatives] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {});
  }, []);

  const loadServices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (category) params.set('category', category);
      if (city) params.set('city', city);
      if (maxPrice < 25000) params.set('maxPrice', String(maxPrice));
      if (minExp) params.set('minExp', minExp);
      if (minRating) params.set('minRating', minRating);
      if (verifiedOnly) params.set('verifiedOnly', 'true');
      if (sort) params.set('sort', sort);

      const res = await api(`/services?${params.toString()}`);
      setServices(res.items || []);

      if ((res.items || []).length === 0) {
        const alt = await api(`/alternatives?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&city=${encodeURIComponent(city)}`);
        setAlternatives(alt);
      } else {
        setAlternatives(null);
      }
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, [category, city, maxPrice, minExp, minRating, verifiedOnly, sort]);

  const toggleFav = async (serviceId) => {
    if (!user) return;
    await api('/favorites/toggle', { method: 'POST', data: { type: 'service', targetId: serviceId } });
    refreshMe();
  };

  const savedIds = new Set((user?.favorites?.services || []).map(String));

  const clearFilters = () => {
    setQ('');
    setCategory('');
    setCity('');
    setMaxPrice(25000);
    setMinExp('');
    setMinRating('');
    setVerifiedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Top Hero Banner matching SkillBridge Explore Services Dashboard.png */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#dff3ff] px-6 py-8 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60 sm:px-10">
        <div className="grid items-center gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800">
              ★ Discover • Compare • Book
            </span>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              Explore <span className="text-blue-600">Services</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Find the right service for your needs — compare verified ratings, transparent pricing, and real-time slot availability.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadServices();
              }}
              className="flex flex-col gap-2 rounded-2xl border border-blue-100 bg-white p-2 shadow-md dark:border-slate-700 dark:bg-slate-900 sm:flex-row sm:items-center sm:rounded-full"
            >
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search size={16} className="text-slate-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search for services… (e.g. Web Development, Home Repair)"
                  className="w-full bg-transparent py-1.5 text-sm outline-none"
                />
              </div>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl bg-transparent px-3 py-1.5 text-sm font-medium outline-none"
              >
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
          </div>

          <div className="hidden lg:flex flex-col items-end justify-center text-right">
            <div className="rounded-2xl border border-blue-100 bg-white/90 p-5 shadow-md dark:border-slate-700 dark:bg-slate-900">
              <p className="text-sm font-extrabold text-blue-700 dark:text-sky-300">Multiple Services. One Platform.</p>
              <p className="mt-1 text-xs text-slate-500">Every booking protected by double-booking shield & clear cancellation rules.</p>
              <div className="mt-3 flex justify-end gap-2">
                {['Technology', 'Design & Creative', 'Healthcare', 'Home Services'].map((c) => (
                  <SectorBadgeIcon key={c} category={c} size={18} className="p-2 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Horizontal Category Pills Bar */}
      <div className="sb-card flex items-center gap-2 overflow-x-auto p-2.5">
        <button
          onClick={() => setCategory('')}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
            category === ''
              ? 'bg-[#0c1836] text-white shadow-sm'
              : 'text-slate-600 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          All Categories ({services.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id || cat.name}
            onClick={() => setCategory(cat.name)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              category === cat.name
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <SectorBadgeIcon category={cat.name} size={14} className="p-1 rounded-lg" />
            {cat.name}
          </button>
        ))}
      </div>

      {/* Main Filter Sidebar + Results */}
      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside className="sb-card h-fit space-y-5 p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <SlidersHorizontal size={15} className="text-blue-600" /> Filters
            </h2>
            <button onClick={clearFilters} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">
              Clear All
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <MapPin size={13} className="text-blue-600" /> Location
            </label>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="sb-input text-xs">
              <option value="">All Locations</option>
              <option value="Ahmedabad">Ahmedabad</option>
              <option value="Vadodara">Vadodara</option>
              <option value="Surat">Surat</option>
              <option value="Anand">Anand</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
              <span>Max Starting Price</span>
              <span className="text-blue-600">{maxPrice >= 25000 ? 'Any' : formatINR(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={500}
              max={25000}
              step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Briefcase size={13} className="text-blue-600" /> Experience
            </label>
            <select value={minExp} onChange={(e) => setMinExp(e.target.value)} className="sb-input text-xs">
              <option value="">Any Experience</option>
              <option value="2">2+ Years</option>
              <option value="4">4+ Years</option>
              <option value="6">6+ Years</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <Star size={13} className="text-amber-500" /> Minimum Rating
            </label>
            <div className="flex gap-1.5">
              {[
                { val: '', label: 'Any' },
                { val: '4', label: '4★+' },
                { val: '4.8', label: '4.8★+' },
              ].map((r) => (
                <button
                  key={r.label}
                  onClick={() => setMinRating(r.val)}
                  className={`flex-1 rounded-xl border py-1.5 text-xs font-bold cursor-pointer ${
                    minRating === r.val
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-sky-300'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs font-bold dark:border-slate-800 dark:bg-slate-800/70 cursor-pointer">
            <span className="flex items-center gap-1.5">
              <BadgeCheck size={15} className="text-emerald-600" /> Verified Only
            </span>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>

          <button onClick={clearFilters} className="sb-btn-outline w-full text-xs py-2">
            <RotateCcw size={13} /> Clear Filters
          </button>
        </aside>

        {/* Results Grid / List */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              Showing <strong>{services.length}</strong> services
            </p>
            <div className="flex items-center gap-2">
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="sb-input w-auto text-xs py-2">
                <option value="relevant">Sort: Most Relevant</option>
                <option value="rating">Sort: Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="newest">Newest</option>
              </select>
              <button
                onClick={() => setViewMode('grid')}
                className={`rounded-xl p-2 cursor-pointer ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'sb-card'}`}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`rounded-xl p-2 cursor-pointer ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'sb-card'}`}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="sb-card h-72 animate-pulse bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="sb-card p-6 space-y-5">
              <div className="text-center space-y-2">
                <Sparkles size={28} className="mx-auto text-blue-600" />
                <h3 className="text-lg font-bold">No exact matches—here is our Smart Alternative Finder!</h3>
                <p className="text-xs text-slate-500">Instead of leaving you at a dead end, here are remote-ready and closely matched options:</p>
              </div>
              {alternatives?.services?.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {alternatives.services.map(({ service, reasonTags }) => (
                    <Link
                      key={service._id}
                      to={`/services/${service._id}`}
                      className="rounded-2xl border border-blue-100 p-4 hover:border-blue-400 transition dark:border-slate-700"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">{service.title}</span>
                        <span className="text-xs font-bold text-blue-600">{formatINR(service.priceMin)}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{reasonTags.join(' · ')}</p>
                    </Link>
                  ))}
                </div>
              )}
              <div className="text-center">
                <button onClick={clearFilters} className="sb-btn-outline text-xs">
                  Reset Filters
                </button>
              </div>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3' : 'space-y-4'}>
              {services.map((svc) => {
                const prov = svc.provider || {};
                const fav = savedIds.has(String(svc._id));
                return (
                  <div
                    key={svc._id}
                    className={`sb-card overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg ${
                      viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
                    }`}
                  >
                    <div className={`relative ${viewMode === 'list' ? 'sm:w-64 shrink-0' : ''}`}>
                      <ServiceCover category={svc.category} title={svc.subcategory || svc.category} className={viewMode === 'list' ? 'h-full min-h-36' : 'h-36'} />
                      {prov.verified && (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                          <BadgeCheck size={12} /> Verified
                        </span>
                      )}
                      {user && (
                        <button
                          onClick={() => toggleFav(svc._id)}
                          aria-label="Save service"
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm hover:scale-105 cursor-pointer"
                        >
                          <Heart size={15} className={fav ? 'fill-rose-500 text-rose-500' : ''} />
                        </button>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <SectorBadgeIcon category={svc.category} size={16} className="p-2 rounded-full" />
                            <h3 className="truncate text-base font-extrabold">{svc.title}</h3>
                          </div>
                          <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            ★ {Number(svc.ratingAvg || 4.8).toFixed(1)} ({svc.reviewCount || 0})
                          </span>
                        </div>

                        <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{svc.description}</p>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {prov.businessName || prov.name} • {prov.experienceYears || 2}+ yrs • {svc.city}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {formatINR(svc.priceMin)} – {formatINR(svc.priceMax)}
                          </p>
                          <p className="text-[11px] capitalize text-slate-400">{svc.priceType} rate</p>
                        </div>
                        <Link to={`/services/${svc._id}`} className="sb-btn-outline py-1.5 px-3.5 text-xs">
                          View & Book <ArrowRight size={13} />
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
