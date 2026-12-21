import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { DerivedPerson } from '../types';
import { formatPaaraSummaryLabel, formatPercent } from '../utils/format';
import { hapticLight } from '../utils/haptics';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface PersonCardProps {
  data: DerivedPerson;
  daysLeft: number;
  isMe: boolean;
  onClick: () => void;
  reducedMotion?: boolean;
}

export const PersonCard: React.FC<PersonCardProps> = ({
  data,
  daysLeft,
  isMe,
  onClick,
  reducedMotion = false,
}) => {
  const { person, paare, firstPaara, percent, remainingCount, isComplete, hasWarning } = data;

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
        border: isMe
          ? '1px solid var(--accent-border)'
          : hasWarning
            ? '1px solid var(--warning-border)'
            : '1px solid var(--card-border)',
        boxShadow: 'var(--shadow-card)',
        minHeight: 72,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Circular first-paara badge */}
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
            color: isComplete
              ? 'var(--success-text)'
              : hasWarning
                ? 'var(--warning-text)'
                : 'var(--text-brand)',
            border: isComplete
              ? '2px solid var(--success)'
              : hasWarning
                ? '2px solid var(--warning)'
                : '2px solid var(--accent)',
            backgroundColor: isComplete
              ? 'rgba(46, 204, 138, 0.12)'
              : hasWarning
                ? 'rgba(229, 72, 77, 0.12)'
                : 'rgba(46, 204, 138, 0.08)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {firstPaara}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 15.5,
                fontWeight: 600,
                color: 'var(--text-primary)',
                lineHeight: 1.25,
              }}
            >
              {person.name}
            </span>
            {isMe && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  padding: '2px 7px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-text-dark)',
                }}
              >
                Aap
              </span>
            )}
          </div>
          <div
            style={{
              fontSize: 12.5,
              color: 'var(--text-secondary)',
              marginTop: 2,
              lineHeight: 1.3,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatPaaraSummaryLabel(paare)} · {formatPercent(percent)}
          </div>
        </div>

        <ChevronRight
          size={18}
          color="var(--text-muted)"
          style={{ flexShrink: 0 }}
          aria-hidden="true"
        />
      </div>

      <ProgressBar
        value={percent / 100}
        height={7}
        tone={hasWarning ? 'warning' : 'accent'}
        reducedMotion={reducedMotion}
        ariaLabel={`${person.name} progress ${Math.round(percent)} percent`}
      />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
          {person.paaraCount} {person.paaraCount === 1 ? 'paara' : 'paare'}
        </span>
        <StatusBadge
          percent={percent}
          isComplete={isComplete}
          hasWarning={hasWarning}
          daysLeft={daysLeft}
          remainingCount={remainingCount}
          reducedMotion={reducedMotion}
        />
      </div>
    </motion.button>
  );
};
