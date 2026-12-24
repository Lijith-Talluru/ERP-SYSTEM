import React, { useId } from 'react';

interface AbstractLogoMarkProps {
  size?: number;
  variant?: 'default' | 'light';
  surface?: boolean;
}

export function AbstractLogoMark({
  size = 34,
  variant = 'default',
  surface = true,
}: AbstractLogoMarkProps) {
  const uid = useId().replace(/:/g, '');
  const gradA = `${uid}-a`;
  const gradB = `${uid}-b`;
  const isLight = variant === 'light';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-label="School ERP brand mark"
      className="shrink-0"
    >
      <defs>
        <linearGradient id={gradA} x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#38BDF8" />
          <stop offset="0.52" stopColor="#4F46E5" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
        <linearGradient id={gradB} x1="8" y1="28" x2="28" y2="8" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={surface ? '#1E1B4B' : '#93C5FD'} />
          <stop offset="1" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      {surface && (
        <rect
          x="2"
          y="2"
          width="32"
          height="32"
          rx="10"
          fill={isLight ? 'rgba(255, 255, 255, 0.16)' : '#EEF0FF'}
          stroke={isLight ? 'rgba(255, 255, 255, 0.28)' : 'rgba(99, 102, 241, 0.18)'}
          strokeWidth="1"
        />
      )}
      <rect
        x="8"
        y="12"
        width="13"
        height="13"
        rx="4"
        transform="rotate(-12 14.5 18.5)"
        fill={isLight ? 'rgba(255, 255, 255, 0.92)' : `url(#${gradB})`}
      />
      <rect
        x="15"
        y="10"
        width="13"
        height="13"
        rx="4"
        transform="rotate(14 21.5 16.5)"
        fill={isLight ? 'rgba(125, 211, 252, 0.88)' : `url(#${gradA})`}
      />
      <circle cx="19" cy="17.5" r="2.6" fill="#FFFFFF" />
    </svg>
  );
}
