import React from 'react';
import { Calendar, RefreshCw, RotateCcw, User, WifiOff } from 'lucide-react';
import { APP_NAME, CYCLE_LENGTH_DAYS, RED_WARNING_DAYS } from '../config/app';
import { resetDemoData, setDemoStartDate, usingDemoMode } from '../services/repository';
import type { CycleInfo } from '../types';
import { addDays, getISTDateString } from '../utils/cycle';
import { formatShortDateIST } from '../utils/format';
import { BottomSheet } from './BottomSheet';

interface MenuSheetProps {
  open: boolean;
  cycleInfo: CycleInfo;
  myName: string | null;
  onChangeName: () => void;
  onClose: () => void;
  reducedMotion?: boolean;
}

export const MenuSheet: React.FC<MenuSheetProps> = ({
  open,
  cycleInfo,
  myName,
  onChangeName,
  onClose,
  reducedMotion = false,
}) => {
  const rowStyle: React.CSSProperties = {
    padding: '12px 14px',
    borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--card-bg)',
    border: '1px solid var(--card-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  };

  return (
    <BottomSheet
      open={open}
      title={APP_NAME}
      subtitle={`10 log · 30 paare · Har ${CYCLE_LENGTH_DAYS} din naya cycle`}
      onClose={onClose}
      reducedMotion={reducedMotion}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Current identity */}
        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <User size={18} color="var(--text-brand)" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Is device par naam</div>
              <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--text-primary)' }}>
                {myName ?? 'Chuna nahi hai'}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              onClose();
              onChangeName();
            }}
            style={{
              minHeight: 40,
              padding: '0 12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--accent-soft)',
              border: '1px solid var(--accent-border)',
              color: 'var(--text-brand)',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            {myName ? 'Naam badlein' : 'Naam chuniye'}
          </button>
        </div>

        {/* Cycle info */}
        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar size={18} color="var(--text-brand)" />
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Cycle shuruat (IST)
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                {formatShortDateIST(cycleInfo.startDate)} · Cycle {cycleInfo.cycleNumber} (Din{' '}
                {cycleInfo.dayInCycle}/{CYCLE_LENGTH_DAYS})
              </div>
            </div>
          </div>
        </div>

        {/* Sync status */}
        <div style={rowStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {usingDemoMode ? (
              <WifiOff size={18} color="var(--warning-text)" />
            ) : (
              <RefreshCw size={18} color="var(--accent-bright)" />
            )}
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Data Sync</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>
                {usingDemoMode
                  ? 'Local Demo Mode (Firebase .env set nahi hai)'
                  : 'Live Firestore connected'}
              </div>
            </div>
          </div>
        </div>

        {/* Demo mode testing helpers */}
        {usingDemoMode && (
          <div
            style={{
              padding: 12,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(4, 28, 19, 0.55)',
              border: '1px dashed var(--card-border-strong)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-brand)' }}>
              Demo Test Shortcuts (sirf local testing)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                onClick={() => {
                  const today = getISTDateString();
                  setDemoStartDate(addDays(today, -(CYCLE_LENGTH_DAYS - RED_WARNING_DAYS)));
                  onClose();
                }}
                style={{
                  minHeight: 40,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--warning-bg)',
                  border: '1px solid var(--warning-border)',
                  color: 'var(--warning-text)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Test 3 din baaki
              </button>
              <button
                onClick={() => {
                  const today = getISTDateString();
                  setDemoStartDate(addDays(today, -CYCLE_LENGTH_DAYS));
                  onClose();
                }}
                style={{
                  minHeight: 40,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--accent-soft)',
                  border: '1px solid var(--accent-border)',
                  color: 'var(--text-brand)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Test Cycle 2
              </button>
              <button
                onClick={() => {
                  const today = getISTDateString();
                  setDemoStartDate(today);
                  onClose();
                }}
                style={{
                  minHeight: 40,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Back to Cycle 1
              </button>
              <button
                onClick={() => {
                  resetDemoData();
                  onClose();
                }}
                style={{
                  minHeight: 40,
                  padding: '0 10px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-secondary)',
                  fontSize: 12,
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 5,
                }}
              >
                <RotateCcw size={13} />
                Reset demo
              </button>
            </div>
          </div>
        )}

        <p style={{ margin: '4px 0 0', fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'center' }}>
          Har cycle me paare 7 se aage rotate hote hain taake kisi ko lagatar 2 cycle ek hi paara na mile.
        </p>
      </div>
    </BottomSheet>
  );
};
