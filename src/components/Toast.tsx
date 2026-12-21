import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  reducedMotion?: boolean;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss, reducedMotion = false }) => {
  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 'calc(18px + var(--safe-bottom))',
        display: 'flex',
        justifyContent: 'center',
        padding: '0 16px',
        pointerEvents: 'none',
        zIndex: 90,
      }}
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              maxWidth: 460,
              padding: '11px 15px',
              borderRadius: 'var(--radius-md)',
              backgroundColor:
                toast.type === 'error'
                  ? '#44171A'
                  : toast.type === 'success'
                    ? '#0E4833'
                    : '#0D3B2B',
              border:
                toast.type === 'error'
                  ? '1px solid var(--warning-border)'
                  : '1px solid var(--accent-border)',
              color: '#FFFFFF',
              fontSize: 13,
              fontWeight: 500,
              boxShadow: '0 10px 28px rgba(0, 0, 0, 0.4)',
            }}
          >
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                onClick={() => {
                  toast.onAction?.();
                  onDismiss();
                }}
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: toast.type === 'error' ? '#FFB1B4' : 'var(--text-brand)',
                  padding: '4px 8px',
                  borderRadius: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  whiteSpace: 'nowrap',
                }}
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
