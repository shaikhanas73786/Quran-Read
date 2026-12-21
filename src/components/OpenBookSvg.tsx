import React from 'react';

interface OpenBookSvgProps {
  className?: string;
  opacity?: number;
}

export const OpenBookSvg: React.FC<OpenBookSvgProps> = ({ className, opacity = 0.16 }) => (
  <svg
    viewBox="0 0 180 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
    style={{ opacity, pointerEvents: 'none' }}
  >
    <path
      d="M12 24C40 16 68 20 90 34C112 20 140 16 168 24V96C140 88 112 92 90 106C68 92 40 88 12 96V24Z"
      fill="currentColor"
      fillOpacity="0.28"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path d="M90 34V106" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M28 40C46 36 64 38 78 46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path d="M28 54C46 50 64 52 78 60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path d="M28 68C46 64 64 66 78 74" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path d="M152 40C134 36 116 38 102 46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path d="M152 54C134 50 116 52 102 60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path d="M152 68C134 64 116 66 102 74" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <path
      d="M6 100C40 109 140 109 174 100"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeOpacity="0.55"
    />
  </svg>
);
