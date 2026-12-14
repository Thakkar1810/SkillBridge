import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Code2,
  Eye,
  EyeOff,
  Handshake,
  Headphones,
  Lock,
  LogIn,
  Mail,
  Rocket,
  ShieldCheck,
  Star,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { api, useAuth } from '../lib/api';
import { isValidEmail, validatePasswordStrength } from '../lib/validation';
import { BrandLogo, ThemeToggle } from '../components/Visuals';

export function AuthPage({ defaultMode = 'login' }) {
  const navigate = useNavigate();
  const { loginWithPayload } = useAuth();
  const [mode, setMode] = useState(defaultMode);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [helperNote, setHelperNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    city: 'Ahmedabad',
    businessName: '',
    skillsText: '',
  });

  const pwAnalysis = useMemo(() => validatePasswordStrength(form.password), [form.password]);
  const passwordsMatch = form.confirmPassword.length > 0 && form.password === form.confirmPassword;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setHelperNote('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setHelperNote('');

    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address (for example, name@example.com).');
      return;
    }

    if (mode === 'login') {
      if (!form.password) {
        setError('Please enter your password.');
        return;
      }
    } else {
      if (!form.name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (form.role === 'business' && !form.businessName.trim()) {
        setError('Please enter your business or agency name.');
        return;
      }
      if (!pwAnalysis.valid) {
        setError(`Weak password: ${pwAnalysis.message}`);
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError('Password and Confirm Password must match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api('/auth/login', {
          method: 'POST',
          data: { email: form.email.trim(), password: form.password },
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
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password,
            confirmPassword: form.confirmPassword,
            role: form.role,
            city: form.city,
            businessName: form.businessName.trim(),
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
    setHelperNote('');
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
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#dceaff] via-[#edf5ff] to-[#cff0ff] px-4 py-6 dark:from-[#060c1a] dark:via-[#0a1428] dark:to-[#0d1c3a]">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-cyan-300/25 blur-3xl" />

      <div className="relative mx-auto mb-4 flex max-w-6xl items-center justify-between">
        <a href="/" className="text-sm font-bold text-blue-700 hover:underline dark:text-sky-300">
          ← Back to SkillBridge Home
        </a>
        <ThemeToggle />
      </div>

      <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_24px_70px_rgba(37,99,235,0.14)] dark:border-slate-800 dark:bg-slate-900 lg:grid-cols-[1.06fr_0.94fr]">
        {/* Left Branded Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#e2eeff] via-[#eff6ff] to-[#baeaff] p-7 pb-6 dark:from-[#0f2247] dark:via-[#112650] dark:to-[#0c2d48] sm:p-9 sm:pb-7">
          {/* Decorative circular highlights */}
          <div className="pointer-events-none absolute -right-16 top-20 h-72 w-72 rounded-full bg-cyan-300/35 blur-sm dark:bg-cyan-500/15" />

          {/* Top Brand + Headline */}
          <div className="relative z-10 space-y-4">
            <BrandLogo variant="full" className="h-12 w-auto object-contain" />
            <div>
              <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight text-slate-900 dark:text-white sm:text-[2.45rem]">
                Your Skills.
                <br />
                <span className="text-blue-600 dark:text-sky-400">Our Platform.</span>
              </h1>
              <p className="mt-2 text-base font-bold text-slate-800 dark:text-slate-200">
                Connect. Collaborate. Grow.
              </p>
              <div className="mt-2.5 h-1 w-14 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
            </div>
          </div>

          {/* Middle Row: 4 Features + Seamless Masked Portrait & Floating Orbit Icons */}
          <div className="relative z-10 mt-4 grid items-end gap-2 sm:grid-cols-[0.85fr_1.15fr]">
            <div className="space-y-4 pb-8">
              {[
                { Icon: Users, line1: 'Find Professionals', line2: 'or Businesses' },
                { Icon: Rocket, line1: 'Post Projects &', line2: 'Get Best Matches' },
                { Icon: ShieldCheck, line1: 'Secure & Verified', line2: 'Community' },
                { Icon: Headphones, line1: 'Live Support', line2: 'Always' },
              ].map(({ Icon, line1, line2 }) => (
                <div key={line1} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/95 text-blue-600 shadow-sm ring-1 ring-blue-100 dark:bg-slate-800 dark:text-sky-400 dark:ring-slate-700">
                    <Icon size={16} />
                  </span>
                  <div className="text-xs font-bold leading-snug text-slate-800 dark:text-slate-100">
                    <p>{line1}</p>
                    <p>{line2}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Seamless Portrait + Orbit Icons (no rectangular frame or border) */}
            <div className="relative mx-auto flex h-[305px] w-full max-w-[330px] items-end justify-center">
              {/* Dashed Semicircle Orbit */}
              <svg
                className="pointer-events-none absolute top-4 left-1/2 h-44 w-64 -translate-x-1/2 text-blue-500/60 dark:text-sky-400/45"
                viewBox="0 0 260 175"
                fill="none"
              >
                <path
                  d="M24 150 A 106 106 0 0 1 236 150"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                />
              </svg>

              {/* Floating Skill Orbit Badges */}
              <span className="absolute left-3 top-24 z-20 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg ring-1 ring-blue-100 dark:bg-slate-800 dark:text-sky-300 dark:ring-slate-700">
                <Code2 size={20} />
              </span>
              <span className="absolute left-1/2 top-0 z-20 flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg ring-1 ring-blue-100 dark:bg-slate-800 dark:text-sky-300 dark:ring-slate-700">
                <Briefcase size={20} />
              </span>
              <span className="absolute right-4 top-14 z-20 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg ring-1 ring-blue-100 dark:bg-slate-800 dark:text-sky-300 dark:ring-slate-700">
                <Handshake size={20} />
              </span>
              <span className="absolute right-0 top-36 z-20 flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-lg ring-1 ring-blue-100 dark:bg-slate-800 dark:text-sky-300 dark:ring-slate-700">
                <BarChart3 size={20} />
              </span>

              {/* Edge-dissolved portrait so there is zero square border */}
              <div
                className="relative h-[270px] w-[300px] overflow-hidden"
                style={{
                  WebkitMaskImage: 'radial-gradient(ellipse 68% 80% at 50% 62%, #000 50%, transparent 94%)',
                  maskImage: 'radial-gradient(ellipse 68% 80% at 50% 62%, #000 50%, transparent 94%)',
                }}
              >
                <img
                  src="/brand/auth-illustration.jpg"
                  alt="SkillBridge freelancer working with laptop"
                  className="h-full w-full scale-[1.24] object-cover object-bottom"
                />
              </div>
            </div>
          </div>

          {/* Floating Bottom Stats Pill */}
          <div className="relative z-20 -mt-3 grid grid-cols-3 divide-x divide-slate-200/80 rounded-2xl bg-white/95 px-4 py-3.5 text-center shadow-xl backdrop-blur-md dark:divide-slate-700 dark:bg-slate-900/95">
            <div className="px-2">
              <Users size={18} className="mx-auto text-blue-600" />
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">50K+</p>
              <p className="text-[11px] font-medium text-slate-500">Happy Users</p>
            </div>
            <div className="px-2">
              <Briefcase size={18} className="mx-auto text-blue-600" />
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">10K+</p>
              <p className="text-[11px] font-medium text-slate-500">Projects Completed</p>
            </div>
            <div className="px-2">
              <Star size={18} className="mx-auto fill-amber-400 text-amber-400" />
              <p className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">4.8/5</p>
              <p className="text-[11px] font-medium text-slate-500">Average Rating</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-between p-7 sm:p-10">
          <div>
            <div className="mb-6 grid grid-cols-2 rounded-full bg-[#eef3fb] p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <LogIn size={16} /> Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-600/25'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <UserPlus size={16} /> Register
              </button>
            </div>

            <div className="mb-5 text-center">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {mode === 'login'
                  ? 'Sign in to access your dashboard and active milestones.'
                  : 'Choose your role and create a secure SkillBridge account.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
              >
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {helperNote && (
              <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-sky-200">
                {helperNote}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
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
                  placeholder={mode === 'register' ? 'Create a strong password' : 'Enter your password'}
                  className="sb-input pl-10 pr-10"
                />
                <button
                  type="button"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* Complete Live Password Validation Checklist on Register */}
              {mode === 'register' && (
                <>
                  <div className="relative">
                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      type={showConfirmPw ? 'text' : 'password'}
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="Confirm your password"
                      className="sb-input pl-10 pr-10"
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                      onClick={() => setShowConfirmPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs space-y-2 dark:border-slate-700 dark:bg-slate-800/60">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-700 dark:text-slate-200">Password Strength</span>
                      <span
                        className={`font-extrabold ${
                          pwAnalysis.strength === 'Strong'
                            ? 'text-emerald-600'
                            : pwAnalysis.strength === 'Fair'
                            ? 'text-amber-600'
                            : 'text-rose-600'
                        }`}
                      >
                        {pwAnalysis.strength}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <div
                        className={`h-full transition-all ${
                          pwAnalysis.strength === 'Strong'
                            ? 'bg-emerald-500'
                            : pwAnalysis.strength === 'Fair'
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${(pwAnalysis.passedCount / 5) * 100}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 pt-0.5 text-[11px]">
                      {[
                        { ok: pwAnalysis.checks.minLength, label: '8+ characters' },
                        { ok: pwAnalysis.checks.uppercase, label: 'Uppercase (A-Z)' },
                        { ok: pwAnalysis.checks.lowercase, label: 'Lowercase (a-z)' },
                        { ok: pwAnalysis.checks.number, label: 'Number (0-9)' },
                        { ok: pwAnalysis.checks.special, label: 'Special (!@#$...)' },
                        { ok: passwordsMatch, label: 'Passwords match' },
                      ].map((rule) => (
                        <span
                          key={rule.label}
                          className={`flex items-center gap-1.5 font-semibold ${
                            rule.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <Check size={12} className={rule.ok ? 'opacity-100' : 'opacity-30'} />
                          {rule.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs pt-0.5">
                  <label className="flex items-center gap-2 font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded accent-blue-600"
                    />
                    Remember me
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setHelperNote(
                        'Demo accounts are accessible directly below. Registered users can update passwords anytime from Profile Settings.'
                      )
                    }
                    className="font-bold text-blue-600 hover:underline dark:text-sky-400 cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <button type="submit" disabled={loading} className="sb-btn-primary w-full py-3 text-sm">
                <LogIn size={16} />
                {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              <span className="text-[11px] font-bold text-slate-400">OR</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setHelperNote(
                    'Google sign-in requires production OAuth client IDs on your custom domain. Use email login or the role buttons below.'
                  )
                }
                className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.8 9.1-9.2 0-.6-.1-1.1-.2-1.6H12z" />
                </svg>
                Continue with Google
              </button>
              <button
                type="button"
                onClick={() =>
                  setHelperNote(
                    'GitHub sign-in requires production OAuth client IDs on your custom domain. Use email login or the role buttons below.'
                  )
                }
                className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55v-1.94c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.75 2.69 1.24 3.35.95.1-.74.4-1.24.73-1.53-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.18c0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
                </svg>
                Continue with GitHub
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-slate-600 dark:text-slate-300">
              {mode === 'login' ? (
                <>
                  Don’t have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="inline-flex items-center gap-1 font-extrabold text-blue-600 hover:underline dark:text-sky-400 cursor-pointer"
                  >
                    Create Account <ArrowRight size={12} />
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1 font-extrabold text-blue-600 hover:underline dark:text-sky-400 cursor-pointer"
                  >
                    Sign In <ArrowRight size={12} />
                  </button>
                </>
              )}
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#eef6ff] px-4 py-3 text-xs dark:bg-slate-800/70">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                  <ShieldCheck size={16} />
                </span>
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">Your data is safe with us</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">We use industry-standard security measures.</p>
                </div>
              </div>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-200/60 text-blue-600 dark:bg-slate-700 dark:text-sky-300">
                <Check size={14} />
              </span>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <p className="text-center text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Quick Role Preview (Customer · Professional · Business · Admin)
              </p>
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[
                  { role: 'customer', label: 'Maitri' },
                  { role: 'professional', label: 'Pro' },
                  { role: 'business', label: 'Business' },
                  { role: 'admin', label: 'Admin' },
                ].map((d) => (
                  <button
                    key={d.role}
                    type="button"
                    disabled={loading}
                    onClick={() => quickDemoLogin(d.role)}
                    className="rounded-lg border border-blue-200 bg-white py-1.5 text-[11px] font-bold text-slate-700 hover:bg-blue-600 hover:text-white transition dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
