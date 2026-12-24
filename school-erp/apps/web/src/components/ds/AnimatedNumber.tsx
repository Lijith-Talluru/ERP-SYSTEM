'use client';

import React, { useEffect, useState } from 'react';
import { motion } from '@school-erp/design-system';

interface AnimatedNumberProps {
  value: number;
  padZero?: boolean;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  padZero = false,
  suffix = '',
  decimals = 0,
  className = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = motion.duration.counter;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  const rounded = decimals > 0 ? display.toFixed(decimals) : Math.round(display).toLocaleString();
  const formatted =
    padZero && decimals === 0 && Math.round(display) < 10 ? `0${Math.round(display)}` : rounded;

  return (
    <span className={`tabular-nums ${className}`}>
      {formatted}
      {suffix}
    </span>
  );
}
