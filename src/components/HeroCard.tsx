import React from 'react';
import { CYCLE_LENGTH_DAYS, TOTAL_PAARE } from '../config/app';
import type { CycleInfo } from '../types';
import { AnimatedNumber } from './AnimatedNumber';
import { OpenBookSvg } from './OpenBookSvg';
import { ProgressBar } from './ProgressBar';

interface HeroCardProps {
  cycleInfo: CycleInfo;
  groupFractionSum: number;
  groupPercent: number;
  dedicationText: string;
  myName: string | null;
  onChangeNameClick: () => void;
  onPickNameClick: () => void;
  reducedMotion?: boolean;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  cycleInfo,
  groupFractionSum,
  groupPercent,
  dedicationText,
  myName,
  onChangeNameClick,
  onPickNameClick,
  reducedMotion = false,
}) => {
  return (
    <section
      aria-label="Cycle summary"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-xl)',
        background:
          'linear-gradient(135deg, var(--hero-start) 0%, var(--hero-mid) 52%, var(--hero-end) 100%)',
        padding: '18px 18px 16px',
        boxShadow: 'var(--shadow-hero)',
        border: '1px solid rgba(190, 255, 224, 0.22)',
        color: '#FFFFFF',
      }}
    >
      {/* Faint decorative open book */}
      <div
        style={{
          position: 'absolute',
          right: -18,
          bottom: -14,
          width: 175,
          height: 118,
          color: '#E9FFF5',
          pointerEvents: 'none',
        }}
      >
        <OpenBookSvg opacity={0.18} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Cycle badge line */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'rgba(4, 28, 19, 0.28)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '0.01em',
            }}
          >
            Cycle {cycleInfo.cycleNumber} · Din {cycleInfo.dayInCycle}/{CYCLE_LENGTH_DAYS} ·{' '}
            {cycleInfo.daysLeft} din baaki
          </span>

          <span
            className="arabic"
            style={{
              fontSize: 18,
              opacity: 0.9,
              lineHeight: 1,
            }}
            aria-hidden="true"
          >
            بِسْمِ اللّٰہِ
          </span>
        </div>

        {/* Dedication line (only when present) */}
        {dedicationText.trim().length > 0 && (
          <p
            style={{
              margin: 0,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'rgba(235, 255, 245, 0.94)',
              lineHeight: 1.4,
            }}
          >
            Is khatm ka sawab: <strong>{dedicationText}</strong>
          </p>
        )}

        {/* Group progress headline */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 10,
            marginTop: 2,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'rgba(230, 255, 243, 0.85)',
              }}
            >
              Kul Progress
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: 700,
                lineHeight: 1.15,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <AnimatedNumber
                value={groupFractionSum}
                decimals={1}
                reducedMotion={reducedMotion}
              />{' '}
              <span style={{ fontSize: 15, fontWeight: 500, opacity: 0.88 }}>
                / {TOTAL_PAARE} paare
              </span>
            </div>
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1,
              fontVariantNumeric: 'tabular-nums',
              textShadow: '0 2px 8px rgba(0, 0, 0, 0.18)',
            }}
          >
            <AnimatedNumber
              value={groupPercent}
              decimals={0}
              suffix="%"
              reducedMotion={reducedMotion}
            />
          </div>
        </div>

        <ProgressBar
          value={groupPercent / 100}
          height={9}
          tone="hero"
          reducedMotion={reducedMotion}
          ariaLabel={`Group progress ${Math.round(groupPercent)} percent`}
        />

        {/* Greeting / identity bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            paddingTop: 4,
          }}
        >
          {myName ? (
            <>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: 'rgba(240, 255, 247, 0.95)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                Assalamu alaikum, <strong>{myName}</strong>
              </span>
              <button
                onClick={onChangeNameClick}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: '6px 12px',
                  minHeight: 34,
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'rgba(4, 28, 19, 0.34)',
                  border: '1px solid rgba(255, 255, 255, 0.24)',
                  color: '#FFFFFF',
                  whiteSpace: 'nowrap',
                }}
              >
                Naam badlein
              </button>
            </>
          ) : (
            <button
              onClick={onPickNameClick}
              style={{
                fontSize: 12.5,
                fontWeight: 600,
                padding: '7px 14px',
                minHeight: 36,
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'rgba(4, 28, 19, 0.38)',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                color: '#FFFFFF',
              }}
            >
              Apna naam chuniye →
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
