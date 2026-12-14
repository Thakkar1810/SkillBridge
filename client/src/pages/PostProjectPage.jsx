import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Layers,
  MapPin,
  Plus,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { api, formatINR, useAuth } from '../lib/api';

const STEP_LABELS = [
  { num: 1, title: 'Project Details', sub: 'Tell us what you need' },
  { num: 2, title: 'Budget & Timeline', sub: 'Set budget and duration' },
  { num: 3, title: 'Requirements', sub: 'Share skills & mode' },
  { num: 4, title: 'Review & Publish', sub: 'Check and post project' },
];

export function PostProjectPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [plainNeed, setPlainNeed] = useState(searchParams.get('need') || '');
  const [translating, setTranslating] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Technology',
    description: '',
    skills: ['React.js', 'Node.js', 'MongoDB', 'Tailwind CSS'],
    projectType: 'one_time',
    complexity: 'medium',
    experienceLevel: '2-4',
    workMode: 'remote',
    location: 'Ahmedabad',
    durationLabel: '1-2 Weeks',
    budgetMin: 12000,
    budgetMax: 20000,
    attachments: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [estimate, setEstimate] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/categories').then(setCategories).catch(() => {});
  }, []);

  // Auto-translate if landed with ?need=...
  useEffect(() => {
    const initialNeed = searchParams.get('need');
    if (initialNeed) runNeedTranslator(initialNeed);
  }, []);

  // Live Smart Price Estimate recalculation matching mockups
  useEffect(() => {
    api('/price-suggestion', {
      method: 'POST',
      data: {
        category: form.category,
        complexity: form.complexity,
        durationLabel: form.durationLabel,
        skillsCount: form.skills.length,
        workMode: form.workMode,
      },
    })
      .then((res) => setEstimate(res))
      .catch(() => {});
  }, [form.category, form.complexity, form.durationLabel, form.skills.length, form.workMode]);

  const runNeedTranslator = async (overrideText) => {
    const text = String(overrideText || plainNeed).trim();
    if (!text) return;
    setTranslating(true);
    try {
      const res = await api('/need-translator', { method: 'POST', data: { text } });
      setForm((prev) => ({
        ...prev,
        title: res.suggestedTitle || prev.title,
        category: res.category || prev.category,
        description: res.structuredDescription || prev.description,
        skills: res.skills?.length ? res.skills : prev.skills,
        complexity: res.complexity || prev.complexity,
        workMode: res.workMode || prev.workMode,
        durationLabel: res.durationLabel || prev.durationLabel,
        budgetMin: res.estimate?.min || prev.budgetMin,
        budgetMax: res.estimate?.max || prev.budgetMax,
      }));
    } catch {
      // Ignore
    } finally {
      setTranslating(false);
    }
  };

  const addSkill = (sk) => {
    const clean = String(sk || skillInput).trim();
    if (!clean || form.skills.includes(clean)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, clean] }));
    setSkillInput('');
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    for (const file of files) {
      if (file.size > 1_200_000) {
        setError(`"${file.name}" exceeds 1.2 MB attachment limit.`);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          attachments: [
            ...prev.attachments,
            { name: file.name, size: file.size, mimeType: file.type, dataUrl: String(reader.result || '') },
          ].slice(0, 3),
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async () => {
    setError('');
    if (!user) return navigate('/login');
    if (!form.title.trim() || !form.description.trim()) {
      setError('Please enter a project title and description.');
      setStep(1);
      return;
    }
    setSubmitting(true);
    try {
      const created = await api('/projects', {
        method: 'POST',
        data: {
          ...form,
          plainNeedInput: plainNeed,
          suggestedMilestones: estimate?.suggestedMilestones || [],
        },
      });
      navigate(`/app/projects/${created._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header Banner matching Project Posting Dashboard-1 & -2 */}
      <section className="rounded-3xl border border-blue-100 bg-gradient-to-r from-[#eef5ff] via-white to-[#dff3ff] px-6 py-7 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/60 sm:px-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-blue-700 shadow-xs dark:bg-slate-800 dark:text-sky-300">
              <Rocket size={13} /> Post a Project
            </span>
            <h1 className="text-3xl font-extrabold sm:text-4xl">
              Tell us about your <span className="text-blue-600">project</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Share your requirements in plain English, compare transparent quotes, and track milestones safely.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-blue-600" /> Smart Matching</span>
              <span className="flex items-center gap-1.5"><Scale size={14} className="text-blue-600" /> Fair Negotiation</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={14} className="text-emerald-600" /> Escrow Milestones</span>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900 lg:max-w-sm">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-sky-300">
              <Sparkles size={13} /> Plain-Language Need Translator
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Not technical? Just explain what you want in everyday words:</p>
            <div className="mt-2.5 flex gap-2">
              <input
                value={plainNeed}
                onChange={(e) => setPlainNeed(e.target.value)}
                placeholder="e.g. Customers order cakes from my shop…"
                className="sb-input py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => runNeedTranslator()}
                disabled={translating}
                className="sb-btn-primary shrink-0 py-1.5 px-3.5 text-xs"
              >
                {translating ? '…' : 'Auto-Fill'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-step Stepper Bar */}
      <div className="sb-card grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
        {STEP_LABELS.map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setStep(s.num)}
            className="flex items-center gap-3 rounded-xl p-2 text-left transition hover:bg-blue-50/70 dark:hover:bg-slate-800 cursor-pointer"
          >
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                step >= s.num ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
              }`}
            >
              {step > s.num ? <Check size={14} /> : s.num}
            </span>
            <div className="min-w-0">
              <p className={`truncate text-xs font-extrabold ${step === s.num ? 'text-blue-700 dark:text-sky-300' : ''}`}>
                {s.title}
              </p>
              <p className="truncate text-[11px] text-slate-400">{s.sub}</p>
            </div>
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.75fr]">
        {/* Left Form Wizard */}
        <div className="sb-card p-6 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Project Title *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. I need a React developer to build a bakery site"
                    className="sb-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="sb-input"
                  >
                    {(categories.length
                      ? categories
                      : [{ name: 'Technology' }, { name: 'Design & Creative' }, { name: 'Home Services' }, { name: 'Business & Finance' }]
                    ).map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold">Project Description *</label>
                  <span className="text-[11px] text-slate-400">{form.description.length} / 2000</span>
                </div>
                <textarea
                  rows={5}
                  maxLength={2000}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe your project in detail — goals, features, deliverables, or everyday preferences…"
                  className="sb-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">Required Skills *</label>
                <div className="flex flex-wrap gap-2 rounded-2xl border border-blue-100 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/50">
                  {form.skills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-sky-300"
                    >
                      {sk}
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, skills: form.skills.filter((x) => x !== sk) })}
                        className="hover:text-rose-600 cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <div className="flex flex-1 min-w-[160px] gap-1.5">
                    <input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                      placeholder="Add skill (e.g. Figma, Python)…"
                      className="flex-1 bg-transparent px-2 text-xs outline-none"
                    />
                    <button type="button" onClick={() => addSkill()} className="rounded-full bg-blue-600 px-2.5 py-1 text-xs font-bold text-white cursor-pointer">
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Project Complexity</label>
                  <select
                    value={form.complexity}
                    onChange={(e) => setForm({ ...form, complexity: e.target.value })}
                    className="sb-input"
                  >
                    <option value="low">Low (Quick Task / Simple Setup)</option>
                    <option value="medium">Medium (Standard Website / Campaign)</option>
                    <option value="high">High (Full Platform / Custom Multi-Step)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Estimated Duration</label>
                  <select
                    value={form.durationLabel}
                    onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                    className="sb-input"
                  >
                    <option value="3-5 Days">3–5 Days</option>
                    <option value="1-2 Weeks">1–2 Weeks</option>
                    <option value="2-4 Weeks">2–4 Weeks</option>
                    <option value="1-3 Months">1–3 Months</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Minimum Budget (₹)</label>
                  <input
                    type="number"
                    min={300}
                    value={form.budgetMin}
                    onChange={(e) => setForm({ ...form, budgetMin: Number(e.target.value) })}
                    className="sb-input"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Maximum Budget (₹)</label>
                  <input
                    type="number"
                    min={500}
                    value={form.budgetMax}
                    onChange={(e) => setForm({ ...form, budgetMax: Number(e.target.value) })}
                    className="sb-input"
                  />
                </div>
              </div>

              {estimate && (
                <div className="flex items-center justify-between rounded-2xl bg-blue-50/80 p-4 dark:bg-slate-800">
                  <div>
                    <p className="text-xs font-bold text-blue-700 dark:text-sky-300">Recommended Smart Price Estimate</p>
                    <p className="text-sm font-extrabold">
                      {formatINR(estimate.min)} – {formatINR(estimate.max)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, budgetMin: estimate.min, budgetMax: estimate.max })}
                    className="sb-btn-outline text-xs py-1.5"
                  >
                    Use Suggested Budget
                  </button>
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold">Project Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'one_time', label: 'One-time' },
                      { id: 'ongoing', label: 'Ongoing' },
                    ].map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setForm({ ...form, projectType: t.id })}
                        className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                          form.projectType === t.id ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold">Preferred Experience</label>
                  <select
                    value={form.experienceLevel}
                    onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                    className="sb-input text-xs"
                  >
                    <option value="0-2">0 – 2 Years</option>
                    <option value="2-4">2 – 4 Years</option>
                    <option value="4+">4+ Years</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold">Work Mode</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['remote', 'onsite', 'hybrid'].map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setForm({ ...form, workMode: m })}
                        className={`rounded-xl border py-2 text-[11px] font-bold capitalize cursor-pointer ${
                          form.workMode === m ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold">
                  <MapPin size={13} className="text-blue-600" /> Location
                </label>
                <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="sb-input">
                  <option value="Ahmedabad">Ahmedabad, Gujarat</option>
                  <option value="Vadodara">Vadodara, Gujarat</option>
                  <option value="Surat">Surat, Gujarat</option>
                  <option value="Anand">Anand, Gujarat</option>
                  <option value="Remote / Anywhere">Remote / Anywhere in India</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">Attachments (Optional — PDF, PNG, JPG up to 1.2 MB)</label>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 p-6 text-center hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800/40">
                  <Upload size={22} className="text-blue-600" />
                  <p className="mt-2 text-xs font-bold">Click to upload reference sketches or requirement notes</p>
                  <input type="file" multiple accept="image/*,.pdf" onChange={handleFileUpload} className="hidden" />
                </label>
                {form.attachments.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.attachments.map((att, idx) => (
                      <span key={idx} className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold dark:bg-slate-800">
                        {att.name}
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, attachments: form.attachments.filter((_, i) => i !== idx) })}
                          className="text-rose-500 cursor-pointer"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold">Review Before Publishing</h2>
              <div className="rounded-2xl bg-blue-50/70 p-5 space-y-3 dark:bg-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-extrabold">{form.title || 'Untitled Project'}</h3>
                  <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">{form.category}</span>
                </div>
                <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">{form.description}</p>
                <div className="grid grid-cols-2 gap-3 text-xs pt-2 sm:grid-cols-4">
                  <div><span className="text-slate-400 block">Budget</span><strong>{formatINR(form.budgetMin)} – {formatINR(form.budgetMax)}</strong></div>
                  <div><span className="text-slate-400 block">Duration</span><strong>{form.durationLabel}</strong></div>
                  <div><span className="text-slate-400 block">Work Mode</span><strong className="capitalize">{form.workMode}</strong></div>
                  <div><span className="text-slate-400 block">Location</span><strong>{form.location}</strong></div>
                </div>
              </div>

              {estimate?.suggestedMilestones?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase text-slate-500">Suggested Milestone Protection Plan</p>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {estimate.suggestedMilestones.map((m, i) => (
                      <div key={i} className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-700">
                        <div className="flex justify-between font-bold text-blue-600">
                          <span>Step {i + 1}</span>
                          <span>{m.percent}%</span>
                        </div>
                        <p className="mt-1 font-bold">{m.title}</p>
                        <p className="mt-0.5 text-slate-500">{m.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="sb-btn-outline text-xs py-2">
                ← Previous
              </button>
            ) : (
              <span className="text-xs text-slate-400">Step {step} of 4</span>
            )}

            {step < 4 ? (
              <button type="button" onClick={() => setStep(step + 1)} className="sb-btn-primary text-xs py-2.5 px-6">
                Next Step <ArrowRight size={14} />
              </button>
            ) : user ? (
              <button type="button" onClick={handlePublish} disabled={submitting} className="sb-btn-primary text-sm py-2.5 px-6">
                {submitting ? 'Publishing…' : 'Publish & Get Matched →'}
              </button>
            ) : (
              <Link to="/login" className="sb-btn-primary text-sm py-2.5 px-6">
                Sign In to Publish →
              </Link>
            )}
          </div>
        </div>

        {/* Right Smart Price Estimate Sidebar matching mockups */}
        <aside className="space-y-5">
          <div className="sb-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-extrabold">
                <Sparkles size={16} className="text-blue-600" /> Smart Price Estimate
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                Explainable
              </span>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 p-4 text-center dark:from-slate-800 dark:to-blue-950/60">
              <p className="text-xs font-semibold text-slate-500">Estimated Budget Range</p>
              <p className="mt-1 text-2xl font-extrabold text-blue-700 dark:text-sky-300">
                {estimate ? `${formatINR(estimate.min)} – ${formatINR(estimate.max)}` : '₹12,000 – ₹20,000'}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{estimate?.rationale || 'Updates live as you adjust category, complexity & skills.'}</p>
            </div>

            {estimate?.factors && (
              <div className="space-y-2 text-xs">
                {estimate.factors.map((f) => (
                  <div key={f.label} className="flex justify-between text-slate-600 dark:text-slate-300">
                    <span>{f.label}</span>
                    <strong className="text-slate-900 dark:text-white">{f.value}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sb-card p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold">Why post a project on SkillBridge?</h3>
            {[
              { Icon: Sparkles, title: 'Smart Matching', desc: 'Get ranked professionals with 5-factor BridgeMatch™ reasons.' },
              { Icon: Scale, title: 'Fair Negotiation', desc: 'Compare quotes and send counter-offers with clear history.' },
              { Icon: Layers, title: 'Track Milestones', desc: 'Release simulated escrow only when each stage is approved.' },
              { Icon: BadgeCheck, title: 'Secure & Verified', desc: 'Trust Passport ratings and policy-backed cancellations.' },
            ].map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-sky-400">
                  <Icon size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold">{title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
