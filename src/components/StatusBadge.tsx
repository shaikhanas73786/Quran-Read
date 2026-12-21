import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { formatPercent } from '../utils/format';

interface StatusBadgeProps {
  percent: number;
  isComplete: boolean;
  hasWarning: boolean;
  daysLeft: number;
  remainingCount: number;
  compact?: boolean;
  reducedMotion?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  percent,
  isComplete,
  hasWarning,
  daysLeft,
  remainingCount,
  compact = false,
  reducedMotion = false,
}) => {
  if (isComplete) {
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 10px',
          borderRadius: 'var(--radius-pill)',
          fontSize: 12,
          fontWeight: 600,
          backgroundColor: 'var(--success-bg)',
          border: '1px solid var(--success-border)',
          color: 'var(--success-text)',
          whiteSpace: 'nowrap',
        }}
      >
        <Check size={13} strokeWidth={2.8} />
        Complete ✔
      </span>
    );
  }

  if (hasWarning) {
    const label = compact
      ? `⚠ ${daysLeft} din baaki`
      : `⚠ ${daysLeft} din baaki · ${remainingCount} ${remainingCount === 1 ? 'paara' : 'paare'} abhi baaki`;

    return (
      <span
        className={reducedMotion ? undefined : 'warning-pulse'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '4px 10px',
          borderRadius: 'var(--radius-pill)',
          fontSize: 11.5,
          fontWeight: 600,
          lineHeight: 1.25,
          backgroundColor: 'var(--warning-bg)',
          border: '1px solid var(--warning-border)',
          color: 'var(--warning-text)',
        }}
      >
        <AlertTriangle size={12.5} strokeWidth={2.4} style={{ flexShrink: 0 }} />
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        borderRadius: 'var(--radius-pill)',
        fontSize: 12,
        fontWeight: 600,
        backgroundColor: 'var(--accent-soft)',
        border: '1px solid var(--card-border-strong)',
        color: 'var(--text-brand)',
        whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {formatPercent(percent)}
    </span>
  );
};
