import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  Heart,
  HelpCircle,
  Lock,
  MessageSquare,
  Plus,
  Send,
  ShieldCheck,
  Upload,
  Wallet,
} from 'lucide-react';
import { api, formatDate, formatINR, formatTimeAgo, useAuth } from '../lib/api';
import { validatePasswordStrength } from '../lib/validation';
import { StatusPill, TierBadge, UserAvatar } from '../components/Visuals';

export function FavoritesPage() {
  const [favs, setFavs] = useState({ services: [], providers: [] });
  const { refreshMe } = useAuth();

  const load = () => api('/favorites').then(setFavs).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const remove = async (type, targetId) => {
    await api('/favorites/toggle', { method: 'POST', data: { type, targetId } });
    load();
    refreshMe();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Heart size={22} className="text-rose-500" /> Favorites & Shortlist
        </h1>
        <p className="text-xs text-slate-500">Quick access to services and verified professionals you saved.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-extrabold">Saved Services ({favs.services.length})</h2>
        {favs.services.length === 0 ? (
          <div className="sb-card p-6 text-xs text-slate-500">No saved services yet. Tap the heart icon in Explore Services!</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favs.services.map((s) => (
              <div key={s._id} className="sb-card p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-blue-600">{s.category}</span>
                  <button onClick={() => remove('service', s._id)} className="text-rose-500 text-xs font-bold cursor-pointer">Remove</button>
                </div>
                <p className="font-extrabold">{s.title}</p>
                <p className="text-xs text-slate-500">{s.provider?.businessName || s.provider?.name}</p>
                <Link to={`/services/${s._id}`} className="sb-btn-outline w-full py-1.5 text-xs">View & Book →</Link>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-extrabold">Shortlisted Professionals ({favs.providers.length})</h2>
        {favs.providers.length === 0 ? (
          <div className="sb-card p-6 text-xs text-slate-500">No shortlisted professionals yet.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {favs.providers.map((p) => (
              <div key={p._id} className="sb-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={p.name} size="sm" verified={p.verified} />
                    <div>
                      <p className="font-extrabold text-sm">{p.businessName || p.name}</p>
                      <p className="text-xs text-slate-500">{p.headline}</p>
                    </div>
                  </div>
                  <button onClick={() => remove('provider', p._id)} className="text-xs text-rose-500 font-bold cursor-pointer">Remove</button>
                </div>
                <Link to={`/professionals/${p._id}`} className="sb-btn-outline w-full py-1.5 text-xs">Open Trust Passport →</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activePeerId = searchParams.get('peer') || '';
  const [threads, setThreads] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [text, setText] = useState('');

  const loadThreads = () => api('/chats').then(setThreads).catch(() => {});
  const loadPeer = (peerId) => {
    if (!peerId) return;
    api(`/chats/${peerId}`).then(setActiveThread).catch(() => {});
  };

  useEffect(() => {
    loadThreads();
    if (activePeerId) loadPeer(activePeerId);
    const timer = setInterval(() => {
      loadThreads();
      if (activePeerId) loadPeer(activePeerId);
    }, 4000);
    return () => clearInterval(timer);
  }, [activePeerId]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!activePeerId || !text.trim()) return;
    await api(`/chats/${activePeerId}`, { method: 'POST', data: { text } });
    setText('');
    loadPeer(activePeerId);
    loadThreads();
  };

  return (
    <div className="sb-card grid h-[calc(100vh-11rem)] overflow-hidden md:grid-cols-[19rem_1fr]">
      {/* Left Threads List */}
      <aside className="border-r border-slate-100 p-4 overflow-y-auto dark:border-slate-800 space-y-2">
        <h1 className="mb-3 flex items-center gap-2 text-base font-extrabold">
          <MessageSquare size={17} className="text-blue-600" /> Messages
        </h1>
        {threads.length === 0 ? (
          <p className="text-xs text-slate-500">No chats yet. Click Chat Now on any professional or business.</p>
        ) : (
          threads.map((t) => (
            <button
              key={t.peer._id}
              onClick={() => setSearchParams({ peer: t.peer._id })}
              className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition cursor-pointer ${
                activePeerId === t.peer._id ? 'bg-blue-50 dark:bg-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <UserAvatar name={t.peer.businessName || t.peer.name} size="sm" verified={t.peer.verified} online />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-xs font-extrabold">{t.peer.businessName || t.peer.name}</p>
                  <span className="text-[10px] text-slate-400">{formatTimeAgo(t.lastAt)}</span>
                </div>
                <p className="truncate text-[11px] text-slate-500">{t.lastMessage}</p>
              </div>
            </button>
          ))
        )}
      </aside>

      {/* Right Active Thread */}
      <div className="flex flex-col">
        {activeThread?.peer ? (
          <>
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800">
              <UserAvatar name={activeThread.peer.businessName || activeThread.peer.name} size="sm" verified={activeThread.peer.verified} online />
              <div>
                <p className="text-sm font-extrabold">{activeThread.peer.businessName || activeThread.peer.name}</p>
                <p className="text-[11px] capitalize text-slate-500">{activeThread.peer.role} • {activeThread.peer.city}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeThread.messages.map((m) => {
                const mine = String(m.sender) === String(user?.id);
                return (
                  <div key={m._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <p>{m.text}</p>
                      <p className={`mt-1 text-[10px] ${mine ? 'text-blue-100' : 'text-slate-400'}`}>
                        {formatTimeAgo(m.createdAt)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-100 p-4 dark:border-slate-800">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your message…"
                className="sb-input text-sm"
              />
              <button type="submit" className="sb-btn-primary shrink-0 px-5">
                <Send size={15} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-slate-400">
            <MessageSquare size={36} className="mb-2 text-blue-300" />
            <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const load = () => api('/notifications').then(setData).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const markAll = async () => {
    await api('/notifications/read', { method: 'POST', data: {} });
    load();
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <Bell size={22} className="text-blue-600" /> Notifications ({data.unreadCount} unread)
        </h1>
        {data.unreadCount > 0 && (
          <button onClick={markAll} className="sb-btn-outline text-xs py-1.5">Mark All Read</button>
        )}
      </div>

      <div className="space-y-3">
        {data.items.length === 0 ? (
          <div className="sb-card p-6 text-xs text-slate-500">All caught up!</div>
        ) : (
          data.items.map((n) => (
            <Link
              key={n._id}
              to={n.link || '/app'}
              onClick={() => api('/notifications/read', { method: 'POST', data: { id: n._id } })}
              className={`sb-card flex items-start justify-between gap-4 p-4 transition hover:border-blue-300 ${
                !n.read ? 'border-l-4 border-l-blue-600 bg-blue-50/40 dark:bg-slate-800/70' : ''
              }`}
            >
              <div>
                <p className="text-sm font-extrabold">{n.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.text}</p>
              </div>
              <span className="shrink-0 text-[11px] text-slate-400">{formatTimeAgo(n.createdAt)}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

export function WalletPaymentsPage() {
  const { user, refreshMe } = useAuth();
  const [history, setHistory] = useState({ walletBalance: 0, transactions: [] });
  const [refunds, setRefunds] = useState([]);
  const [topupAmount, setTopupAmount] = useState(5000);
  const [msg, setMsg] = useState('');

  const load = () => {
    api('/payments/history').then(setHistory).catch(() => {});
    api('/refunds').then(setRefunds).catch(() => {});
  };
  useEffect(() => {
    load();
  }, []);

  const topup = async () => {
    await api('/wallet/topup', { method: 'POST', data: { amount: topupAmount } });
    setMsg(`Added ${formatINR(topupAmount)} simulated funds to wallet!`);
    load();
    refreshMe();
  };

  const processRefund = async (id, action) => {
    await api(`/admin/refunds/${id}/process`, { method: 'POST', data: { action } });
    load();
    refreshMe();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Wallet size={22} className="text-blue-600" /> Wallet, Escrow & Refunds
          </h1>
          <p className="text-xs text-slate-500">All transactions use simulated `SIM-...` and `REF-...` references—no card credentials stored.</p>
        </div>

        <div className="sb-card flex items-center gap-3 px-5 py-3">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Wallet Balance</p>
            <p className="text-xl font-extrabold text-blue-600">{formatINR(history.walletBalance || user?.walletBalance)}</p>
          </div>
          <div className="flex items-center gap-1.5 border-l border-slate-200 pl-3 dark:border-slate-700">
            <input
              type="number"
              value={topupAmount}
              onChange={(e) => setTopupAmount(Number(e.target.value))}
              className="sb-input w-24 py-1 text-xs"
            />
            <button onClick={topup} className="sb-btn-primary py-1.5 px-3 text-xs">
              <Plus size={13} /> Top Up
            </button>
          </div>
        </div>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="sb-card p-5 space-y-3">
          <h2 className="text-base font-extrabold">Simulated Payment Ledger ({history.transactions.length})</h2>
          {history.transactions.length === 0 ? (
            <p className="text-xs text-slate-500">No transactions yet.</p>
          ) : (
            <div className="space-y-2.5">
              {history.transactions.map((t) => (
                <div key={t._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
                  <div>
                    <p className="font-bold">{t.description || t.kind}</p>
                    <p className="text-slate-400">{t.reference} • {formatDate(t.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-slate-900 dark:text-white">{formatINR(t.amount)}</p>
                    <StatusPill status={t.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sb-card p-5 space-y-3">
          <h2 className="text-base font-extrabold">Refund Requests ({refunds.length})</h2>
          {refunds.length === 0 ? (
            <p className="text-xs text-slate-500">No refund requests.</p>
          ) : (
            <div className="space-y-2.5">
              {refunds.map((r) => (
                <div key={r._id} className="rounded-xl border border-slate-100 p-3 text-xs space-y-2 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold">{r.reference} • {formatINR(r.amount)}</p>
                      <p className="text-slate-500">{r.user?.name} — {r.reason}</p>
                    </div>
                    <StatusPill status={r.status} />
                  </div>
                  {user?.role === 'admin' && r.status === 'pending' && (
                    <div className="flex gap-2">
                      <button onClick={() => processRefund(r._id, 'approve')} className="sb-btn-primary py-1 px-3 text-xs">Approve & Credit</button>
                      <button onClick={() => processRefund(r._id, 'reject')} className="sb-btn-outline py-1 px-3 text-xs text-rose-600">Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CancellationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  const load = () => api('/cancellations').then(setItems).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const resolve = async (id, decision) => {
    await api(`/cancellations/${id}/resolve`, { method: 'POST', data: { decision } });
    setMsg(`Cancellation ${decision}d.`);
    load();
  };

  const requestRefund = async (cancellationId) => {
    try {
      await api('/refunds', { method: 'POST', data: { cancellationId } });
      setMsg('Refund request submitted!');
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Cancellations & Policy Audit</h1>
        <p className="text-xs text-slate-500">Transparent policy calculations and pro-rata refund triggers.</p>
      </div>
      {msg && <div className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-sky-300">{msg}</div>}
      {items.length === 0 ? (
        <div className="sb-card p-6 text-xs text-slate-500">No cancellation records.</div>
      ) : (
        <div className="space-y-3">
          {items.map((c) => {
            const canResolve = c.status === 'pending' && (user?.role === 'admin' || String(c.otherParty?._id) === String(user?.id));
            const canRefund = c.status === 'approved' && c.refundEligible && String(c.requestedBy?._id) === String(user?.id);
            return (
              <div key={c._id} className="sb-card p-5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold capitalize">{c.targetType} Cancellation by {c.requestedBy?.name}</span>
                  <StatusPill status={c.status} />
                </div>
                <p className="text-slate-600 dark:text-slate-300"><strong>Reason:</strong> {c.reason}</p>
                <p className="text-slate-500"><strong>Policy Rule:</strong> {c.policyRule}</p>
                {c.refundEligible && (
                  <p className="font-bold text-emerald-600">
                    Eligible Refund: {formatINR(c.eligibleRefundAmount)} ({c.eligibleRefundPercent}%)
                  </p>
                )}
                <div className="flex gap-2 pt-1">
                  {canResolve && (
                    <>
                      <button onClick={() => resolve(c._id, 'approve')} className="sb-btn-primary py-1 px-3 text-xs">Approve</button>
                      <button onClick={() => resolve(c._id, 'reject')} className="sb-btn-outline py-1 px-3 text-xs text-rose-600">Reject</button>
                    </>
                  )}
                  {canRefund && (
                    <button onClick={() => requestRefund(c._id)} className="sb-btn-primary py-1 px-3 text-xs">
                      Request Simulated Refund
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ComplaintsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ category: 'Service Quality', subject: '', description: '', priority: 'medium' });
  const [note, setNote] = useState({});

  const load = () => api('/complaints').then(setItems).catch(() => {});
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    await api('/complaints', { method: 'POST', data: form });
    setForm({ category: 'Service Quality', subject: '', description: '', priority: 'medium' });
    load();
  };

  const resolve = async (id, status) => {
    await api(`/complaints/${id}/resolve`, { method: 'POST', data: { status, resolutionNote: note[id] || 'Reviewed by Admin.' } });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <AlertCircle size={22} className="text-blue-600" /> Complaints & Dispute Resolution
        </h1>
        <p className="text-xs text-slate-500">Track issues transparently with step-by-step Admin audit logs.</p>
      </div>

      {user?.role !== 'admin' && (
        <form onSubmit={submit} className="sb-card p-6 space-y-4">
          <h2 className="text-base font-extrabold">Raise a Support Ticket or Dispute</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="sb-input text-xs">
              <option>Service Quality</option>
              <option>Billing & Escrow</option>
              <option>Scheduling / No-Show</option>
              <option>Account & Verification</option>
            </select>
            <input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Short summary" className="sb-input text-xs" />
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="sb-input text-xs">
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>
          <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Explain what happened…" className="sb-input text-xs" />
          <button type="submit" className="sb-btn-primary text-xs">Submit Ticket</button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((c) => (
          <div key={c._id} className="sb-card p-5 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-blue-600">{c.category}</span>
                <h3 className="text-sm font-extrabold">{c.subject}</h3>
                <p className="text-slate-400">Opened by {c.reporter?.name} • {formatDate(c.createdAt)}</p>
              </div>
              <StatusPill status={c.status} />
            </div>
            <p className="text-slate-600 dark:text-slate-300">{c.description}</p>
            {c.resolutionNote && (
              <p className="rounded-xl bg-emerald-50/70 p-2.5 font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                Resolution: {c.resolutionNote}
              </p>
            )}
            {user?.role === 'admin' && c.status !== 'resolved' && (
              <div className="flex gap-2 pt-2">
                <input
                  value={note[c._id] || ''}
                  onChange={(e) => setNote({ ...note, [c._id]: e.target.value })}
                  placeholder="Resolution note…"
                  className="sb-input text-xs py-1.5"
                />
                <button onClick={() => resolve(c._id, 'resolved')} className="sb-btn-primary shrink-0 py-1.5 px-4 text-xs">
                  Mark Resolved
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProfileSettingsPage() {
  const { user, refreshMe } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    city: user?.city || '',
    phone: user?.phone || '',
    headline: user?.headline || '',
    bio: user?.bio || '',
    businessName: user?.businessName || '',
    skillsText: (user?.skills || []).join(', '),
    experienceYears: user?.experienceYears || 0,
    hourlyRateMin: user?.hourlyRateMin || 500,
    hourlyRateMax: user?.hourlyRateMax || 1200,
  });
  const [docForm, setDocForm] = useState({ title: 'Government ID / Portfolio Certificate', docType: 'id', fileName: '', dataUrl: '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwErr, setPwErr] = useState('');
  const [msg, setMsg] = useState('');
  const pwCheck = validatePasswordStrength(pwForm.newPassword);

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    await api('/profile', {
      method: 'PUT',
      data: {
        ...form,
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      },
    });
    await refreshMe();
    setMsg('Profile updated!');
  };

  const uploadVerification = async (e) => {
    e.preventDefault();
    if (!docForm.fileName) return;
    await api('/verification/docs', { method: 'POST', data: docForm });
    await refreshMe();
    setMsg('Verification document submitted to Admin review queue!');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwErr('');
    setMsg('');
    if (!pwCheck.valid) {
      setPwErr(pwCheck.message);
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr('New password and confirm password must match.');
      return;
    }
    try {
      await api('/auth/change-password', { method: 'POST', data: pwForm });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMsg('Password updated securely.');
    } catch (err) {
      setPwErr(err.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="sb-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <UserAvatar name={user?.businessName || user?.name} size="lg" verified={user?.verified} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold">{user?.businessName || user?.name}</h1>
              <TierBadge tier={user?.tier} />
            </div>
            <p className="text-xs text-slate-500">{user?.email} • Role: <strong className="capitalize">{user?.role}</strong></p>
          </div>
        </div>
        <div className="rounded-2xl bg-emerald-50 px-4 py-2.5 text-center dark:bg-emerald-950/50">
          <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">Trust Passport</p>
          <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">{user?.trustScore || 85} / 100</p>
        </div>
      </div>

      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      <form onSubmit={saveProfile} className="sb-card p-6 space-y-4">
        <h2 className="text-base font-extrabold">Profile Details</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold">Full Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sb-input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">City</label>
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="sb-input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="sb-input" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold">Headline</label>
            <input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className="sb-input" />
          </div>
        </div>
        {['business', 'professional'].includes(user?.role) && (
          <div className="grid gap-4 sm:grid-cols-3">
            <input value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} placeholder="Skills (comma separated)" className="sb-input sm:col-span-3" />
            <input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} placeholder="Years exp" className="sb-input" />
            <input type="number" value={form.hourlyRateMin} onChange={(e) => setForm({ ...form, hourlyRateMin: Number(e.target.value) })} placeholder="Min ₹/hr" className="sb-input" />
            <input type="number" value={form.hourlyRateMax} onChange={(e) => setForm({ ...form, hourlyRateMax: Number(e.target.value) })} placeholder="Max ₹/hr" className="sb-input" />
          </div>
        )}
        <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Bio…" className="sb-input" />
        <button type="submit" className="sb-btn-primary text-xs">Save Profile</button>
      </form>

      {['business', 'professional'].includes(user?.role) && (
        <form onSubmit={uploadVerification} className="sb-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <ShieldCheck size={18} className="text-blue-600" /> Verification Documents (Trust Passport)
            </h2>
            <StatusPill status={user?.verificationStatus || 'unsubmitted'} />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <input value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} className="sb-input text-xs" />
            <select value={docForm.docType} onChange={(e) => setDocForm({ ...docForm, docType: e.target.value })} className="sb-input text-xs">
              <option value="id">Government ID</option>
              <option value="business_license">GST / Shop License</option>
              <option value="certificate">Skill Certificate</option>
            </select>
            <label className="sb-btn-outline text-xs py-2 cursor-pointer">
              <Upload size={14} /> {docForm.fileName || 'Choose File'}
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => setDocForm({ ...docForm, fileName: f.name, dataUrl: String(reader.result || '') });
                  reader.readAsDataURL(f);
                }}
              />
            </label>
          </div>
          <button type="submit" className="sb-btn-primary text-xs">Submit for Admin Verification</button>
        </form>
      )}

      <form onSubmit={changePassword} className="sb-card p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-base font-extrabold">
          <Lock size={17} className="text-blue-600" /> Password & Account Security
        </h2>
        {pwErr && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">{pwErr}</p>}
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            placeholder="Current password"
            className="sb-input text-xs"
          />
          <input
            type="password"
            required
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            placeholder="New strong password"
            className="sb-input text-xs"
          />
          <input
            type="password"
            required
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            placeholder="Confirm new password"
            className="sb-input text-xs"
          />
        </div>
        <div className="flex flex-wrap gap-3 text-[11px]">
          {[
            { ok: pwCheck.checks.minLength, label: '8+ chars' },
            { ok: pwCheck.checks.uppercase, label: 'Uppercase' },
            { ok: pwCheck.checks.lowercase, label: 'Lowercase' },
            { ok: pwCheck.checks.number, label: 'Number' },
            { ok: pwCheck.checks.special, label: 'Special char' },
            { ok: pwForm.confirmPassword.length > 0 && pwForm.newPassword === pwForm.confirmPassword, label: 'Matches' },
          ].map((r) => (
            <span key={r.label} className={`inline-flex items-center gap-1 font-semibold ${r.ok ? 'text-emerald-600' : 'text-slate-400'}`}>
              <Check size={11} /> {r.label}
            </span>
          ))}
        </div>
        <button type="submit" className="sb-btn-outline text-xs">Update Password</button>
      </form>
    </div>
  );
}

export function SupportHelpPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div className="sb-card p-6 space-y-2">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <HelpCircle size={22} className="text-blue-600" /> Help & Support Center
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Plain-language quick answers for everyday customers, local businesses, and professionals.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          { q: 'How does SkillBridge protect my money?', a: 'When you fund a booking or milestone contract, simulated escrow holds your funds safely. Money releases only when you mark a milestone approved.' },
          { q: 'What if I pick a time slot that someone else wants?', a: 'Our atomic database index ensures two people can never reserve the exact same provider slot simultaneously.' },
          { q: 'How do cancellations & refunds work?', a: 'Pending bookings or accepted bookings ≥24 hours ahead auto-approve with 100% refund eligibility. Contract cancellations calculate exact pro-rata refunds from unapproved milestones.' },
          { q: 'I am not an IT expert—how do I describe a tech project?', a: 'Use the Plain-Language Need Translator in Post a Project or the bottom-right Live Chat widget. Just write in everyday words!' },
        ].map((faq) => (
          <div key={faq.q} className="sb-card p-5 space-y-2">
            <h2 className="text-sm font-extrabold text-blue-700 dark:text-sky-300">{faq.q}</h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{faq.a}</p>
          </div>
        ))}
      </div>

      <div className="sb-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-extrabold">Need direct resolution on a booking or contract?</p>
          <p className="text-xs text-slate-500">Open a tracked support ticket and our Admin team will review it.</p>
        </div>
        <Link to="/app/complaints" className="sb-btn-primary text-xs">Open Support Ticket →</Link>
      </div>
    </div>
  );
}
