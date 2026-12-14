import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Clock, Printer, RotateCcw, ShieldCheck, Star, Wallet } from 'lucide-react';
import { api, formatDate, formatINR, useAuth } from '../lib/api';
import { SectorBadgeIcon, StatusPill, UserAvatar } from '../components/Visuals';

export function BookingsListPage() {
  const { user } = useAuth();
  const isProvider = ['business', 'professional'].includes(user?.role);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api('/bookings').then(setItems).catch(() => {});
  }, []);

  const filtered = filter === 'all' ? items : items.filter((b) => b.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Bookings</h1>
          <p className="text-xs text-slate-500">Track slots, reschedule cleanly, fund escrow, and verify completion.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                filter === st ? 'bg-blue-600 text-white' : 'sb-card text-slate-600 dark:text-slate-300'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="sb-card p-8 text-center space-y-3">
          <p className="font-bold">No bookings match this filter.</p>
          <Link to="/services" className="sb-btn-primary text-xs">Explore Services →</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((b) => (
            <div key={b._id} className="sb-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <SectorBadgeIcon category={b.service?.category} size={20} className="p-2.5 rounded-xl shrink-0" />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-extrabold">{b.service?.title || 'Service'}</h2>
                    <p className="truncate text-xs text-slate-500">
                      {isProvider ? `Customer: ${b.customer?.name}` : `Provider: ${b.provider?.businessName || b.provider?.name}`}
                    </p>
                  </div>
                </div>
                <StatusPill status={b.status} />
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="flex items-center gap-1"><Calendar size={13} className="text-blue-600" /> {formatDate(b.date)}</span>
                <span className="flex items-center gap-1"><Clock size={13} className="text-blue-600" /> {b.timeSlot}</span>
                <span className="font-extrabold text-slate-900 dark:text-white">{formatINR(b.priceAgreed)}</span>
                <StatusPill status={b.paymentStatus} />
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                <Link to={`/app/bookings/${b._id}`} className="sb-btn-outline py-1.5 px-4 text-xs">
                  Manage Booking →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BookingDetailPage() {
  const { id } = useParams();
  const { user, refreshMe } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [resched, setResched] = useState({ date: '', timeSlot: '11:00', reason: '' });
  const [cancelReason, setCancelReason] = useState('');
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const load = () => {
    api(`/bookings/${id}`).then(setData).catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, [id]);

  if (!data?.booking) return <div className="p-6 text-sm text-slate-500">{err || 'Loading booking…'}</div>;

  const { booking, cancellation } = data;
  const isProvider = String(booking.provider?._id) === String(user?.id);
  const isCustomer = String(booking.customer?._id) === String(user?.id);

  const act = async (path, payload = {}, successText = 'Updated!') => {
    setErr('');
    setMsg('');
    try {
      await api(path, { method: 'POST', data: payload });
      setMsg(successText);
      load();
      refreshMe();
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/app/bookings" className="text-xs font-bold text-blue-600 hover:underline">← All Bookings</Link>
          <h1 className="mt-1 text-2xl font-extrabold">{booking.service?.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={booking.status} />
          <button onClick={() => window.print()} className="no-print sb-btn-outline py-1.5 px-3 text-xs">
            <Printer size={13} /> Print Receipt
          </button>
        </div>
      </div>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">{err}</div>}
      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      <div className="sb-card p-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-3 text-sm">
          <p className="text-xs font-bold uppercase text-slate-400">Participants</p>
          <div className="flex items-center gap-3">
            <UserAvatar name={booking.provider?.businessName || booking.provider?.name} size="sm" verified={booking.provider?.verified} />
            <div>
              <p className="font-bold">{booking.provider?.businessName || booking.provider?.name}</p>
              <p className="text-xs text-slate-500">Provider • {booking.city}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <UserAvatar name={booking.customer?.name} size="sm" />
            <div>
              <p className="font-bold">{booking.customer?.name}</p>
              <p className="text-xs text-slate-500">Customer</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <p className="text-xs font-bold uppercase text-slate-400">Appointment & Escrow</p>
          <p><strong>Date & Slot:</strong> {formatDate(booking.date)} at {booking.timeSlot}</p>
          <p><strong>Mode & Group Size:</strong> <span className="capitalize">{booking.workMode}</span> • {booking.groupSize} person(s)</p>
          <p><strong>Agreed Price:</strong> <span className="text-lg font-extrabold text-blue-600">{formatINR(booking.priceAgreed)}</span></p>
          <p className="flex items-center gap-2">
            <strong>Payment:</strong> <StatusPill status={booking.paymentStatus} />
            {booking.paymentRef && <code className="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">{booking.paymentRef}</code>}
          </p>
        </div>
      </div>

      {/* Category-specific answers */}
      {booking.customAnswers && Object.keys(booking.customAnswers).length > 0 && (
        <div className="sb-card p-5 space-y-2">
          <h2 className="text-sm font-extrabold">Category-Specific Booking Details</h2>
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            {Object.entries(booking.customAnswers).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="text-slate-400 uppercase text-[10px] font-bold">{k}</span>
                <p className="font-semibold">{String(v)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="no-print flex flex-wrap gap-3">
        {isProvider && booking.status === 'pending' && (
          <>
            <button onClick={() => act(`/bookings/${id}/status`, { status: 'accepted' }, 'Booking accepted!')} className="sb-btn-primary text-xs">
              Accept Booking
            </button>
            <button onClick={() => act(`/bookings/${id}/status`, { status: 'rejected' }, 'Booking declined.')} className="sb-btn-outline text-xs text-rose-600">
              Decline
            </button>
          </>
        )}
        {isProvider && booking.status === 'accepted' && (
          <button onClick={() => act(`/bookings/${id}/status`, { status: 'in_progress' }, 'Marked In Progress!')} className="sb-btn-primary text-xs">
            Mark In Progress
          </button>
        )}
        {isProvider && ['accepted', 'in_progress'].includes(booking.status) && (
          <button onClick={() => act(`/bookings/${id}/status`, { status: 'completed' }, 'Booking completed & escrow released!')} className="sb-btn-primary text-xs">
            Mark Completed
          </button>
        )}
        {isCustomer && booking.paymentStatus === 'unpaid' && !['cancelled', 'rejected'].includes(booking.status) && (
          <button onClick={() => act(`/bookings/${id}/pay`, {}, 'Simulated escrow funded!')} className="sb-btn-primary text-xs">
            <Wallet size={14} /> Fund Escrow ({formatINR(booking.priceAgreed)})
          </button>
        )}
      </div>

      {/* Reschedule & Cancellation Controls */}
      {['pending', 'accepted'].includes(booking.status) && (
        <div className="no-print grid gap-6 md:grid-cols-2">
          <div className="sb-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold">Reschedule Slot</h3>
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={resched.date} onChange={(e) => setResched({ ...resched, date: e.target.value })} className="sb-input text-xs" />
              <input type="text" value={resched.timeSlot} onChange={(e) => setResched({ ...resched, timeSlot: e.target.value })} placeholder="11:00" className="sb-input text-xs" />
            </div>
            <input value={resched.reason} onChange={(e) => setResched({ ...resched, reason: e.target.value })} placeholder="Reason for reschedule" className="sb-input text-xs" />
            <button onClick={() => act(`/bookings/${id}/reschedule`, resched, 'Rescheduled!')} className="sb-btn-outline text-xs w-full">
              Confirm Reschedule
            </button>
          </div>

          <div className="sb-card p-5 space-y-3">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-rose-600">
              <RotateCcw size={14} /> Policy-Protected Cancellation
            </h3>
            <p className="text-[11px] text-slate-500">
              Pending bookings or accepted bookings ≥24h ahead auto-approve with 100% refund eligibility if paid.
            </p>
            <input value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Cancellation reason…" className="sb-input text-xs" />
            <button onClick={() => act(`/bookings/${id}/cancel`, { reason: cancelReason || 'Schedule changed' }, 'Cancellation submitted!')} className="sb-btn-outline text-xs w-full text-rose-600">
              Request Cancellation
            </button>
          </div>
        </div>
      )}

      {cancellation && (
        <div className="sb-card border-amber-200 bg-amber-50/70 p-5 space-y-1 text-xs dark:border-amber-900 dark:bg-amber-950/30">
          <p className="font-extrabold">Cancellation Status: <span className="uppercase">{cancellation.status}</span></p>
          <p>{cancellation.policyRule}</p>
          {cancellation.refundEligible && (
            <p className="font-bold text-emerald-700 dark:text-emerald-300">
              Eligible Refund: {formatINR(cancellation.eligibleRefundAmount)} ({cancellation.eligibleRefundPercent}%)
            </p>
          )}
        </div>
      )}

      {/* Review Form */}
      {isCustomer && booking.status === 'completed' && !booking.reviewed && (
        <div className="no-print sb-card p-5 space-y-3">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
            <Star size={15} className="text-amber-500" /> Leave Verified Review
          </h3>
          <select value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })} className="sb-input w-40 text-xs">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} Stars</option>
            ))}
          </select>
          <textarea
            rows={2}
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            placeholder="Share your experience…"
            className="sb-input text-xs"
          />
          <button onClick={() => act(`/bookings/${id}/review`, reviewForm, 'Thank you for reviewing!')} className="sb-btn-primary text-xs">
            Submit Verified Review
          </button>
        </div>
      )}
    </div>
  );
}
