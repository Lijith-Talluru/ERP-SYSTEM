import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '@school-erp/design-system';

interface CircularProgressRingProps {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
}

export function CircularProgressRing({
  progress,
  size = 52,
  strokeWidth = 6,
}: CircularProgressRingProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Defs>
        <LinearGradient id="ringGrad" x1="0" y1="0" x2={size} y2={size} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={colors.brand.electricBlue} />
          <Stop offset="1" stopColor={colors.brand.subtleViolet} />
        </LinearGradient>
      </Defs>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={colors.chart.track}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="url(#ringGrad)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={strokeDashoffset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        fill="none"
      />
    </Svg>
  );
}
