import React from 'react';
import { motion } from 'framer-motion';

interface ProgressBarProps {
  /** 0..1 fraction */
  value: number;
  height?: number;
  tone?: 'accent' | 'warning' | 'hero';
  reducedMotion?: boolean;
  ariaLabel?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  height = 8,
  tone = 'accent',
  reducedMotion = false,
  ariaLabel,
}) => {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));

  const fillStyle: React.CSSProperties =
    tone === 'warning'
      ? { background: 'linear-gradient(90deg, #E5484D 0%, #FF787C 100%)' }
      : tone === 'hero'
        ? { background: 'linear-gradient(90deg, #C7FDE5 0%, #FFFFFF 100%)' }
        : { background: 'linear-gradient(90deg, #1EBA76 0%, #48E5A2 100%)' };

  const trackBg =
    tone === 'hero' ? 'rgba(4, 28, 19, 0.34)' : 'var(--track-bg)';

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      style={{
        width: '100%',
        height,
        borderRadius: 'var(--radius-pill)',
        backgroundColor: trackBg,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <motion.div
        initial={false}
        animate={{ scaleX: clamped }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
        }
        style={{
          ...fillStyle,
          width: '100%',
          height: '100%',
          borderRadius: 'var(--radius-pill)',
          transformOrigin: 'left center',
          willChange: 'transform',
        }}
      />
    </div>
  );
};
