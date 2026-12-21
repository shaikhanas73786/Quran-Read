import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import type { DerivedPerson } from '../types';
import { formatPaaraSummaryLabel } from '../utils/format';
import { hapticLight } from '../utils/haptics';
import { BottomSheet } from './BottomSheet';

interface NamePickerSheetProps {
  open: boolean;
  people: DerivedPerson[];
  selectedId: string | null;
  onSelect: (personId: string) => void;
  onClose: () => void;
  reducedMotion?: boolean;
}

export const NamePickerSheet: React.FC<NamePickerSheetProps> = ({
  open,
  people,
  selectedId,
  onSelect,
  onClose,
  reducedMotion = false,
}) => (
  <BottomSheet
    open={open}
    title="Apna naam chuniye"
    subtitle="Is device par aapka naam yaad rahega. Koi login ya password nahi."
    onClose={onClose}
    reducedMotion={reducedMotion}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {people.map((entry) => {
        const isSelected = entry.person.id === selectedId;
        return (
          <motion.button
            key={entry.person.id}
            whileTap={reducedMotion ? undefined : { scale: 0.97 }}
            onClick={() => {
              void hapticLight();
              onSelect(entry.person.id);
            }}
            style={{
              width: '100%',
              minHeight: 54,
              padding: '10px 14px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--card-bg)',
              border: isSelected
                ? '1px solid var(--accent-border)'
                : '1px solid var(--card-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              textAlign: 'left',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
              <span
                style={{
                  width: 34,
                  height: 34,
                  flexShrink: 0,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 13,
                  fontWeight: 700,
                  border: '1.5px solid var(--accent)',
                  color: 'var(--text-brand)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {entry.firstPaara}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {entry.person.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {formatPaaraSummaryLabel(entry.paare)}
                </div>
              </div>
            </div>
            {isSelected && <Check size={18} color="var(--accent-bright)" strokeWidth={2.6} />}
          </motion.button>
        );
      })}
    </div>
  </BottomSheet>
);
