import React from 'react';
import { Bell, Menu } from 'lucide-react';
import { motion } from 'framer-motion';
import { APP_NAME } from '../config/app';
import { hapticLight } from '../utils/haptics';

interface HeaderProps {
  warningCount: number;
  onMenuClick: () => void;
  onBellClick: () => void;
  onTitleClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  warningCount,
  onMenuClick,
  onBellClick,
  onTitleClick,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 10,
        paddingBottom: 2,
        minHeight: 52,
      }}
    >
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          void hapticLight();
          onMenuClick();
        }}
        aria-label="Menu kholein"
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-pill)',
          display: 'grid',
          placeItems: 'center',
          backgroundColor: 'rgba(12, 58, 42, 0.75)',
          border: '1px solid var(--card-border)',
          color: 'var(--text-primary)',
        }}
      >
        <Menu size={20} strokeWidth={2.1} />
      </motion.button>

      <button
        onClick={onTitleClick}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '4px 10px',
        }}
      >
        <span
          style={{
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.01em',
            color: 'var(--text-brand)',
            lineHeight: 1.15,
          }}
        >
          {APP_NAME}
        </span>
      </button>

      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          void hapticLight();
          onBellClick();
        }}
        aria-label={
          warningCount > 0
            ? `${warningCount} logon ko red warning hai`
            : 'Notifications'
        }
        style={{
          width: 44,
          height: 44,
          borderRadius: 'var(--radius-pill)',
          display: 'grid',
          placeItems: 'center',
          position: 'relative',
          backgroundColor:
            warningCount > 0 ? 'rgba(229, 72, 77, 0.14)' : 'rgba(12, 58, 42, 0.75)',
          border:
            warningCount > 0
              ? '1px solid var(--warning-border)'
              : '1px solid var(--card-border)',
          color: warningCount > 0 ? 'var(--warning-text)' : 'var(--text-primary)',
        }}
      >
        <Bell size={19} strokeWidth={2.1} />
        {warningCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: 4,
              right: 4,
              minWidth: 18,
              height: 18,
              padding: '0 4px',
              borderRadius: 'var(--radius-pill)',
              backgroundColor: 'var(--warning)',
              color: '#fff',
              fontSize: 10.5,
              fontWeight: 700,
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
              lineHeight: 1,
            }}
          >
            {warningCount}
          </span>
        )}
      </motion.button>
    </header>
  );
};
