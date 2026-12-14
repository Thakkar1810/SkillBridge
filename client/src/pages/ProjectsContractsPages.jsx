import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  FileCheck2,
  FolderKanban,
  Info,
  Printer,
  RotateCcw,
  Scale,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { api, formatDate, formatINR, useAuth } from '../lib/api';
import { BridgeMatchModal, StatusPill, TierBadge, UserAvatar } from '../components/Visuals';

export function ProjectsListPage() {
  const { user } = useAuth();
  const isProvider = ['business', 'professional'].includes(user?.role);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    api('/projects').then(setProjects).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">{isProvider ? 'Projects & Quotations' : 'My Projects'}</h1>
          <p className="text-xs text-slate-500">
            {isProvider
              ? 'Discover open client projects, send milestone quotes, and negotiate counter-offers.'
              : 'Compare ranked BridgeMatch™ professionals, negotiate fair quotes, and launch milestone contracts.'}
          </p>
        </div>
        {!isProvider && (
          <Link to="/app/new-project" className="sb-btn-primary text-xs">
            + Post a Project
          </Link>
        )}
      </div>

      {projects.length === 0 ? (
        <div className="sb-card p-8 text-center space-y-3">
          <FolderKanban size={32} className="mx-auto text-blue-600" />
          <p className="font-bold">No projects found yet.</p>
          {!isProvider && <Link to="/app/new-project" className="sb-btn-primary text-xs">Post Your First Project →</Link>}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((p) => (
            <div key={p._id} className="sb-card flex flex-col justify-between p-5 space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-blue-50 px-3 py-0.5 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
                    {p.category}
                  </span>
                  <StatusPill status={p.status} />
                </div>
                <h2 className="text-lg font-extrabold">{p.title}</h2>
                <p className="line-clamp-2 text-xs text-slate-600 dark:text-slate-300">{p.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(p.skills || []).map((sk) => (
                    <span key={sk} className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold dark:bg-slate-800">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <div>
                  <p className="text-sm font-extrabold text-blue-600">
                    {formatINR(p.budgetMin)} – {formatINR(p.budgetMax)}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {p.applications?.length || 0} quote(s) • {p.durationLabel}
                  </p>
                </div>
                <Link to={`/app/projects/${p._id}`} className="sb-btn-outline py-1.5 px-4 text-xs">
                  Open Project →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [quoteForm, setQuoteForm] = useState({ proposedPrice: 12000, estimatedDays: 10, message: '' });
  const [counterDraft, setCounterDraft] = useState({});
  const [matchModal, setMatchModal] = useState(null);
  const [err, setErr] = useState('');

  const load = () => {
    api(`/projects/${id}`).then(setData).catch((e) => setErr(e.message));
  };
  useEffect(() => {
    load();
  }, [id]);

  if (!data?.project) return <div className="p-6 text-sm text-slate-500">{err || 'Loading project & BridgeMatch™ rankings…'}</div>;

  const { project, matches = [], contract } = data;
  const isOwner = String(project.customer?._id) === String(user?.id);
  const isProvider = ['business', 'professional'].includes(user?.role);
  const alreadyQuoted = (project.applications || []).some((a) => String(a.provider?._id) === String(user?.id));

  const submitQuote = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api(`/projects/${id}/applications`, { method: 'POST', data: quoteForm });
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const sendCounter = async (appId) => {
    const draft = counterDraft[appId] || {};
    if (!draft.price) return;
    setErr('');
    try {
      await api(`/projects/${id}/applications/${appId}/counter`, {
        method: 'POST',
        data: { price: Number(draft.price), note: draft.note || 'Counter-offer' },
      });
      setCounterDraft((prev) => ({ ...prev, [appId]: {} }));
      load();
    } catch (error) {
      setErr(error.message);
    }
  };

  const acceptQuote = async (appId) => {
    setErr('');
    try {
      const res = await api(`/projects/${id}/applications/${appId}/accept`, { method: 'POST' });
      navigate(`/app/contracts/${res.contract._id}`);
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/app/projects" className="text-xs font-bold text-blue-600 hover:underline">← Back to Projects</Link>
          <h1 className="mt-1 text-2xl font-extrabold">{project.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={project.status} />
          {contract && (
            <Link to={`/app/contracts/${contract._id}`} className="sb-btn-primary text-xs py-2">
              Open Active Contract →
            </Link>
          )}
        </div>
      </div>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">{err}</div>}

      {/* Project Summary */}
      <div className="sb-card p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-blue-50 px-3 py-1 font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
            {project.category}
          </span>
          <span className="font-bold">Budget: {formatINR(project.budgetMin)} – {formatINR(project.budgetMax)}</span>
          <span className="capitalize">Mode: {project.workMode}</span>
          <span>Timeline: {project.durationLabel}</span>
        </div>
        <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">{project.description}</p>
        <div className="flex flex-wrap gap-1.5">
          {(project.skills || []).map((sk) => (
            <span key={sk} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-slate-800">{sk}</span>
          ))}
        </div>
      </div>

      {/* BridgeMatch Ranked Professionals (Visible to Owner) */}
      {isOwner && matches.length > 0 && (
        <div className="sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <Sparkles size={18} className="text-blue-600" /> BridgeMatch™ Recommended Professionals
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {matches.slice(0, 3).map((m) => (
              <div key={m.provider._id} className="rounded-2xl border border-blue-100 p-4 space-y-2.5 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <UserAvatar name={m.provider.businessName || m.provider.name} size="sm" verified={m.provider.verified} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">{m.provider.businessName || m.provider.name}</p>
                      <p className="truncate text-[11px] text-slate-500">{m.provider.city}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setMatchModal(m)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-pointer"
                  >
                    {m.score}% Match <Info size={12} />
                  </button>
                </div>
                <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {m.reasons.slice(0, 2).map((r, i) => (
                    <li key={i}>• {r}</li>
                  ))}
                </ul>
                <Link to={`/app/chat?peer=${m.provider._id}`} className="sb-btn-outline w-full py-1.5 text-xs">
                  Invite / Chat
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Provider Submit Quote Box */}
      {isProvider && !isOwner && project.status === 'open' && !alreadyQuoted && (
        <form onSubmit={submitQuote} className="sb-card p-6 space-y-4">
          <h2 className="text-lg font-extrabold">Submit Your Quotation</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">Proposed Price (₹)</label>
              <input
                type="number"
                required
                value={quoteForm.proposedPrice}
                onChange={(e) => setQuoteForm({ ...quoteForm, proposedPrice: Number(e.target.value) })}
                className="sb-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Estimated Days</label>
              <input
                type="number"
                required
                value={quoteForm.estimatedDays}
                onChange={(e) => setQuoteForm({ ...quoteForm, estimatedDays: Number(e.target.value) })}
                className="sb-input"
              />
            </div>
          </div>
          <textarea
            rows={3}
            required
            value={quoteForm.message}
            onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
            placeholder="Explain your approach and why you're a great fit…"
            className="sb-input"
          />
          <button type="submit" className="sb-btn-primary text-xs">Send Quotation</button>
        </form>
      )}

      {/* Quotations & Fair-Deal Counter-Offer Ledger */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Scale size={18} className="text-blue-600" /> Quotations & Negotiation History ({project.applications?.length || 0})
        </h2>

        {(project.applications || []).length === 0 ? (
          <div className="sb-card p-6 text-center text-xs text-slate-500">No quotations received yet.</div>
        ) : (
          project.applications.map((appItem) => {
            const isApplicant = String(appItem.provider?._id) === String(user?.id);
            const canNegotiate = project.status === 'open' && (isOwner || isApplicant);
            return (
              <div key={appItem._id} className="sb-card p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar name={appItem.provider?.businessName || appItem.provider?.name} size="md" verified={appItem.provider?.verified} />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-base font-extrabold">{appItem.provider?.businessName || appItem.provider?.name}</p>
                        <TierBadge tier={appItem.provider?.tier} />
                        {appItem.match && (
                          <button
                            onClick={() => setMatchModal(appItem.match)}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-pointer"
                          >
                            {appItem.match.score}% Match <Info size={12} />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">{appItem.estimatedDays} days delivery • {appItem.message}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-extrabold text-blue-600">{formatINR(appItem.proposedPrice)}</p>
                    <StatusPill status={appItem.status} />
                  </div>
                </div>

                {/* Counter-offer timeline */}
                {appItem.counterHistory?.length > 0 && (
                  <div className="rounded-2xl bg-slate-50 p-3.5 space-y-1.5 text-xs dark:bg-slate-800/70">
                    <p className="font-extrabold text-slate-500 uppercase text-[10px]">Negotiation Ledger</p>
                    {appItem.counterHistory.map((c, idx) => (
                      <div key={idx} className="flex flex-wrap items-center justify-between gap-2">
                        <span>
                          <strong>{c.by?.name || c.role || 'Party'}</strong>: {formatINR(c.price)} — <em>{c.note}</em>
                        </span>
                        <span className="text-[10px] text-slate-400">{formatDate(c.at)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {canNegotiate && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <input
                      type="number"
                      placeholder="Counter ₹"
                      value={counterDraft[appItem._id]?.price || ''}
                      onChange={(e) =>
                        setCounterDraft({
                          ...counterDraft,
                          [appItem._id]: { ...counterDraft[appItem._id], price: e.target.value },
                        })
                      }
                      className="sb-input w-32 text-xs py-1.5"
                    />
                    <input
                      placeholder="Short note…"
                      value={counterDraft[appItem._id]?.note || ''}
                      onChange={(e) =>
                        setCounterDraft({
                          ...counterDraft,
                          [appItem._id]: { ...counterDraft[appItem._id], note: e.target.value },
                        })
                      }
                      className="sb-input flex-1 min-w-[140px] text-xs py-1.5"
                    />
                    <button onClick={() => sendCounter(appItem._id)} className="sb-btn-outline text-xs py-1.5">
                      Send Counter-Offer
                    </button>
                    {isOwner && (
                      <button onClick={() => acceptQuote(appItem._id)} className="sb-btn-primary text-xs py-1.5 px-4">
                        Accept & Start Contract
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <BridgeMatchModal open={Boolean(matchModal)} onClose={() => setMatchModal(null)} match={matchModal} />
    </div>
  );
}

export function ContractsListPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api('/contracts').then(setItems).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Milestone Contracts & Escrow</h1>
        <p className="text-xs text-slate-500">Approve deliverables step-by-step before funds release.</p>
      </div>

      {items.length === 0 ? (
        <div className="sb-card p-8 text-center text-sm text-slate-500">
          No contracts yet. Accept a quote on a project to generate a milestone contract!
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((c) => {
            const approved = c.milestones.filter((m) => m.status === 'approved').length;
            const pct = Math.round((approved / Math.max(1, c.milestones.length)) * 100);
            return (
              <div key={c._id} className="sb-card p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-base font-extrabold">{c.project?.title || 'Project Contract'}</h2>
                    <p className="text-xs text-slate-500">
                      {c.provider?.businessName || c.provider?.name} ↔ {c.customer?.name}
                    </p>
                  </div>
                  <StatusPill status={c.status} />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>Milestones ({approved}/{c.milestones.length})</span>
                    <span className="text-blue-600">{pct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="text-sm font-extrabold">{formatINR(c.agreedPrice)}</span>
                  <Link to={`/app/contracts/${c._id}`} className="sb-btn-outline py-1.5 px-4 text-xs">
                    Open Contract →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function ContractDetailPage() {
  const { id } = useParams();
  const { user, refreshMe } = useAuth();
  const [data, setData] = useState(null);
  const [deliverables, setDeliverables] = useState({});
  const [cancelReason, setCancelReason] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => api(`/contracts/${id}`).then(setData).catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, [id]);

  if (!data?.contract) return <div className="p-6 text-sm text-slate-500">{err || 'Loading contract…'}</div>;

  const { contract, cancellation } = data;
  const isCustomer = String(contract.customer?._id) === String(user?.id);
  const isProvider = String(contract.provider?._id) === String(user?.id);

  const fundEscrow = async () => {
    setErr('');
    try {
      await api(`/contracts/${id}/pay`, { method: 'POST' });
      setMsg('Escrow funded safely!');
      load();
      refreshMe();
    } catch (e) {
      setErr(e.message);
    }
  };

  const milestoneAct = async (index, action) => {
    setErr('');
    setMsg('');
    const d = deliverables[index] || {};
    try {
      await api(`/contracts/${id}/milestones/${index}`, {
        method: 'POST',
        data: { action, deliverableNote: d.note || '', deliverableLink: d.link || '' },
      });
      setMsg(`Milestone updated (${action})!`);
      load();
      refreshMe();
    } catch (e) {
      setErr(e.message);
    }
  };

  const cancelContract = async () => {
    setErr('');
    try {
      await api(`/contracts/${id}/cancel`, { method: 'POST', data: { reason: cancelReason || 'Scope changed' } });
      setMsg('Pro-rata cancellation submitted.');
      load();
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/app/contracts" className="text-xs font-bold text-blue-600 hover:underline">← All Contracts</Link>
          <h1 className="mt-1 text-2xl font-extrabold">{contract.project?.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={contract.status} />
          <button onClick={() => window.print()} className="no-print sb-btn-outline py-1.5 px-3 text-xs">
            <Printer size={13} /> Print Escrow Proof
          </button>
        </div>
      </div>

      {err && <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">{err}</div>}
      {msg && <div className="rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">{msg}</div>}

      {/* Escrow Summary */}
      <div className="sb-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 text-sm">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-blue-600">
            <ShieldCheck size={14} /> Milestone Escrow Ledger
          </p>
          <p><strong>Agreed Total:</strong> {formatINR(contract.agreedPrice)} • <strong>Released:</strong> {formatINR(contract.releasedAmount)}</p>
          <p className="text-xs text-slate-500">
            Status: {contract.escrowFunded ? `Escrow Funded (${contract.paymentRef})` : 'Awaiting Escrow Funding'}
          </p>
        </div>
        {isCustomer && !contract.escrowFunded && contract.status === 'active' && (
          <button onClick={fundEscrow} className="sb-btn-primary text-xs">
            <Wallet size={14} /> Fund Escrow ({formatINR(contract.agreedPrice)})
          </button>
        )}
      </div>

      {/* Milestone Stepper Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold">Milestones</h2>
        {contract.milestones.map((ms, idx) => (
          <div key={ms._id || idx} className="sb-card p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-blue-600">Milestone {idx + 1} ({ms.percent}%)</p>
                <h3 className="text-base font-extrabold">{ms.title}</h3>
                <p className="text-xs text-slate-500">{ms.description}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-extrabold">{formatINR(ms.amount)}</p>
                <StatusPill status={ms.status} />
              </div>
            </div>

            {ms.deliverableNote && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800">
                <p><strong>Deliverable Note:</strong> {ms.deliverableNote}</p>
                {ms.deliverableLink && (
                  <a href={ms.deliverableLink} target="_blank" rel="noreferrer" className="text-blue-600 underline">
                    {ms.deliverableLink}
                  </a>
                )}
              </div>
            )}

            {contract.status === 'active' && isProvider && ['pending', 'revision_requested'].includes(ms.status) && (
              <div className="no-print flex flex-wrap gap-2 pt-2">
                <input
                  placeholder="Summary of completed work…"
                  value={deliverables[idx]?.note || ''}
                  onChange={(e) => setDeliverables({ ...deliverables, [idx]: { ...deliverables[idx], note: e.target.value } })}
                  className="sb-input flex-1 min-w-[180px] text-xs py-1.5"
                />
                <input
                  placeholder="Preview URL (optional)"
                  value={deliverables[idx]?.link || ''}
                  onChange={(e) => setDeliverables({ ...deliverables, [idx]: { ...deliverables[idx], link: e.target.value } })}
                  className="sb-input w-48 text-xs py-1.5"
                />
                <button onClick={() => milestoneAct(idx, 'submit')} className="sb-btn-primary text-xs py-1.5">
                  Submit Milestone
                </button>
              </div>
            )}

            {contract.status === 'active' && isCustomer && ms.status === 'submitted' && (
              <div className="no-print flex flex-wrap gap-2 pt-2">
                <button onClick={() => milestoneAct(idx, 'approve')} className="sb-btn-primary text-xs py-1.5">
                  <CheckCircle2 size={14} /> Approve & Release {formatINR(ms.amount)}
                </button>
                <button onClick={() => milestoneAct(idx, 'revision')} className="sb-btn-outline text-xs py-1.5">
                  Request Revision
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pro-Rata Cancellation Card */}
      {contract.status === 'active' && (
        <div className="no-print sb-card p-5 space-y-3">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-rose-600">
            <RotateCcw size={14} /> Request Pro-Rata Contract Cancellation
          </h3>
          <p className="text-xs text-slate-500">
            Calculates eligible refund strictly from unapproved milestones so both customer and provider stay protected.
          </p>
          <div className="flex gap-2">
            <input
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Reason for cancellation…"
              className="sb-input text-xs"
            />
            <button onClick={cancelContract} className="sb-btn-outline shrink-0 text-xs text-rose-600">
              Submit Request
            </button>
          </div>
        </div>
      )}

      {cancellation && (
        <div className="sb-card border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-900 dark:bg-amber-950/30">
          <p className="font-bold">Cancellation Record: {cancellation.status.toUpperCase()}</p>
          <p>{cancellation.policyRule}</p>
        </div>
      )}
    </div>
  );
}
