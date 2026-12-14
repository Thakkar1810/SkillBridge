import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { api, formatDate, formatINR, useAuth } from '../lib/api';
import { ServiceCover, TierBadge, UserAvatar } from '../components/Visuals';

export function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [slotData, setSlotData] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [workMode, setWorkMode] = useState('remote');
  const [groupSize, setGroupSize] = useState(1);
  const [customAnswers, setCustomAnswers] = useState({});
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [alternatives, setAlternatives] = useState([]);

  useEffect(() => {
    setLoading(true);
    api(`/services/${id}`)
      .then((res) => {
        setData(res);
        setWorkMode(res.service?.workModes?.[0] || 'remote');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!data?.service?.provider?._id || !date) return;
    setSelectedSlot('');
    api(`/providers/${data.service.provider._id}/slots?date=${date}`)
      .then((res) => {
        setSlotData(res);
        const firstOpen = (res.slots || []).find((s) => s.available);
        if (firstOpen) setSelectedSlot(firstOpen.timeSlot);
        if ((res.availableCount || 0) === 0) {
          api(`/alternatives?category=${encodeURIComponent(data.service.category)}&city=${encodeURIComponent(data.service.city)}`)
            .then((alt) => setAlternatives(alt.services || []))
            .catch(() => {});
        } else {
          setAlternatives([]);
        }
      })
      .catch(() => {});
  }, [data?.service?.provider?._id, date]);

  if (loading) {
    return <div className="mx-auto max-w-6xl p-8 text-sm text-slate-500">Loading service & live availability…</div>;
  }

  if (!data?.service) {
    return (
      <div className="mx-auto max-w-2xl p-8 text-center space-y-3">
        <p className="text-lg font-bold">Service not found.</p>
        <Link to="/services" className="sb-btn-outline text-sm">Back to Services</Link>
      </div>
    );
  }

  const { service, category, reviews = [] } = data;
  const prov = service.provider || {};
  const bookingFields = category?.bookingFields || [];
  const estTotal = groupSize > 1 ? Math.round(service.priceMin * (1 + (groupSize - 1) * 0.7)) : service.priceMin;
  const canBook = user && ['customer', 'business'].includes(user.role) && String(user.id) !== String(prov._id);

  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    if (!user) return navigate('/login');
    if (!selectedSlot) return setError('Please pick an available time slot.');
    setSubmitting(true);
    try {
      const created = await api('/bookings', {
        method: 'POST',
        data: {
          serviceId: service._id,
          date,
          timeSlot: selectedSlot,
          groupSize,
          workMode,
          city: service.city,
          customAnswers,
          notes,
        },
      });
      navigate(`/app/bookings/${created._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <Link to="/services" className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:underline">
        <ArrowLeft size={15} /> Back to Explore Services
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left Details + Trust + Reviews */}
        <div className="space-y-6">
          <div className="sb-card overflow-hidden">
            <ServiceCover category={service.category} title={service.title} className="h-52" />
            <div className="p-6 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-sky-300">
                  {service.category}
                </span>
                {service.subcategory && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {service.subcategory}
                  </span>
                )}
                <span className="ml-auto text-sm font-bold text-amber-600">
                  ★ {Number(service.ratingAvg || 4.8).toFixed(1)} ({service.reviewCount || 0} reviews)
                </span>
              </div>

              <h1 className="text-2xl font-extrabold sm:text-3xl">{service.title}</h1>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{service.description}</p>

              {service.deliverables?.length > 0 && (
                <div className="rounded-2xl bg-blue-50/70 p-4 dark:bg-slate-800/80">
                  <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-sky-300">
                    What’s Included
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {service.deliverables.map((d) => (
                      <li key={d} className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {service.category === 'Healthcare' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                  <strong>Important Note:</strong> Healthcare listings on SkillBridge are strictly for appointment discovery and slot booking—not medical diagnosis or patient medical records.
                </div>
              )}
            </div>
          </div>

          {/* Provider Trust Card */}
          <div className="sb-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <UserAvatar name={prov.businessName || prov.name} size="lg" verified={prov.verified} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold">{prov.businessName || prov.name}</h2>
                  <TierBadge tier={prov.tier} />
                </div>
                <p className="text-xs text-slate-500">{prov.headline}</p>
                <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {prov.city}</span>
                  <span>{prov.experienceYears || 2}+ yrs exp</span>
                  <span className="font-bold text-emerald-600">Trust Score: {prov.trustScore || 85}/100</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to={`/professionals/${prov._id}`} className="sb-btn-outline text-xs py-2">
                View Profile
              </Link>
              <Link
                to={user ? `/app/chat?peer=${prov._id}` : '/login'}
                className="sb-btn-primary text-xs py-2"
              >
                <MessageCircle size={14} /> Chat Now
              </Link>
            </div>
          </div>

          {/* Verified Reviews */}
          <div className="sb-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold">Verified Customer Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-xs text-slate-500">No verified reviews for this service yet.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r._id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{r.author?.name || 'Verified User'}</span>
                      <span className="text-xs font-bold text-amber-500">{'★'.repeat(r.rating)}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.comment}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{formatDate(r.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Live Booking Card with Atomic Slot Picker */}
        <div className="sb-card h-fit space-y-5 p-6 sticky top-24">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold uppercase text-slate-400">Starting Estimate</p>
              <p className="text-2xl font-extrabold text-blue-600">{formatINR(estTotal)}</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck size={13} className="inline mr-1" /> Double-Booking Lock
            </span>
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleBook} className="space-y-4">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                <Calendar size={14} className="text-blue-600" /> Choose Appointment / Start Date
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().slice(0, 10)}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="sb-input"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1.5"><Clock size={14} className="text-blue-600" /> Live Available Slots</span>
                {slotData?.nextAvailableDate && slotData.availableCount === 0 && (
                  <button
                    type="button"
                    onClick={() => setDate(slotData.nextAvailableDate)}
                    className="text-blue-600 hover:underline cursor-pointer"
                  >
                    Jump to {slotData.nextAvailableDate} →
                  </button>
                )}
              </label>

              {slotData?.busy ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                  Provider is currently marked busy. Check Smart Alternatives below.
                </p>
              ) : (slotData?.slots || []).length === 0 ? (
                <p className="rounded-xl bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800">
                  No slots open on this day. Try picking another date.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {slotData.slots.map((s) => (
                    <button
                      type="button"
                      key={s.timeSlot}
                      disabled={!s.available}
                      onClick={() => setSelectedSlot(s.timeSlot)}
                      className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                        !s.available
                          ? 'border-slate-100 bg-slate-100 text-slate-400 line-through cursor-not-allowed dark:border-slate-800 dark:bg-slate-800/50'
                          : selectedSlot === s.timeSlot
                          ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                          : 'border-blue-100 bg-blue-50/50 text-blue-700 hover:bg-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300'
                      }`}
                    >
                      {s.timeSlot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {alternatives.length > 0 && (
              <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-3 space-y-2 dark:border-slate-700 dark:bg-slate-800">
                <p className="flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-sky-300">
                  <Sparkles size={13} /> Smart Alternative Finder
                </p>
                {alternatives.slice(0, 2).map((alt) => (
                  <Link
                    key={alt.service._id}
                    to={`/services/${alt.service._id}`}
                    className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs font-semibold hover:bg-blue-50 dark:bg-slate-900"
                  >
                    <span className="truncate">{alt.service.title}</span>
                    <span className="text-blue-600">{formatINR(alt.service.priceMin)}</span>
                  </Link>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Work Mode</label>
                <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="sb-input text-xs">
                  {(service.workModes || ['remote', 'onsite']).map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-bold">
                  <Users size={12} /> Group Size
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={groupSize}
                  onChange={(e) => setGroupSize(Math.max(1, Number(e.target.value)))}
                  className="sb-input text-xs"
                />
              </div>
            </div>

            {/* Category-Specific Dynamic Booking Fields */}
            {bookingFields.map((field) => (
              <div key={field.key}>
                <label className="mb-1 block text-xs font-bold">
                  {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>
                {field.type === 'select' ? (
                  <select
                    required={field.required}
                    value={customAnswers[field.key] || ''}
                    onChange={(e) => setCustomAnswers({ ...customAnswers, [field.key]: e.target.value })}
                    className="sb-input text-xs"
                  >
                    <option value="">Select…</option>
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    required={field.required}
                    type={field.type === 'number' ? 'number' : 'text'}
                    placeholder={field.placeholder}
                    value={customAnswers[field.key] || ''}
                    onChange={(e) => setCustomAnswers({ ...customAnswers, [field.key]: e.target.value })}
                    className="sb-input text-xs"
                  />
                )}
              </div>
            ))}

            <div>
              <label className="mb-1 block text-xs font-bold">Notes for Provider (Optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share any context in plain words…"
                className="sb-input text-xs"
              />
            </div>

            {!user ? (
              <Link to="/login" className="sb-btn-primary w-full py-3 text-sm">
                Sign In to Book This Slot →
              </Link>
            ) : canBook ? (
              <button type="submit" disabled={submitting || !selectedSlot} className="sb-btn-primary w-full py-3 text-sm">
                {submitting ? 'Reserving slot…' : `Book Slot (${formatINR(estTotal)})`}
              </button>
            ) : (
              <p className="rounded-xl bg-slate-100 p-3 text-center text-xs font-semibold text-slate-600 dark:bg-slate-800">
                Sign in with a Customer or Business account to book external services.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
