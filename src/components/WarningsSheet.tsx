import React from 'react';
import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import type { DerivedPerson } from '../types';
import { formatPaaraSummaryLabel, formatPercent } from '../utils/format';
import { BottomSheet } from './BottomSheet';

interface WarningsSheetProps {
  open: boolean;
  daysLeft: number;
  warnings: DerivedPerson[];
  onOpenPerson: (personId: string) => void;
  onClose: () => void;
  reducedMotion?: boolean;
}

export const WarningsSheet: React.FC<WarningsSheetProps> = ({
  open,
  daysLeft,
  warnings,
  onOpenPerson,
  onClose,
  reducedMotion = false,
}) => (
  <BottomSheet
    open={open}
    title="Alerts"
    subtitle={
      warnings.length > 0
        ? `Aakhiri ${daysLeft} din baaki — in logon ke paare abhi pooray nahi hue`
        : `Cycle ke ${daysLeft} din baaki hain`
    }
    onClose={onClose}
    reducedMotion={reducedMotion}
  >
    {warnings.length === 0 ? (
      <div
        style={{
          padding: '22px 16px',
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--card-border)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 8,
        }}
      >
        <CheckCircle2 size={32} color="var(--accent-bright)" />
        <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
          Koi red warning nahi hai!
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
          Jab cycle khatam hone mein 3 ya usse kam din bachte hain aur progress 100% na ho, tab yahan dikhta hai.
        </div>
      </div>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {warnings.map((w) => (
          <button
            key={w.person.id}
            onClick={() => {
              onClose();
              onOpenPerson(w.person.id);
            }}
            style={{
              width: '100%',
              padding: '13px 14px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--warning-bg)',
              border: '1px solid var(--warning-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              textAlign: 'left',
              minHeight: 60,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              <AlertTriangle size={20} color="var(--warning-text)" style={{ flexShrink: 0 }} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600, color: '#FFFFFF' }}>
                  {w.person.name} · {formatPercent(w.percent)}
                </div>
                <div style={{ fontSize: 12, color: 'var(--warning-text)' }}>
                  {formatPaaraSummaryLabel(w.paare)} · {w.remainingCount}{' '}
                  {w.remainingCount === 1 ? 'paara' : 'paare'} baaki
                </div>
              </div>
            </div>
            <ChevronRight size={18} color="var(--warning-text)" />
          </button>
        ))}
      </div>
    )}
  </BottomSheet>
);
