import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  reducedMotion?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Haan, badlein',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  reducedMotion = false,
}) => (
  <AnimatePresence>
    {open && (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 85,
          display: 'grid',
          placeItems: 'center',
          padding: 20,
        }}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.16 }}
          onClick={onCancel}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.68)',
          }}
        />
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            maxWidth: 360,
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--card-bg)',
            border: '1px solid var(--card-border-strong)',
            padding: 18,
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16.5, fontWeight: 700, color: 'var(--text-primary)' }}>
            {title}
          </h3>
          <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            {message}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button
              onClick={onCancel}
              style={{
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-secondary)',
                fontSize: 13.5,
                fontWeight: 600,
              }}
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              style={{
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text-dark)',
                fontSize: 13.5,
                fontWeight: 700,
              }}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
