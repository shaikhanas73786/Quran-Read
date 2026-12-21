import React from 'react';
import { motion } from 'framer-motion';
import { hapticLight } from '../utils/haptics';

export type TabKey = 'all' | 'mine' | 'history';

interface PillTabsProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
  reducedMotion?: boolean;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: 'Sab log' },
  { key: 'mine', label: 'Mera paara' },
  { key: 'history', label: 'Pichle cycle' },
];

export const PillTabs: React.FC<PillTabsProps> = ({
  active,
  onChange,
  reducedMotion = false,
}) => {
  return (
    <nav
      aria-label="Sections"
      role="tablist"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 6,
        padding: 5,
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
      }}
    >
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => {
              void hapticLight();
              onChange(tab.key);
            }}
            style={{
              position: 'relative',
              minHeight: 44,
              borderRadius: 'var(--radius-pill)',
              fontSize: 13,
              fontWeight: 600,
              color: isActive ? 'var(--accent-text-dark)' : 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1,
              whiteSpace: 'nowrap',
              padding: '0 8px',
            }}
          >
            {isActive && (
              <motion.span
                layoutId="activePillTab"
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 420, damping: 32 }
                }
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 'var(--radius-pill)',
                  background: 'linear-gradient(135deg, var(--accent-bright) 0%, var(--accent) 100%)',
                  zIndex: -1,
                }}
              />
            )}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
