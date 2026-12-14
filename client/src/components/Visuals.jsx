import React from 'react';
import {
  Award,
  BadgeCheck,
  Briefcase,
  Camera,
  Car,
  Code2,
  Crown,
  GraduationCap,
  HeartPulse,
  Home,
  Megaphone,
  Moon,
  Palette,
  Plane,
  Scale,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react';
import { useTheme } from '../lib/api';

export function BrandLogo({ variant = 'nav', forceDark = false, className = '' }) {
  const { theme } = useTheme();
  const isDark = forceDark || theme === 'dark';

  let src = isDark ? '/brand/logo-nav-dark.png' : '/brand/logo-nav-light.png';
  if (variant === 'full') src = isDark ? '/brand/logo-full-dark.png' : '/brand/logo-full-light.png';
  if (variant === 'mark') src = '/brand/mark.png';

  return (
    <img
      src={src}
      alt="SkillBridge – Where skills meet opportunities"
      className={className || (variant === 'full' ? 'h-12 w-auto object-contain' : 'h-9 w-auto object-contain')}
      onError={(e) => {
        e.currentTarget.src = '/brand/logo.jpeg';
      }}
    />
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      className="relative inline-flex h-9 w-16 items-center justify-between rounded-full border border-blue-200 bg-blue-50/90 p-1 transition-colors dark:border-slate-700 dark:bg-slate-800 cursor-pointer"
    >
      <span
        className={`z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
          !dark ? 'bg-white text-amber-500 shadow-sm' : 'text-slate-400'
        }`}
      >
        <Sun size={14} />
      </span>
      <span
        className={`z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
          dark ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-500'
        }`}
      >
        <Moon size={14} />
      </span>
    </button>
  );
}

const AVATAR_GRADIENTS = [
  'from-blue-500 to-cyan-500',
  'from-indigo-500 to-purple-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
];

export function UserAvatar({ name = 'User', avatar = '', size = 'md', verified = false, online = false }) {
  const initials = String(name)
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
  const colorIdx =
    String(name)
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % AVATAR_GRADIENTS.length;

  const sizeMap = {
    xs: 'h-8 w-8 text-xs',
    sm: 'h-10 w-10 text-sm',
    md: 'h-12 w-12 text-base',
    lg: 'h-16 w-16 text-xl',
  };

  return (
    <div className="relative inline-flex shrink-0">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeMap[size] || sizeMap.md} rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm`}
        />
      ) : (
        <div
          className={`${sizeMap[size] || sizeMap.md} flex items-center justify-center rounded-full bg-gradient-to-br ${
            AVATAR_GRADIENTS[colorIdx]
          } font-bold text-white ring-2 ring-white dark:ring-slate-800 shadow-sm`}
        >
          {initials || 'SB'}
        </div>
      )}
      {online && (
        <span className="absolute -bottom-0.5 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
      )}
      {verified && !online && (
        <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-white p-0.5 dark:bg-slate-900">
          <BadgeCheck size={14} className="text-blue-600" />
        </span>
      )}
    </div>
  );
}

export function StarRating({ rating = 4.8, count, showStars = false, className = '' }) {
  const val = Number(rating || 0);
  if (showStars) {
    return (
      <span className={`inline-flex items-center gap-0.5 text-amber-400 ${className}`}>
        {Array.from({ length: Math.max(1, Math.min(5, Math.round(val))) }).map((_, i) => (
          <Star key={i} size={13} className="fill-amber-400 text-amber-400" />
        ))}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-300 ${className}`}>
      <Star size={12} className="fill-amber-400 text-amber-400" />
      <span>{val.toFixed(1)}</span>
      {count !== undefined && <span className="font-normal text-slate-400">({count})</span>}
    </span>
  );
}

export function TierBadge({ tier = 'Verified' }) {
  const styles = {
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    'Top Rated': 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
    'Rising Star': 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
    Premium: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800',
    Standard: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  const Icon = tier === 'Top Rated' ? Award : tier === 'Premium' ? Crown : tier === 'Rising Star' ? Sparkles : BadgeCheck;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[tier] || styles.Standard}`}>
      <Icon size={12} />
      {tier}
    </span>
  );
}

export function StatusPill({ status = 'pending' }) {
  const s = String(status).toLowerCase();
  const map = {
    accepted: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    confirmed: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    approved: { label: 'Approved', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    completed: { label: 'Completed', cls: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300' },
    paid: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    escrow: { label: 'In Escrow', cls: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/60 dark:text-cyan-300' },
    pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
    submitted: { label: 'Under Review', cls: 'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
    in_progress: { label: 'In Progress', cls: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
    in_contract: { label: 'Active Contract', cls: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
    active: { label: 'Active', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    open: { label: 'Open', cls: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
    countered: { label: 'Counter-Offer', cls: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300' },
    cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
    rejected: { label: 'Rejected', cls: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
    resolved: { label: 'Resolved', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
    investigating: { label: 'Investigating', cls: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
  };
  const cfg = map[s] || { label: status, cls: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cfg.cls}`}>{cfg.label}</span>;
}

