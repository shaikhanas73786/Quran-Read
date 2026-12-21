import React from 'react';

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 5 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-label="Loading">
    <div
      className="skeleton-block"
      style={{ height: 148, borderRadius: 'var(--radius-xl)' }}
    />
    <div
      className="skeleton-block"
      style={{ height: 52, borderRadius: 'var(--radius-pill)' }}
    />
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        style={{
          padding: 14,
          borderRadius: 'var(--radius-lg)',
          backgroundColor: 'var(--card-bg)',
          border: '1px solid var(--card-border)',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="skeleton-block" style={{ width: 46, height: 46, borderRadius: '50%' }} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="skeleton-block" style={{ width: '42%', height: 15 }} />
            <div className="skeleton-block" style={{ width: '60%', height: 12 }} />
          </div>
        </div>
        <div className="skeleton-block" style={{ width: '100%', height: 7, borderRadius: 999 }} />
      </div>
    ))}
  </div>
);
