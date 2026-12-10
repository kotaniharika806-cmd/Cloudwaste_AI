// ============================================================
// CloudWaste AI — Reusable UI Components
// ============================================================

import React from 'react';
import { getStatusColors, getProviderColors, getWasteScoreColor } from '@/utils/formatters';
import type { WasteStatus, Provider } from '@/types';

// ─── Status Badge ──────────────────────────────────────────────
interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colors = getStatusColors(status);
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center font-semibold rounded-full border ${colors.bg} ${colors.text} ${colors.border} ${sizeClass}`}>
      {status}
    </span>
  );
}

// ─── Provider Badge ────────────────────────────────────────────
interface ProviderBadgeProps {
  provider: Provider;
  size?: 'sm' | 'md';
}

export function ProviderBadge({ provider, size = 'md' }: ProviderBadgeProps) {
  const colors = getProviderColors(provider);
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span className={`inline-flex items-center font-bold rounded-full ${colors.bg} ${colors.text} ${sizeClass}`}>
      {provider}
    </span>
  );
}

// ─── Waste Score Badge ─────────────────────────────────────────
interface WasteScoreBadgeProps {
  score: number;
  showLabel?: boolean;
}

export function WasteScoreBadge({ score, showLabel = false }: WasteScoreBadgeProps) {
  const color = getWasteScoreColor(score);
  const bg = score >= 81 ? 'bg-red-50' : score >= 61 ? 'bg-orange-50' : score >= 31 ? 'bg-yellow-50' : 'bg-green-50';
  return (
    <span className={`inline-flex items-center gap-1 font-bold text-sm rounded-lg px-2 py-0.5 ${bg} ${color}`}>
      {score}
      {showLabel && <span className="font-normal text-xs opacity-80">/100</span>}
    </span>
  );
}

// ─── Waste Score Ring ──────────────────────────────────────────
interface WasteScoreRingProps {
  score: number;
  size?: number;
}

export function WasteScoreRing({ score, size = 80 }: WasteScoreRingProps) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const color = score >= 81 ? '#ef4444' : score >= 61 ? '#f97316' : score >= 31 ? '#eab308' : '#22c55e';
  const status: WasteStatus = score >= 81 ? 'Critical Waste' : score >= 61 ? 'High Waste' : score >= 31 ? 'Underutilized' : 'Efficient';

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="6"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold leading-none" style={{ color }}>{score}</span>
          <span className="text-xs text-slate-400 leading-none">/100</span>
        </div>
      </div>
      <StatusBadge status={status} size="sm" />
    </div>
  );
}

// ─── Metric Card ────────────────────────────────────────────────
interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: React.ReactNode;
  color?: 'blue' | 'red' | 'green' | 'orange' | 'purple';
  trend?: 'up' | 'down' | 'neutral';
  onClick?: () => void;
}

export function MetricCard({ label, value, subtext, icon, color = 'blue', trend, onClick }: MetricCardProps) {
  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-100' },
    red: { bg: 'bg-red-50', text: 'text-red-600', iconBg: 'bg-red-100' },
    green: { bg: 'bg-green-50', text: 'text-green-600', iconBg: 'bg-green-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', iconBg: 'bg-orange-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', iconBg: 'bg-purple-100' },
  };
  const c = colorMap[color];

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm ${onClick ? 'cursor-pointer hover:shadow-md hover:border-slate-300 transition-all' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">{label}</div>
          <div className={`text-2xl font-bold ${c.text} leading-none mb-1`}>{value}</div>
          {subtext && <div className="text-xs text-slate-500">{subtext}</div>}
        </div>
        {icon && (
          <div className={`w-10 h-10 rounded-lg ${c.iconBg} flex items-center justify-center flex-shrink-0`}>
            <div className={c.text}>{icon}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Section Header ────────────────────────────────────────────
interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ title, subtitle, action }: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-4">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ─── Empty State ────────────────────────────────────────────────
interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      {icon && <div className="text-slate-300 mb-3">{icon}</div>}
      <h3 className="text-base font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>
      {action}
    </div>
  );
}

// ─── Loading Spinner ───────────────────────────────────────────
export function LoadingSpinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className={`${sizes[size]} border-2 border-slate-200 border-t-blue-600 rounded-full animate-spin`} />
  );
}

// ─── Progress Bar ──────────────────────────────────────────────
interface ProgressBarProps {
  value: number; // 0-100
  color?: string;
  height?: string;
  label?: string;
  showValue?: boolean;
}

export function ProgressBar({ value, color = 'bg-blue-500', height = 'h-2', label, showValue = false }: ProgressBarProps) {
  const displayColor = value >= 81 ? 'bg-red-500' : value >= 61 ? 'bg-orange-500' : value >= 31 ? 'bg-yellow-500' : color;
  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-slate-600">{label}</span>}
          {showValue && <span className="text-xs font-semibold text-slate-700">{value}%</span>}
        </div>
      )}
      <div className={`w-full bg-slate-100 rounded-full ${height} overflow-hidden`}>
        <div
          className={`${displayColor} ${height} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, value)}%` }}
        />
      </div>
    </div>
  );
}

// ─── Animated Counter ──────────────────────────────────────────
interface AnimatedCounterProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  formatFn?: (val: number) => string;
}

export function AnimatedCounter({ end, duration = 1200, prefix = '', suffix = '', className = '', formatFn }: AnimatedCounterProps) {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    let startTime: number | null = null;
    const startVal = 0;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setCount(Math.floor(startVal + (end - startVal) * eased));
      if (progress < 1) requestAnimationFrame(step);
      else setCount(end);
    };
    requestAnimationFrame(step);
  }, [end, duration]);

  const displayVal = formatFn ? formatFn(count) : count.toLocaleString('en-IN');
  return <span className={className}>{prefix}{displayVal}{suffix}</span>;
}

// ─── Performance Impact Badge ──────────────────────────────────
export function ImpactBadge({ impact }: { impact: string }) {
  const colors = {
    Low: 'bg-green-100 text-green-700 border-green-200',
    Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    High: 'bg-red-100 text-red-700 border-red-200',
  };
  const c = colors[impact as keyof typeof colors] ?? 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full border ${c}`}>
      {impact} Impact
    </span>
  );
}

// ─── Disclaimer Banner ─────────────────────────────────────────
export function DemoBanner({ message }: { message?: string }) {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-amber-800 text-sm">
      <span className="font-semibold">⚠️ Demo Only</span>
      <span className="text-amber-700">{message ?? 'No real cloud changes were made. All data is simulated.'}</span>
    </div>
  );
}

// ─── Card wrapper ──────────────────────────────────────────────
export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