const SECTOR_CONFIG = {
  Healthcare: { Icon: HeartPulse, box: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300', grad: 'from-rose-500 via-pink-500 to-red-400', banner: 'from-rose-100 via-pink-50 to-white dark:from-rose-950 dark:via-slate-900 dark:to-slate-900' },
  Technology: { Icon: Code2, box: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300', grad: 'from-blue-600 via-indigo-600 to-cyan-500', banner: 'from-blue-100 via-sky-50 to-white dark:from-blue-950 dark:via-slate-900 dark:to-slate-900' },
  Education: { Icon: GraduationCap, box: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300', grad: 'from-violet-600 via-purple-500 to-indigo-500', banner: 'from-violet-100 via-purple-50 to-white dark:from-violet-950 dark:via-slate-900 dark:to-slate-900' },
  'Home Services': { Icon: Home, box: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300', grad: 'from-amber-500 via-orange-500 to-yellow-500', banner: 'from-amber-100 via-orange-50 to-white dark:from-amber-950 dark:via-slate-900 dark:to-slate-900' },
  'Business & Finance': { Icon: TrendingUp, box: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300', grad: 'from-emerald-600 via-teal-500 to-cyan-500', banner: 'from-emerald-100 via-teal-50 to-white dark:from-emerald-950 dark:via-slate-900 dark:to-slate-900' },
  'Design & Creative': { Icon: Palette, box: 'bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/60 dark:text-fuchsia-300', grad: 'from-fuchsia-600 via-purple-500 to-pink-500', banner: 'from-fuchsia-100 via-pink-50 to-white dark:from-fuchsia-950 dark:via-slate-900 dark:to-slate-900' },
  'Digital Marketing': { Icon: Megaphone, box: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-300', grad: 'from-sky-500 via-blue-600 to-cyan-500', banner: 'from-sky-100 via-blue-50 to-white dark:from-sky-950 dark:via-slate-900 dark:to-slate-900' },
  'Photography & Events': { Icon: Camera, box: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-300', grad: 'from-slate-800 via-indigo-700 to-blue-600', banner: 'from-indigo-100 via-slate-100 to-white dark:from-indigo-950 dark:via-slate-900 dark:to-slate-900' },
  'Legal & Compliance': { Icon: Scale, box: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300', grad: 'from-slate-700 via-blue-800 to-indigo-700', banner: 'from-slate-200 via-slate-50 to-white dark:from-slate-800 dark:via-slate-900 dark:to-slate-900' },
  'Travel & Hospitality': { Icon: Plane, box: 'bg-cyan-50 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-300', grad: 'from-cyan-500 via-sky-500 to-blue-500', banner: 'from-cyan-100 via-sky-50 to-white dark:from-cyan-950 dark:via-slate-900 dark:to-slate-900' },
  'Automotive & Repairs': { Icon: Car, box: 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-300', grad: 'from-orange-500 via-red-500 to-amber-500', banner: 'from-orange-100 via-amber-50 to-white dark:from-orange-950 dark:via-slate-900 dark:to-slate-900' },
};

export function getSectorMeta(category = '') {
  return (
    SECTOR_CONFIG[category] || {
      Icon: Briefcase,
      box: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300',
      grad: 'from-blue-600 via-cyan-500 to-indigo-600',
      banner: 'from-blue-100 via-cyan-50 to-white dark:from-blue-950 dark:via-slate-900 dark:to-slate-900',
    }
  );
}

export function SectorBadgeIcon({ category, size = 20, className = 'p-2.5 rounded-xl' }) {
  const { Icon, box } = getSectorMeta(category);
  return (
    <span className={`inline-flex items-center justify-center ${box} ${className}`}>
      <Icon size={size} />
    </span>
  );
}

export function ServiceCover({ category, title = '', className = 'h-36' }) {
  const { Icon, grad } = getSectorMeta(category);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${grad} ${className}`}>
      <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/15 blur-xl" />
      <div className="absolute -bottom-8 left-6 h-24 w-24 rounded-full bg-black/10 blur-xl" />
      <svg className="absolute inset-0 h-full w-full opacity-15" viewBox="0 0 320 140" fill="none">
        <path d="M0 105 C 80 70, 180 135, 320 82 L 320 140 L 0 140 Z" fill="white" />
        <circle cx="260" cy="36" r="24" stroke="white" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
      <div className="relative flex h-full flex-col justify-between p-4 text-white">
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
          <Icon size={12} />
          {category}
        </span>
        <div className="flex items-end justify-between">
          <p className="line-clamp-1 text-xs font-medium text-white/90">{title}</p>
          <div className="rounded-xl bg-white/20 p-2 backdrop-blur-sm">
            <Icon size={22} className="text-white" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function BridgeMatchModal({ open, onClose, match }) {
  if (!open || !match) return null;
  const rows = [
    { label: 'Skills Match', val: match.breakdown?.skills || 0, max: 40, color: 'bg-blue-600' },
    { label: 'Experience Fit', val: match.breakdown?.experience || 0, max: 25, color: 'bg-indigo-600' },
    { label: 'Verified Rating', val: match.breakdown?.rating || 0, max: 15, color: 'bg-amber-500' },
    { label: 'Budget Alignment', val: match.breakdown?.budget || 0, max: 15, color: 'bg-emerald-500' },
    { label: 'Live Availability', val: match.breakdown?.availability || 0, max: 5, color: 'bg-cyan-500' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="sb-card w-full max-w-lg p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              BridgeMatch™ Transparent Score
            </span>
            <h3 className="mt-2 text-xl font-bold">
              {match.provider?.businessName || match.provider?.name} — {match.score}% Match
            </h3>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.label}>
              <div className="mb-1 flex justify-between text-xs font-semibold">
                <span>{r.label}</span>
                <span>
                  {r.val} / {r.max} pts
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className={`h-full rounded-full ${r.color}`} style={{ width: `${Math.round((r.val / r.max) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-xl bg-blue-50/70 p-4 dark:bg-slate-800/70">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
            Plain-English Match Reasons
          </p>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {(match.reasons || []).map((reason, i) => (
              <li key={i} className="flex items-start gap-2">
                <BadgeCheck size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
