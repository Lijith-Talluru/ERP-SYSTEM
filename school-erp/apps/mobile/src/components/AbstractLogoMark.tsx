import React from 'react';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@school-erp/design-system';

interface AbstractLogoMarkProps {
  size?: number;
  surface?: boolean;
}

/**
 * Temporary abstract geometric brand mark without any text or letter branding.
 * Uses twin ascending modular facets representing campus-to-career alignment.
 */
export function AbstractLogoMark({ size = 32, surface = true }: AbstractLogoMarkProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Defs>
        <LinearGradient id="mobLogoGradA" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#38BDF8" />
          <Stop offset="0.52" stopColor={colors.brand.electricBlue} />
          <Stop offset="1" stopColor={colors.brand.subtleViolet} />
        </LinearGradient>
        <LinearGradient id="mobLogoGradB" x1="8" y1="28" x2="28" y2="8" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={surface ? colors.brand.deepIndigo : '#93C5FD'} />
          <Stop offset="1" stopColor={colors.brand.electricBlue} />
        </LinearGradient>
      </Defs>
      {surface && (
        <Rect x="2" y="2" width="32" height="32" rx="10" fill={colors.brand.softLavender} />
      )}
      <Rect
        x="8"
        y="12"
        width="13"
        height="13"
        rx="4"
        transform="rotate(-12 14.5 18.5)"
        fill={surface ? 'url(#mobLogoGradB)' : 'rgba(255, 255, 255, 0.92)'}
      />
      <Rect
        x="15"
        y="10"
        width="13"
        height="13"
        rx="4"
        transform="rotate(14 21.5 16.5)"
        fill={surface ? 'url(#mobLogoGradA)' : 'rgba(125, 211, 252, 0.9)'}
      />
      <Circle cx="19" cy="17.5" r="2.6" fill="#FFFFFF" />
    </Svg>
  );
}
