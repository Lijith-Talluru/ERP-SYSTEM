'use client';

import React, { useEffect, useState } from 'react';
import { motion } from '@school-erp/design-system';

interface OutlineNumberProps {
  value: number;
  suffix?: string;
  padZero?: boolean;
  size?: 'lg' | 'sm';
  strokeColor?: string;
}

/**
 * Razor-clean hollow outlined hero numeral using SVG vector strokes (no fill).
 * Avoids heavy/muddy variable-font WebkitTextStroke overlap on Windows Chromium.
 */
export function OutlineNumber({
  value,
  suffix = '',
  padZero = false,
  size = 'lg',
  strokeColor = '#3730A3',
}: OutlineNumberProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = motion.duration.counter;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const numStr = padZero && display < 10 ? `0${display}` : String(display);
  const full = `${numStr}${suffix}`;

  const fontSize = size === 'lg' ? 88 : 50;
  const height = size === 'lg' ? 96 : 56;
  const baseline = size === 'lg' ? 78 : 46;
  const charWidth = size === 'lg' ? 54 : 31;
  const width = Math.max(size === 'lg' ? 140 : 88, Math.round(full.length * charWidth));
  const strokeWidth = size === 'lg' ? 1.35 : 1.15;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none overflow-visible shrink-0"
      aria-label={full}
    >
      <text
        x={width - 2}
        y={baseline}
        textAnchor="end"
        fill="none"
        stroke={strokeColor}
        strokeOpacity="0.82"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
        fontSize={fontSize}
        fontWeight="700"
        fontFamily='system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
        style={{ fontVariantNumeric: 'tabular-nums', letterSpacing: size === 'lg' ? '-0.03em' : '-0.02em' }}
      >
        {numStr}
        {suffix && (
          <tspan
            fontSize={size === 'lg' ? 42 : 24}
            strokeWidth={size === 'lg' ? 1.15 : 1.0}
            strokeOpacity="0.58"
            dx="3"
          >
            {suffix}
          </tspan>
        )}
      </text>
    </svg>
  );
}
