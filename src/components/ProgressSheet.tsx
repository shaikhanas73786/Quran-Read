import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Edit3, Minus, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  MAX_RUKU_COUNT,
  MIN_RUKU_COUNT,
  QUICK_FRACTIONS,
  SAVE_DEBOUNCE_MS,
} from '../config/app';
import type { PaaraStatus } from '../types';
import { computeFractionFromRuku, computeQuickRuku } from '../utils/cycle';
import { formatPercent } from '../utils/format';
import { hapticLight, hapticMedium } from '../utils/haptics';
import type { SaveResult } from '../hooks/useAppData';
import { BottomSheet } from './BottomSheet';
import { ConfirmDialog } from './ConfirmDialog';
import { ProgressBar } from './ProgressBar';

interface ProgressSheetProps {
  open: boolean;
  status: PaaraStatus | null;
  onClose: () => void;
  onSaveProgress: (paara: number, fraction: number, doneRuku: number | null) => Promise<SaveResult>;
  onSaveRukuCount: (paara: number, count: number) => Promise<SaveResult>;
  onErrorToast: (msg: string, retry?: () => void) => void;
  reducedMotion?: boolean;
}

export const ProgressSheet: React.FC<ProgressSheetProps> = ({
  open,
  status,
  onClose,
  onSaveProgress,
  onSaveRukuCount,
  onErrorToast,
  reducedMotion = false,
}) => {
  const [setupMode, setSetupMode] = useState(false);
  const [skippedSetup, setSkippedSetup] = useState(false);
  const [rukuCountInput, setRukuCountInput] = useState('');
  const [rukuCountError, setRukuCountError] = useState<string | null>(null);
  const [confirmEditOpen, setConfirmEditOpen] = useState(false);

  const [doneInput, setDoneInput] = useState('0');
  const [doneError, setDoneError] = useState<string | null>(null);
  const [savedIndicator, setSavedIndicator] = useState(false);

  const debounceRef = useRef<number | null>(null);
  const pendingSaveRef = useRef<{ paara: number; done: number; total: number } | null>(null);
  const skipNextBlurRef = useRef(false);
  const savedTimerRef = useRef<number | null>(null);
  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const lastOpenedPaaraRef = useRef<number | null>(null);
  const doneInputRef = useRef<HTMLInputElement | null>(null);

  const clearDebounce = () => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    pendingSaveRef.current = null;
  };

  const stopHold = () => {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  const flashSaved = useCallback(() => {
    setSavedIndicator(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => setSavedIndicator(false), 1800);
  }, []);

  // Sync local input state when sheet opens for a paara
  useEffect(() => {
    if (!open || !status) {
      clearDebounce();
      stopHold();
      lastOpenedPaaraRef.current = null;
      return;
    }

    if (lastOpenedPaaraRef.current !== status.paara) {
      lastOpenedPaaraRef.current = status.paara;
      setSkippedSetup(false);
      setSetupMode(false);
      setRukuCountError(null);
      setDoneError(null);
      setSavedIndicator(false);
      setRukuCountInput(status.rukuCount !== null ? String(status.rukuCount) : '');

      if (status.rukuCount !== null) {
        const initialDone =
          status.doneRuku !== null
            ? Math.max(0, Math.min(status.rukuCount, status.doneRuku))
            : Math.round(status.rukuCount * status.fraction);
        setDoneInput(String(initialDone));
      } else {
        setDoneInput('0');
      }
    }
  }, [open, status]);

  useEffect(() => {
    return () => {
      clearDebounce();
      stopHold();
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    };
  }, []);

  const commitDoneRuku = useCallback(
    async (paara: number, doneVal: number, totalRuku: number) => {
      const fraction = computeFractionFromRuku(doneVal, totalRuku);
      const res = await onSaveProgress(paara, fraction, doneVal);
      if (res.ok) {
        flashSaved();
      } else {
        onErrorToast(res.error || 'Progress save nahi ho paya', () => {
          void commitDoneRuku(paara, doneVal, totalRuku);
        });
      }
    },
    [onSaveProgress, flashSaved, onErrorToast],
  );

  const validateAndParseDone = (raw: string, maxRuku: number): number | null => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      setDoneError(`0 se ${maxRuku} ke beech number bharein`);
      return null;
    }
    const num = Number(trimmed);
    if (!Number.isFinite(num) || !Number.isInteger(num)) {
      setDoneError('Sirf poora number (whole number) bharein');
      return null;
    }
    if (num < 0 || num > maxRuku) {
      setDoneError(`0 se ${maxRuku} ke beech hona chahiye`);
      return null;
    }
    setDoneError(null);
    return num;
  };

  const handleDoneInputChange = (raw: string) => {
    if (!status || status.rukuCount === null) return;
    setDoneInput(raw);
    setSavedIndicator(false);
    clearDebounce();

    const parsed = validateAndParseDone(raw, status.rukuCount);
    if (parsed === null) return;

    const total = status.rukuCount;
    const paara = status.paara;
    pendingSaveRef.current = { paara, done: parsed, total };
    debounceRef.current = window.setTimeout(() => {
      pendingSaveRef.current = null;
      void commitDoneRuku(paara, parsed, total);
    }, SAVE_DEBOUNCE_MS);
  };

  const handleDoneBlur = () => {
    if (skipNextBlurRef.current) {
      skipNextBlurRef.current = false;
      return;
    }
    if (!status || status.rukuCount === null) return;
    clearDebounce();
    const parsed = validateAndParseDone(doneInput, status.rukuCount);
    if (parsed !== null) {
      void commitDoneRuku(status.paara, parsed, status.rukuCount);
    }
  };

  const stepDone = useCallback(
    (delta: number) => {
      if (!status || status.rukuCount === null) return;
      const total = status.rukuCount;
      setDoneInput((prev) => {
        const current = Number.isInteger(Number(prev)) && prev.trim() !== '' ? Number(prev) : 0;
        const next = Math.max(0, Math.min(total, current + delta));
        setDoneError(null);
        clearDebounce();
        pendingSaveRef.current = { paara: status.paara, done: next, total };
        debounceRef.current = window.setTimeout(() => {
          pendingSaveRef.current = null;
          void commitDoneRuku(status.paara, next, total);
        }, SAVE_DEBOUNCE_MS);
        return String(next);
      });
      void hapticLight();
    },
    [status, commitDoneRuku],
  );

  const startHold = (delta: number) => {
    stopHold();
    stepDone(delta);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        stepDone(delta);
      }, 95);
    }, 360);
  };

  const handleQuickFraction = async (fraction: number) => {
    if (!status) return;
    clearDebounce();
    void hapticMedium();

    if (status.rukuCount !== null) {
      const targetRuku = computeQuickRuku(status.rukuCount, fraction);
      setDoneInput(String(targetRuku));
      setDoneError(null);
      await commitDoneRuku(status.paara, targetRuku, status.rukuCount);
    } else {
      const res = await onSaveProgress(status.paara, fraction, null);
      if (res.ok) {
        flashSaved();
      } else {
        onErrorToast(res.error || 'Progress save nahi ho paya', () => {
          void handleQuickFraction(fraction);
        });
      }
    }
  };

  const handleSaveRukuCount = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!status) return;
    const trimmed = rukuCountInput.trim();
    const num = Number(trimmed);
    if (trimmed === '' || !Number.isInteger(num) || num < MIN_RUKU_COUNT || num > MAX_RUKU_COUNT) {
      setRukuCountError(`${MIN_RUKU_COUNT} se ${MAX_RUKU_COUNT} ke beech poora number bharein`);
      return;
    }

    setRukuCountError(null);
    void hapticMedium();
    const res = await onSaveRukuCount(status.paara, num);
    if (res.ok) {
      // Clamp displayed doneInput if previously set
      const prevDone = status.doneRuku;
      const nextDone =
        prevDone !== null
          ? Math.max(0, Math.min(num, prevDone))
          : Math.round(num * status.fraction);
      setDoneInput(String(nextDone));
      setSetupMode(false);
      setSkippedSetup(false);
      flashSaved();
    } else {
      onErrorToast(res.error || 'Ruku count save nahi ho paya', () => {
        void handleSaveRukuCount();
      });
    }
  };

  const scrollInputIntoView = (el: HTMLInputElement | null) => {
    if (!el) return;
    window.setTimeout(() => {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }, 180);
  };

  if (!status) return null;

  const needsInitialRukuSetup = status.rukuCount === null && !skippedSetup;
  const showRukuCountForm = needsInitialRukuSetup || setupMode;
  const currentTotal = status.rukuCount;

  const previewFraction =
    currentTotal !== null
      ? Number.isInteger(Number(doneInput)) &&
        doneInput.trim() !== '' &&
        Number(doneInput) >= 0 &&
        Number(doneInput) <= currentTotal
        ? computeFractionFromRuku(Number(doneInput), currentTotal)
        : status.fraction
      : status.fraction;

  return (
    <>
      <BottomSheet
        open={open}
        title={`Paara ${status.paara}`}
        subtitle={
          currentTotal !== null
            ? `Kul ${currentTotal} ruku · ${formatPercent(previewFraction * 100)} complete`
            : 'Ruku count abhi set nahi hai'
        }
        onClose={() => {
          const pending = pendingSaveRef.current;
          clearDebounce();
          stopHold();
          if (pending) {
            void commitDoneRuku(pending.paara, pending.done, pending.total);
          }
          onClose();
        }}
        reducedMotion={reducedMotion}
      >
        {/* Live progress preview bar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <ProgressBar
            value={previewFraction}
            height={9}
            reducedMotion={reducedMotion}
            ariaLabel={`Paara ${status.paara} progress`}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: 20,
              fontSize: 12,
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatPercent(previewFraction * 100)}
            </span>
            {savedIndicator && (
              <motion.span
                initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  color: 'var(--success-text)',
                  fontWeight: 600,
                }}
              >
                <Check size={13} strokeWidth={2.8} />
                Saved ✓
              </motion.span>
            )}
          </div>
        </div>

        {/* Ruku total setup / edit form */}
        {showRukuCountForm ? (
          <form
            onSubmit={(e) => void handleSaveRukuCount(e)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: 14,
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--card-bg)',
              border: '1px solid var(--card-border-strong)',
            }}
          >
            <label
              htmlFor="ruku-count-input"
              style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}
            >
              Is paare me kitne ruku hain?
            </label>
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
              Mushaf me{' '}
              <span
                className="arabic"
                style={{
                  fontSize: 19,
                  color: 'var(--text-brand)',
                  padding: '0 2px',
                  verticalAlign: 'middle',
                }}
              >
                ع
              </span>{' '}
              ke nishan gin kar bharein ({MIN_RUKU_COUNT}-{MAX_RUKU_COUNT}).
            </p>
            <input
              id="ruku-count-input"
              type="number"
              inputMode="numeric"
              min={MIN_RUKU_COUNT}
              max={MAX_RUKU_COUNT}
              placeholder="Maslan: 16"
              value={rukuCountInput}
              onFocus={(e) => {
                e.currentTarget.select();
                scrollInputIntoView(e.currentTarget);
              }}
              onChange={(e) => {
                setRukuCountInput(e.target.value);
                if (rukuCountError) setRukuCountError(null);
              }}
              style={{
                width: '100%',
                minHeight: 50,
                padding: '0 14px',
                fontSize: 18,
                fontWeight: 600,
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--input-bg)',
                border: rukuCountError
                  ? '1.5px solid var(--warning)'
                  : '1.5px solid var(--input-border)',
                color: 'var(--text-primary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            />
            {rukuCountError && (
              <span style={{ fontSize: 12.5, color: 'var(--warning-text)', fontWeight: 500 }}>
                {rukuCountError}
              </span>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  minHeight: 46,
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--accent-bright), var(--accent))',
                  color: 'var(--accent-text-dark)',
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                Ruku count save karein
              </button>
              <button
                type="button"
                onClick={() => {
                  if (setupMode) {
                    setSetupMode(false);
                    setRukuCountError(null);
                  } else {
                    setSkippedSetup(true);
                    setRukuCountError(null);
                  }
                }}
                style={{
                  minHeight: 46,
                  padding: '0 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-secondary)',
                  fontSize: 13.5,
                  fontWeight: 600,
                }}
              >
                {setupMode ? 'Cancel' : 'Skip'}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Numeric ruku input (shown when rukuCount is known) */}
            {currentTotal !== null && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: 14,
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--card-bg)',
                  border: '1px solid var(--card-border)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <label
                    htmlFor="done-ruku-input"
                    style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--text-primary)' }}
                  >
                    Kitne ruku padh liye?
                  </label>
                  <button
                    type="button"
                    onClick={() => setConfirmEditOpen(true)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--text-brand)',
                      minHeight: 36,
                      padding: '0 8px',
                      borderRadius: 8,
                    }}
                  >
                    <Edit3 size={13} />
                    Total ({currentTotal}) badlein
                  </button>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                    aria-label="Ek ruku kam karein"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      startHold(-1);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        stepDone(-1);
                      }
                    }}
                    onPointerUp={stopHold}
                    onPointerLeave={stopHold}
                    onPointerCancel={stopHold}
                    onContextMenu={(e) => e.preventDefault()}
                    style={{
                      width: 52,
                      height: 52,
                      flexShrink: 0,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--input-bg)',
                      border: '1px solid var(--card-border-strong)',
                      display: 'grid',
                      placeItems: 'center',
                      color: 'var(--text-brand)',
                      userSelect: 'none',
                    }}
                  >
                    <Minus size={22} strokeWidth={2.5} />
                  </motion.button>

                  <input
                    ref={doneInputRef}
                    id="done-ruku-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={currentTotal}
                    value={doneInput}
                    onFocus={(e) => {
                      e.currentTarget.select();
                      scrollInputIntoView(e.currentTarget);
                    }}
                    onChange={(e) => handleDoneInputChange(e.target.value)}
                    onBlur={handleDoneBlur}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      height: 52,
                      textAlign: 'center',
                      fontSize: 22,
                      fontWeight: 700,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--input-bg)',
                      border: doneError
                        ? '1.5px solid var(--warning)'
                        : '1.5px solid var(--input-border)',
                      color: 'var(--text-primary)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  />

                  <motion.button
                    type="button"
                    whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                    aria-label="Ek ruku badhayein"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      startHold(1);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        stepDone(1);
                      }
                    }}
                    onPointerUp={stopHold}
                    onPointerLeave={stopHold}
                    onPointerCancel={stopHold}
                    onContextMenu={(e) => e.preventDefault()}
                    style={{
                      width: 52,
                      height: 52,
                      flexShrink: 0,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--input-bg)',
                      border: '1px solid var(--card-border-strong)',
                      display: 'grid',
                      placeItems: 'center',
                      color: 'var(--text-brand)',
                      userSelect: 'none',
                    }}
                  >
                    <Plus size={22} strokeWidth={2.5} />
                  </motion.button>
                </div>

                {doneError ? (
                  <span style={{ fontSize: 12.5, color: 'var(--warning-text)', fontWeight: 500 }}>
                    {doneError}
                  </span>
                ) : (
                  <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                    0 se {currentTotal} tak · Press & hold se tezi se badhta hai
                  </span>
                )}
              </div>
            )}

            {/* Quick action buttons (work both with and without rukuCount) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Quick update
                </span>
                {currentTotal === null && (
                  <button
                    type="button"
                    onClick={() => setSkippedSetup(false)}
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'var(--text-brand)',
                      minHeight: 32,
                      padding: '0 6px',
                    }}
                  >
                    + Ruku count set karein
                  </button>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 8,
                }}
              >
                {QUICK_FRACTIONS.map((q) => {
                  const isCompleteBtn = q.fraction === 1;
                  const targetRuku =
                    currentTotal !== null ? computeQuickRuku(currentTotal, q.fraction) : null;
                  const isSelected = Math.abs(previewFraction - q.fraction) < 0.015;

                  return (
                    <motion.button
                      key={q.key}
                      type="button"
                      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                      onPointerDown={() => {
                        skipNextBlurRef.current = true;
                      }}
                      onPointerLeave={() => {
                        skipNextBlurRef.current = false;
                      }}
                      onPointerCancel={() => {
                        skipNextBlurRef.current = false;
                      }}
                      onClick={() => {
                        skipNextBlurRef.current = false;
                        void handleQuickFraction(q.fraction);
                      }}
                      style={{
                        gridColumn: isCompleteBtn ? '1 / -1' : undefined,
                        minHeight: 46,
                        padding: '0 14px',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: isCompleteBtn ? 'center' : 'space-between',
                        gap: 8,
                        fontSize: 13.5,
                        fontWeight: isCompleteBtn ? 700 : 600,
                        backgroundColor: isCompleteBtn
                          ? 'var(--accent)'
                          : isSelected
                            ? 'var(--accent-soft)'
                            : 'var(--card-bg)',
                        color: isCompleteBtn
                          ? 'var(--accent-text-dark)'
                          : isSelected
                            ? 'var(--text-brand)'
                            : 'var(--text-primary)',
                        border: isCompleteBtn
                          ? '1px solid var(--accent-bright)'
                          : isSelected
                            ? '1px solid var(--accent-border)'
                            : '1px solid var(--card-border)',
                      }}
                    >
                      <span>{q.label}</span>
                      {!isCompleteBtn && targetRuku !== null && (
                        <span
                          style={{
                            fontSize: 11.5,
                            color: isSelected ? 'var(--text-brand)' : 'var(--text-muted)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {targetRuku} ruku
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </BottomSheet>

      <ConfirmDialog
        open={confirmEditOpen}
        title="Ruku count badlein?"
        message={`Paara ${status.paara} ka total ruku count (${status.rukuCount}) sab logon ke liye badal jayega. Purane ruku numbers clamp aur recalculate ho jayenge.`}
        confirmLabel="Haan, edit karein"
        cancelLabel="Cancel"
        reducedMotion={reducedMotion}
        onCancel={() => setConfirmEditOpen(false)}
        onConfirm={() => {
          setConfirmEditOpen(false);
          setRukuCountInput(status.rukuCount !== null ? String(status.rukuCount) : '');
          setSetupMode(true);
        }}
      />
    </>
  );
};
