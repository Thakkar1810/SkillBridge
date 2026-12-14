import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Headphones,
  Lock,
  LogIn,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { api, useAuth } from '../lib/api';
import { BrandLogo, ThemeToggle } from '../components/Visuals';

export function AuthPage({ defaultMode = 'login' }) {
  const navigate = useNavigate();
  const { loginWithPayload } = useAuth();
  const [mode, setMode] = useState(defaultMode);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    city: 'Ahmedabad',
    businessName: '',
    skillsText: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api('/auth/login', {
          method: 'POST',
          data: { email: form.email, password: form.password },
        });
        loginWithPayload(res);
      } else {
        const skills = form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const res = await api('/auth/register', {
          method: 'POST',
          data: {
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role,
            city: form.city,
            businessName: form.businessName,
            skills,
          },
        });
        loginWithPayload(res);
      }
      navigate('/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async (role) => {
    setError('');
    setLoading(true);
    try {
      const res = await api('/auth/demo', { method: 'POST', data: { role } });
      loginWithPayload(res);
      navigate('/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eaf2ff] via-[#f4f8ff] to-[#dff4ff] px-4 py-8 dark:from-[#060c1a] dark:via-[#0a1428] dark:to-[#0d1c3a]">
      <div className="mx-auto mb-4 flex max-w-5xl items-center justify-between">
        <a href="/" className="text-sm font-bold text-blue-700 hover:underline dark:text-sky-300">
          ← Back to SkillBridge Home
        </a>
        <ThemeToggle />
      </div>

      {/* Split-screen card matching SkillBridge Login and Registration Interface-2.png */}
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-blue-100 bg-white shadow-2xl shadow-blue-900/10 dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-2">
        {/* Left Branded Gradient Panel */}
        <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#dcebff] via-[#eef6ff] to-[#bfefff] p-8 dark:from-[#0f2247] dark:via-[#112650] dark:to-[#0c2d48] sm:p-10">
          <div className="space-y-6">
            <BrandLogo variant="full" className="h-12 w-auto object-contain" />
            <div>
              <h1 className="text-3xl font-extrabold leading-tight text-slate-900 dark:text-white sm:text-4xl">
                Your Skills.
                <br />
                <span className="text-blue-600 dark:text-sky-400">Our Platform.</span>
              </h1>
              <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                Connect. Collaborate. Grow.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              {[
                { Icon: Users, text: 'Find Verified Professionals or Businesses' },
                { Icon: Rocket, text: 'Post Projects & Get BridgeMatch™ Scores' },
                { Icon: ShieldCheck, text: 'Escrow Milestones & Double-Booking Shield' },
                { Icon: Headphones, text: '24/7 Smart Guide & Live Support' },
              ].map(({ Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-blue-600 shadow-sm dark:bg-slate-800 dark:text-sky-400">
                    <Icon size={15} />
                  </span>
                  {text}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 rounded-2xl bg-white/90 p-4 text-center shadow-md backdrop-blur-sm dark:bg-slate-900/80">
            <div>
              <p className="text-lg font-extrabold text-blue-700 dark:text-sky-300">11</p>
              <p className="text-[11px] font-medium text-slate-500">Service Sectors</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-blue-700 dark:text-sky-300">100%</p>
              <p className="text-[11px] font-medium text-slate-500">Milestone Safety</p>
            </div>
            <div>
              <p className="text-lg font-extrabold text-amber-500">4.8★</p>
              <p className="text-[11px] font-medium text-slate-500">Average Rating</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10">
          {/* Pill Toggle */}
          <div className="mb-6 grid grid-cols-2 rounded-full bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition cursor-pointer ${
                mode === 'login' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LogIn size={15} /> Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition cursor-pointer ${
                mode === 'register' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <UserPlus size={15} /> Register
            </button>
          </div>

          <div className="mb-5 text-center">
            <h2 className="text-2xl font-extrabold">
              {mode === 'login' ? 'Welcome Back! 👋' : 'Create Your SkillBridge Account'}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {mode === 'login'
                ? 'Login to access your dashboard and continue your journey.'
                : 'Choose whether you are booking services, freelancing, or listing a business.'}
            </p>
          </div>

          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'customer', label: 'Customer', Icon: User },
                    { id: 'professional', label: 'Professional', Icon: Briefcase },
                    { id: 'business', label: 'Business', Icon: Building2 },
                  ].map(({ id, label, Icon }) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setForm({ ...form, role: id })}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-bold transition cursor-pointer ${
                        form.role === id
                          ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-sky-300'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>

                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Full name"
                  className="sb-input"
                />

                {form.role === 'business' && (
                  <input
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Business / Studio name"
                    className="sb-input"
                  />
                )}

                {['business', 'professional'].includes(form.role) && (
                  <input
                    value={form.skillsText}
                    onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
                    placeholder="Top skills (comma separated, e.g. React.js, UI Design)"
                    className="sb-input"
                  />
                )}
              </>
            )}

            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Enter your email address"
                className="sb-input pl-10"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                required
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Enter your password"
                className="sb-input pl-10 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="sb-btn-primary w-full py-3 text-sm">
              {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create Account'} <ArrowRight size={16} />
            </button>
          </form>

          {/* 1-Click Showcase / Faculty Evaluator Quick Sign-In */}
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/80">
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-blue-700 dark:text-sky-300">
              <Sparkles size={14} /> Quick 1-Click Demo Sign-In (Portfolio & Faculty Review)
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {[
                { role: 'customer', label: 'Customer (Maitri)' },
                { role: 'professional', label: 'Pro (Rohan Desai)' },
                { role: 'business', label: 'Business (ABC Tech)' },
                { role: 'admin', label: 'Super Admin' },
              ].map((d) => (
                <button
                  key={d.role}
                  type="button"
                  disabled={loading}
                  onClick={() => quickDemoLogin(d.role)}
                  className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-blue-600 hover:text-white transition dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-50/70 px-4 py-3 text-xs dark:bg-emerald-950/40">
            <BadgeCheck size={18} className="shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold text-slate-800 dark:text-slate-100">Your data is safe with us</p>
              <p className="text-slate-500 dark:text-slate-400">JWT session protection, hashed passwords, and transparent escrow logs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
