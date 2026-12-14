import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, Plus, Trash2 } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { ServiceCover } from '../components/Visuals';

export function MyServicesPage() {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState({
    title: '',
    category: 'Technology',
    subcategory: '',
    description: '',
    priceType: 'fixed',
    priceMin: 3000,
    priceMax: 8000,
    city: 'Ahmedabad',
    workModes: ['remote', 'onsite'],
    deliverablesText: '',
  });
  const [msg, setMsg] = useState('');

  const load = () => {
    api('/services/my').then(setServices).catch(() => {});
    api('/categories').then(setCategories).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    const payload = {
      ...form,
      deliverables: form.deliverablesText
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    };
    if (editingId) {
      await api(`/services/${editingId}`, { method: 'PUT', data: payload });
      setMsg('Service updated!');
    } else {
      await api('/services', { method: 'POST', data: payload });
      setMsg('Service published!');
    }
    setEditingId('');
    setForm({
      title: '',
      category: 'Technology',
      subcategory: '',
      description: '',
      priceType: 'fixed',
      priceMin: 3000,
      priceMax: 8000,
      city: 'Ahmedabad',
      workModes: ['remote', 'onsite'],
      deliverablesText: '',
    });
    load();
  };

  const remove = async (id) => {
    await api(`/services/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">My Services</h1>
        <p className="text-xs text-slate-500">Create and manage clear service packages customers can book directly.</p>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      <form onSubmit={submit} className="sb-card p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <Plus size={16} className="text-blue-600" /> {editingId ? 'Edit Service' : 'Add New Service'}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Service title" className="sb-input" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sb-input">
            {(categories.length ? categories : [{ name: 'Technology' }, { name: 'Design & Creative' }]).map((c) => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
          <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="sb-input" />
        </div>
        <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe what customers get…" className="sb-input" />
        <div className="grid gap-4 sm:grid-cols-4">
          <select value={form.priceType} onChange={(e) => setForm({ ...form, priceType: e.target.value })} className="sb-input text-xs">
            <option value="fixed">Fixed Price</option>
            <option value="session">Per Session</option>
            <option value="hourly">Hourly</option>
            <option value="daily">Per Day</option>
          </select>
          <input type="number" required value={form.priceMin} onChange={(e) => setForm({ ...form, priceMin: Number(e.target.value) })} placeholder="Min ₹" className="sb-input text-xs" />
          <input type="number" required value={form.priceMax} onChange={(e) => setForm({ ...form, priceMax: Number(e.target.value) })} placeholder="Max ₹" className="sb-input text-xs" />
          <input value={form.deliverablesText} onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })} placeholder="Deliverables (comma separated)" className="sb-input text-xs" />
        </div>
        <div className="flex gap-2">
          <button type="submit" className="sb-btn-primary text-xs">{editingId ? 'Save Changes' : 'Publish Service'}</button>
          {editingId && (
            <button type="button" onClick={() => setEditingId('')} className="sb-btn-outline text-xs">Cancel</button>
          )}
        </div>
      </form>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <div key={s._id} className="sb-card overflow-hidden flex flex-col justify-between">
            <ServiceCover category={s.category} title={s.title} className="h-32" />
            <div className="p-4 space-y-2">
              <h3 className="font-extrabold">{s.title}</h3>
              <p className="line-clamp-2 text-xs text-slate-500">{s.description}</p>
              <p className="text-sm font-extrabold text-blue-600">{formatINR(s.priceMin)} – {formatINR(s.priceMax)}</p>
              <div className="flex gap-2 pt-2">
                <Link to={`/services/${s._id}`} className="sb-btn-outline py-1 px-3 text-xs">Preview</Link>
                <button
                  onClick={() => {
                    setEditingId(s._id);
                    setForm({ ...s, deliverablesText: (s.deliverables || []).join(', ') });
                  }}
                  className="sb-btn-outline py-1 px-3 text-xs"
                >
                  Edit
                </button>
                <button onClick={() => remove(s._id)} className="ml-auto text-rose-500 p-1 cursor-pointer">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function AvailabilityPage() {
  const [avail, setAvail] = useState(null);
  const [holidayInput, setHolidayInput] = useState('');
  const [blockDraft, setBlockDraft] = useState({ date: '', timeSlot: '14:00', reason: 'Personal' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api('/availability').then(setAvail).catch(() => {});
  }, []);

  if (!avail) return <div className="p-6 text-sm text-slate-500">Loading availability calendar…</div>;

  const save = async (nextAvail = avail) => {
    setMsg('');
    const updated = await api('/availability', { method: 'PUT', data: nextAvail });
    setAvail(updated);
    setMsg('Availability calendar saved!');
  };

  const toggleDay = (idx) => {
    const next = {
      ...avail,
      weeklyHours: avail.weeklyHours.map((w, i) => (i === idx ? { ...w, enabled: !w.enabled } : w)),
    };
    setAvail(next);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <CalendarClock size={22} className="text-blue-600" /> Availability Calendar
        </h1>
        <p className="text-xs text-slate-500">
          Customers can only book open slots within your working hours—protected atomically against double-bookings.
        </p>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      <div className="sb-card p-6 space-y-5">
        <label className="flex items-center justify-between rounded-2xl bg-amber-50/70 p-4 dark:bg-slate-800 cursor-pointer">
          <div>
            <p className="text-sm font-extrabold">Busy Mode (Temporarily Pause All Bookings)</p>
            <p className="text-xs text-slate-500">Hides your open slots while you catch up on active work.</p>
          </div>
          <input
            type="checkbox"
            checked={Boolean(avail.busy)}
            onChange={(e) => setAvail({ ...avail, busy: e.target.checked })}
            className="h-5 w-5 accent-blue-600"
          />
        </label>

        <div className="space-y-2">
          <p className="text-sm font-extrabold">Weekly Working Hours</p>
          {avail.weeklyHours.map((w, idx) => (
            <div key={w.day} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
              <label className="flex items-center gap-2.5 w-32 font-bold cursor-pointer">
                <input type="checkbox" checked={w.enabled} onChange={() => toggleDay(idx)} className="accent-blue-600" />
                {DAY_NAMES[w.day]}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  disabled={!w.enabled}
                  value={w.start}
                  onChange={(e) =>
                    setAvail({
                      ...avail,
                      weeklyHours: avail.weeklyHours.map((row, i) => (i === idx ? { ...row, start: e.target.value } : row)),
                    })
                  }
                  className="sb-input w-32 py-1 text-xs"
                />
                <span>to</span>
                <input
                  type="time"
                  disabled={!w.enabled}
                  value={w.end}
                  onChange={(e) =>
                    setAvail({
                      ...avail,
                      weeklyHours: avail.weeklyHours.map((row, i) => (i === idx ? { ...row, end: e.target.value } : row)),
                    })
                  }
                  className="sb-input w-32 py-1 text-xs"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <p className="text-xs font-extrabold">Holidays / Days Off</p>
            <div className="flex gap-2">
              <input type="date" value={holidayInput} onChange={(e) => setHolidayInput(e.target.value)} className="sb-input text-xs py-1.5" />
              <button
                type="button"
                onClick={() => {
                  if (!holidayInput || avail.holidays.includes(holidayInput)) return;
                  setAvail({ ...avail, holidays: [...avail.holidays, holidayInput] });
                  setHolidayInput('');
                }}
                className="sb-btn-outline text-xs py-1.5"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(avail.holidays || []).map((h) => (
                <span key={h} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs dark:bg-slate-800">
                  {h}
                  <button onClick={() => setAvail({ ...avail, holidays: avail.holidays.filter((x) => x !== h) })} className="text-rose-500 cursor-pointer">×</button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold">Block Specific Time Slot</p>
            <div className="flex gap-2">
              <input type="date" value={blockDraft.date} onChange={(e) => setBlockDraft({ ...blockDraft, date: e.target.value })} className="sb-input text-xs py-1.5" />
              <input value={blockDraft.timeSlot} onChange={(e) => setBlockDraft({ ...blockDraft, timeSlot: e.target.value })} placeholder="14:00" className="sb-input w-24 text-xs py-1.5" />
              <button
                type="button"
                onClick={() => {
                  if (!blockDraft.date) return;
                  setAvail({ ...avail, blockedSlots: [...(avail.blockedSlots || []), blockDraft] });
                }}
                className="sb-btn-outline text-xs py-1.5"
              >
                Block
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(avail.blockedSlots || []).map((b, i) => (
                <span key={i} className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                  {b.date} {b.timeSlot}
                  <button
                    onClick={() => setAvail({ ...avail, blockedSlots: avail.blockedSlots.filter((_, idx) => idx !== i) })}
                    className="cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        <button onClick={() => save()} className="sb-btn-primary text-xs">
          Save Availability Calendar
        </button>
      </div>
    </div>
  );
}
