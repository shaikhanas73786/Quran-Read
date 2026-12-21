import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, UserCheck } from 'lucide-react';
import type { DerivedPerson, PaaraStatus } from '../types';
import { formatPaaraSummaryLabel } from '../utils/format';
import { hapticLight, hapticMedium } from '../utils/haptics';
import { AnimatedNumber } from './AnimatedNumber';
import { PaaraCard } from './PaaraCard';
import { ProgressBar } from './ProgressBar';
import { StatusBadge } from './StatusBadge';

interface PersonViewProps {
  data: DerivedPerson;
  cycleNumber: number;
  daysLeft: number;
  isMe: boolean;
  showBackButton?: boolean;
  onBack: () => void;
  onClaimIdentity: () => void;
  onChangeName?: () => void;
  onSelectPaara: (status: PaaraStatus) => void;
  reducedMotion?: boolean;
}

export const PersonView: React.FC<PersonViewProps> = ({
  data,
  cycleNumber,
  daysLeft,
  isMe,
  showBackButton = true,
  onBack,
  onClaimIdentity,
  onChangeName,
  onSelectPaara,
  reducedMotion = false,
}) => {
  const { person, paare, paareStatuses, percent, remainingCount, isComplete, hasWarning } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {showBackButton && (
        <button
          onClick={() => {
            void hapticLight();
            onBack();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            alignSelf: 'flex-start',
            minHeight: 40,
            padding: '0 12px 0 8px',
            borderRadius: 'var(--radius-pill)',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            color: 'var(--text-brand)',
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} />
          Wapas sab log
        </button>
      )}

      {/* Summary card */}
      <section
        style={{
          padding: 16,
          borderRadius: 'var(--radius-xl)',
          background:
            'linear-gradient(155deg, rgba(16, 70, 51, 0.96) 0%, rgba(10, 49, 35, 0.98) 100%)',
          border: hasWarning
            ? '1px solid var(--warning-border)'
            : isComplete
              ? '1px solid var(--success-border)'
              : '1px solid var(--card-border-strong)',
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: 21, fontWeight: 700, color: 'var(--text-primary)' }}>
                {person.name}
              </h2>
              {isMe && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text-dark)',
                  }}
                >
                  <Check size={11} strokeWidth={3} />
                  Aap
                </span>
              )}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Cycle {cycleNumber} · {formatPaaraSummaryLabel(paare)} ({person.paaraCount})
            </div>
          </div>

          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              color: isComplete ? 'var(--success-text)' : 'var(--text-brand)',
              fontVariantNumeric: 'tabular-nums',
              lineHeight: 1,
            }}
          >
            <AnimatedNumber value={percent} suffix="%" reducedMotion={reducedMotion} />
          </div>
        </div>

        <ProgressBar
          value={percent / 100}
          height={9}
          tone={hasWarning ? 'warning' : 'accent'}
          reducedMotion={reducedMotion}
          ariaLabel={`${person.name} overall progress ${Math.round(percent)} percent`}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <StatusBadge
            percent={percent}
            isComplete={isComplete}
            hasWarning={hasWarning}
            daysLeft={daysLeft}
            remainingCount={remainingCount}
            reducedMotion={reducedMotion}
          />

          {!isMe ? (
            <motion.button
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              onClick={() => {
                void hapticMedium();
                onClaimIdentity();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                minHeight: 40,
                padding: '0 13px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                color: 'var(--text-brand)',
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              <UserCheck size={15} />
              Yeh mera naam hai
            </motion.button>
          ) : (
            onChangeName && (
              <button
                onClick={onChangeName}
                style={{
                  minHeight: 36,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Naam badlein
              </button>
            )
          )}
        </div>
      </section>

      {/* Paare list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {paareStatuses.map((status) => (
          <PaaraCard
            key={status.paara}
            status={status}
            onClick={() => onSelectPaara(status)}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </div>
  );
};
