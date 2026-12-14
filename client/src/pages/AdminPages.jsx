import React, { useEffect, useState } from 'react';
import { BadgeCheck, CalendarCheck, Mail, Plus, Tag, Users } from 'lucide-react';
import { api, formatDate, formatINR } from '../lib/api';
import { StatusPill, TierBadge, UserAvatar } from '../components/Visuals';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');

  const load = () => api('/admin/users').then(setUsers).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const verify = async (id, decision, tier = 'Verified') => {
    await api(`/admin/users/${id}/verify`, { method: 'POST', data: { decision, tier } });
    load();
  };

  const toggleActive = async (id) => {
    await api(`/admin/users/${id}/toggle`, { method: 'POST' });
    load();
  };

  const filtered = roleFilter === 'all' ? users : users.filter((u) => u.role === roleFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Users size={22} className="text-blue-600" /> Users & Trust Passport Verification
        </h1>
        <div className="flex flex-wrap gap-1.5">
          {['all', 'customer', 'professional', 'business', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize cursor-pointer ${
                roleFilter === r ? 'bg-blue-600 text-white' : 'sb-card text-slate-600 dark:text-slate-300'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((u) => (
          <div key={u._id} className="sb-card flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div className="flex items-center gap-3">
              <UserAvatar name={u.businessName || u.name} size="sm" verified={u.verified} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold">{u.businessName || u.name}</p>
                  <TierBadge tier={u.tier} />
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 capitalize dark:bg-slate-800">{u.role}</span>
                </div>
                <p className="text-slate-500">{u.email} • {u.city} • Trust Score: {u.trustScore}/100</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {u.verificationStatus === 'pending' && (
                <>
                  <button onClick={() => verify(u._id, 'approve', 'Verified')} className="sb-btn-primary py-1.5 px-3 text-xs">
                    <BadgeCheck size={13} /> Approve Passport
                  </button>
                  <button onClick={() => verify(u._id, 'reject')} className="sb-btn-outline py-1.5 px-3 text-xs text-rose-600">
                    Reject
                  </button>
                </>
              )}
              {u.role !== 'admin' && (
                <button onClick={() => toggleActive(u._id)} className="sb-btn-outline py-1.5 px-3 text-xs">
                  {u.active ? 'Deactivate' : 'Reactivate'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminCategoriesPage() {
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ name: '', tagline: '', subText: '' });

  const load = () => api('/admin/categories').then(setCats).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const createCat = async (e) => {
    e.preventDefault();
    await api('/admin/categories', {
      method: 'POST',
      data: {
        name: form.name,
        tagline: form.tagline,
        subcategories: form.subText.split(',').map((s) => s.trim()).filter(Boolean),
      },
    });
    setForm({ name: '', tagline: '', subText: '' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold">
        <Tag size={22} className="text-blue-600" /> Service Sectors & Booking Schemas
      </h1>

      <form onSubmit={createCat} className="sb-card p-5 grid gap-3 sm:grid-cols-4">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="New Sector Name" className="sb-input text-xs" />
        <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Short tagline" className="sb-input text-xs" />
        <input value={form.subText} onChange={(e) => setForm({ ...form, subText: e.target.value })} placeholder="Subcategories (comma separated)" className="sb-input text-xs" />
        <button type="submit" className="sb-btn-primary text-xs py-2">
          <Plus size={14} /> Add Sector
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cats.map((c) => (
          <div key={c._id} className="sb-card p-5 space-y-2 text-xs">
            <h2 className="text-base font-extrabold">{c.name}</h2>
            <p className="text-slate-500">{c.tagline}</p>
            <div className="flex flex-wrap gap-1 pt-1">
              {(c.subcategories || []).map((sub) => (
                <span key={sub} className="rounded-lg bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
                  {sub}
                </span>
              ))}
            </div>
            <p className="pt-1 text-slate-400">{c.bookingFields?.length || 0} dynamic booking fields configured</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminBookingsPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api('/admin/bookings').then(setItems).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold">
        <CalendarCheck size={22} className="text-blue-600" /> All Platform Bookings ({items.length})
      </h1>
      <div className="space-y-3">
        {items.map((b) => (
          <div key={b._id} className="sb-card flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
            <div>
              <p className="text-sm font-extrabold">{b.service?.title}</p>
              <p className="text-slate-500">
                {b.customer?.name} → {b.provider?.businessName || b.provider?.name} • {formatDate(b.date)} ({b.timeSlot})
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-extrabold">{formatINR(b.priceAgreed)}</span>
              <StatusPill status={b.status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminMessagesPage() {
  const [msgs, setMsgs] = useState([]);
  useEffect(() => {
    api('/admin/messages').then(setMsgs).catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <h1 className="flex items-center gap-2 text-2xl font-extrabold">
        <Mail size={22} className="text-blue-600" /> Contact Form Submissions ({msgs.length})
      </h1>
      {msgs.length === 0 ? (
        <div className="sb-card p-6 text-xs text-slate-500">No contact inquiries submitted yet.</div>
      ) : (
        <div className="space-y-3">
          {msgs.map((m) => (
            <div key={m._id} className="sb-card p-5 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="font-extrabold text-sm">{m.name} ({m.email})</span>
                <span className="text-slate-400">{formatDate(m.createdAt)}</span>
              </div>
              <p className="font-bold text-blue-600">{m.topic}</p>
              <p className="text-slate-600 dark:text-slate-300">{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
