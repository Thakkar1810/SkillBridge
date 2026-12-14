import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Cpu,
  Database,
  Lock,
  Mail,
  MessageSquare,
  Rocket,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import { api } from '../lib/api';

export function HowItWorksPage() {
  const [persona, setPersona] = useState('customer');

  const journeys = {
    customer: [
      { title: '1. Describe or Search in Everyday Words', desc: 'Browse 11 sectors or use the Plain-Language Need Translator so you never have to guess technical terms.' },
      { title: '2. Compare Slots or BridgeMatch™ Scores', desc: 'Book live open slots (with atomic double-booking lock) or compare project quotes with transparent match reasons.' },
      { title: '3. Negotiate Fairly & Fund Escrow', desc: 'Use counter-offers to agree on price and lock funds safely in milestone escrow.' },
      { title: '4. Approve Deliverables & Review', desc: 'Release funds milestone-by-milestone and leave verified feedback.' },
    ],
    provider: [
      { title: '1. Create Services & Trust Passport', desc: 'List services with deliverables, set weekly working hours, holidays, and upload verification docs.' },
      { title: '2. Receive Matched Leads & Bookings', desc: 'Never double-book—SkillBridge only exposes genuinely free slots to customers.' },
      { title: '3. Quote & Negotiate Transparently', desc: 'Submit structured milestone proposals on open projects and handle counter-offers cleanly.' },
      { title: '4. Submit Milestones & Earn Safely', desc: 'Share preview links/notes and receive instant simulated wallet release upon customer approval.' },
    ],
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
      <div className="text-center space-y-3">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
          <Sparkles size={13} /> Clear Process for Every User
        </span>
        <h1 className="text-3xl font-extrabold sm:text-4xl">How SkillBridge Works</h1>
        <p className="mx-auto max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Designed so even a first-time non-IT customer or neighborhood shop owner feels completely confident from search to final handover.
        </p>

        <div className="inline-flex rounded-full bg-white p-1 shadow-sm border border-blue-100 dark:bg-slate-900 dark:border-slate-700">
          <button
            onClick={() => setPersona('customer')}
            className={`rounded-full px-5 py-2 text-xs font-bold cursor-pointer ${
              persona === 'customer' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            For Customers & Businesses
          </button>
          <button
            onClick={() => setPersona('provider')}
            className={`rounded-full px-5 py-2 text-xs font-bold cursor-pointer ${
              persona === 'provider' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            For Professionals & Agencies
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {journeys[persona].map((step) => (
          <div key={step.title} className="sb-card p-6 space-y-2">
            <h2 className="text-lg font-extrabold text-blue-700 dark:text-sky-300">{step.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="sb-card bg-gradient-to-r from-[#0c1836] to-blue-700 p-8 text-white flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-xl font-extrabold">Ready to test the full workflow?</h3>
          <p className="text-sm text-blue-100">Sign in with 1 click on the Demo Switcher or create your own account.</p>
        </div>
        <Link to="/login" className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-blue-700 hover:bg-blue-50">
          Launch Demo / Sign In →
        </Link>
      </div>
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <div className="sb-card p-8 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
          <Rocket size={13} /> Our Vision & Engineering Architecture
        </span>
        <h1 className="text-3xl font-extrabold">About SkillBridge</h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          SkillBridge bridges the gap between everyday customers, local businesses, and skilled professionals across 11 service verticals. Built on the full-stack <strong>MERN architecture (MongoDB, Express, React, Node.js)</strong>, SkillBridge replaces opaque freelancer directories with explainable matching, atomic booking guarantees, plain-language project translation, and milestone-based simulated escrow.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {[
          {
            Icon: Target,
            title: 'Explainable BridgeMatch™',
            desc: 'Transparent 5-factor scoring (Skills 40%, Experience 25%, Rating 15%, Budget 15%, Availability 5%) with human-readable reasons.',
          },
          {
            Icon: Database,
            title: 'Atomic Double-Booking Shield',
            desc: 'MongoDB partial unique indexing on { provider, date, timeSlot } guarantees zero conflicting active reservations.',
          },
          {
            Icon: Lock,
            title: 'Policy-Driven Escrow & Refunds',
            desc: 'Automated 24-hour booking rules and pro-rata unapproved milestone refund calculations with auditable SIM-/REF- records.',
          },
        ].map(({ Icon, title, desc }) => (
          <div key={title} className="sb-card p-6 space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-sky-300">
              <Icon size={20} />
            </div>
            <h2 className="text-base font-extrabold">{title}</h2>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p>
          </div>
        ))}
      </div>

      <div className="sb-card p-6 space-y-2">
        <h3 className="flex items-center gap-2 text-base font-extrabold">
          <ShieldCheck size={18} className="text-emerald-600" /> Transparency & Safety Disclosures
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          • All payments and refunds use simulated SkillBridge references (`SIM-...` / `REF-...`) — no real bank or card numbers are collected.<br />
          • Healthcare service listings are strictly for clinic discovery and appointment scheduling, not medical diagnosis or patient medical records.
        </p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', topic: 'General Support', message: '' });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/contact', { method: 'POST', data: form });
      setSent(true);
      setForm({ name: '', email: '', topic: 'General Support', message: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-slate-800 dark:text-sky-300">
            <Mail size={13} /> Get in Touch
          </span>
          <h1 className="text-3xl font-extrabold">Contact SkillBridge</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Have questions about onboarding your business, verification, or college/portfolio showcase? Send a message directly to the Admin inbox.
          </p>
          <div className="sb-card p-4 space-y-2 text-xs">
            <p className="font-bold">Support Hours</p>
            <p className="text-slate-500">Mon – Sat • 9:00 AM to 7:00 PM IST</p>
            <p className="font-bold pt-2">Instant Help</p>
            <p className="text-slate-500">Use the bottom-right SkillBridge Live Chat widget anytime for instant guidance.</p>
          </div>
        </div>

        <div className="sb-card p-6">
          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 size={40} className="mx-auto text-emerald-500" />
              <h2 className="text-lg font-extrabold">Message Received!</h2>
              <p className="text-xs text-slate-500">Admins can view and follow up on your inquiry from the Admin Messages queue.</p>
              <button onClick={() => setSent(false)} className="sb-btn-outline text-xs">Send Another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <p className="text-xs font-bold text-rose-600">{error}</p>}
              <div>
                <label className="mb-1 block text-xs font-bold">Your Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="sb-input" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Email Address</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="sb-input" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Topic</label>
                <select value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} className="sb-input">
                  <option>General Support</option>
                  <option>Business Onboarding</option>
                  <option>Trust Passport Verification</option>
                  <option>Faculty / Feedback</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Message</label>
                <textarea required rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="sb-input" />
              </div>
              <button type="submit" className="sb-btn-primary w-full py-2.5 text-sm">
                <MessageSquare size={15} /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
