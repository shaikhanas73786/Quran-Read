import React from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronRight } from 'lucide-react';
import type { PaaraStatus } from '../types';
import { formatPercent, getQuickStatusLabel } from '../utils/format';
import { hapticLight } from '../utils/haptics';
import { ProgressBar } from './ProgressBar';

interface PaaraCardProps {
  status: PaaraStatus;
  onClick: () => void;
  reducedMotion?: boolean;
}

export const PaaraCard: React.FC<PaaraCardProps> = ({
  status,
  onClick,
  reducedMotion = false,
}) => {
  const { paara, rukuCount, doneRuku, fraction, isComplete } = status;

  let subtitle: string;
  if (rukuCount !== null) {
    const shownDone = doneRuku ?? Math.round(rukuCount * fraction);
    subtitle = `Ruku ${shownDone} / ${rukuCount} · ${formatPercent(fraction * 100)}`;
  } else if (fraction > 0) {
    subtitle = `${getQuickStatusLabel(fraction) ?? formatPercent(fraction * 100)} · Ruku count baki`;
  } else {
    subtitle = 'Shuru nahi · Tap karke update karein';
  }

  return (
    <motion.button
      whileTap={reducedMotion ? undefined : { scale: 0.97 }}
      onClick={() => {
        void hapticLight();
        onClick();
      }}
      style={{
        width: '100%',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        padding: '14px 14px 13px',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--card-bg)',
        border: isComplete
          ? '1px solid var(--success-border)'
          : '1px solid var(--card-border)',
        boxShadow: 'var(--shadow-card)',
        minHeight: 72,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          aria-hidden="true"
          style={{
            width: 46,
            height: 46,
            flexShrink: 0,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            fontSize: 16,
            fontWeight: 700,
            color: isComplete ? 'var(--success-text)' : 'var(--text-brand)',
            border: isComplete ? '2px solid var(--success)' : '2px solid var(--accent)',
            backgroundColor: isComplete ? 'rgba(46, 204, 138, 0.14)' : 'rgba(46, 204, 138, 0.08)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {paara}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--text-primary)' }}>
              Paara {paara}
            </span>
            {isComplete && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--success-bg)',
                  color: 'var(--success-text)',
                }}
              >
                <Check size={12} strokeWidth={2.8} />
                Done
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              marginTop: 2,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {subtitle}
          </div>
        </div>

        <ChevronRight size={18} color="var(--text-muted)" aria-hidden="true" />
      </div>

      <ProgressBar
        value={fraction}
        height={7}
        tone="accent"
        reducedMotion={reducedMotion}
        ariaLabel={`Paara ${paara} progress ${Math.round(fraction * 100)} percent`}
      />
    </motion.button>
  );
};
