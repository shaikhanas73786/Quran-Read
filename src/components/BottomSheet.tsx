import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { hapticLight } from '../utils/haptics';

interface BottomSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  reducedMotion?: boolean;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  title,
  subtitle,
  onClose,
  reducedMotion = false,
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 70,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'var(--backdrop)',
              backdropFilter: 'blur(3px)',
            }}
          />

          {/* Sheet Panel */}
          <motion.div
            initial={reducedMotion ? { opacity: 1, y: 0 } : { y: '100%' }}
            animate={{ y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0, y: 0 } : { y: '100%' }}
            transition={
              reducedMotion
                ? { duration: 0.05 }
                : { type: 'spring', stiffness: 360, damping: 34, mass: 0.85 }
            }
            style={{
              position: 'relative',
              zIndex: 1,
              width: '100%',
              maxWidth: 'var(--max-width)',
              maxHeight: '88dvh',
              overflowY: 'auto',
              overscrollBehavior: 'contain',
              borderTopLeftRadius: 'var(--radius-xl)',
              borderTopRightRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--sheet-bg)',
              borderTop: '1px solid var(--card-border-strong)',
              borderLeft: '1px solid var(--card-border)',
              borderRight: '1px solid var(--card-border)',
              boxShadow: 'var(--shadow-sheet)',
              padding: '10px 18px calc(22px + var(--safe-bottom))',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* Drag handle bar */}
            <div
              style={{
                width: 40,
                height: 4,
                borderRadius: 99,
                backgroundColor: 'rgba(154, 201, 180, 0.3)',
                margin: '0 auto 2px',
                flexShrink: 0,
              }}
              aria-hidden="true"
            />

            {/* Header row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 18,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    lineHeight: 1.25,
                  }}
                >
                  {title}
                </h2>
                {subtitle && (
                  <p
                    style={{
                      margin: '3px 0 0',
                      fontSize: 12.5,
                      color: 'var(--text-secondary)',
                      lineHeight: 1.35,
                    }}
                  >
                    {subtitle}
                  </p>
                )}
              </div>

              <button
                onClick={() => {
                  void hapticLight();
                  onClose();
                }}
                aria-label="Band karein"
                style={{
                  width: 44,
                  height: 44,
                  marginTop: -6,
                  marginRight: -6,
                  borderRadius: 'var(--radius-pill)',
                  display: 'grid',
                  placeItems: 'center',
                  color: 'var(--text-secondary)',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  flexShrink: 0,
                }}
              >
                <X size={20} />
              </button>
            </div>

            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
