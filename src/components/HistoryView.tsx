import React from 'react';
import { History } from 'lucide-react';
import { TOTAL_PAARE } from '../config/app';
import type { DerivedPerson } from '../types';
import { formatPaaraList, formatPaaraSum, formatPercent } from '../utils/format';
import { ProgressBar } from './ProgressBar';

export interface PastCycleEntry {
  cycle: number;
  people: DerivedPerson[];
  groupFractionSum: number;
  groupPercent: number;
}

interface HistoryViewProps {
  pastCycles: PastCycleEntry[];
  reducedMotion?: boolean;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  pastCycles,
  reducedMotion = false,
}) => {
  if (pastCycles.length === 0) {
    return (
      <div
        style={{
          padding: '28px 18px',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--card-border)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            backgroundColor: 'var(--accent-soft)',
            display: 'grid',
            placeItems: 'center',
            color: 'var(--text-brand)',
          }}
        >
          <History size={24} />
        </div>
        <div style={{ fontSize: 15.5, fontWeight: 600, color: 'var(--text-primary)' }}>
          Abhi yeh pehla cycle chal raha hai
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', maxWidth: 280, lineHeight: 1.45 }}>
          12 din poore hone ke baad har pichle cycle ka record yahan mehfooz rahega.
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {pastCycles.map((entry) => (
        <section
          key={entry.cycle}
          style={{
            padding: 15,
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                Cycle {entry.cycle}
              </h3>
              <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {formatPaaraSum(entry.groupFractionSum)} / {TOTAL_PAARE} paare
              </span>
            </div>
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor:
                  entry.groupPercent >= 99.9 ? 'var(--success-bg)' : 'var(--accent-soft)',
                color: entry.groupPercent >= 99.9 ? 'var(--success-text)' : 'var(--text-brand)',
                fontSize: 12.5,
                fontWeight: 700,
              }}
            >
              {formatPercent(entry.groupPercent)}
            </span>
          </div>

          <ProgressBar
            value={entry.groupPercent / 100}
            height={7}
            reducedMotion={reducedMotion}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {entry.people.map((p) => (
              <div
                key={p.person.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'rgba(4, 28, 19, 0.35)',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                    {p.person.name}
                  </span>{' '}
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    ({formatPaaraList(p.paare)})
                  </span>
                </div>
                <span
                  style={{
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: p.isComplete ? 'var(--success-text)' : 'var(--text-secondary)',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {p.isComplete ? '100% ✔' : formatPercent(p.percent)}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
