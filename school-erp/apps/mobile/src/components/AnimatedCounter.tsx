import React, { useEffect, useState } from 'react';
import { Text, type TextStyle } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { motion } from '@school-erp/design-system';

interface AnimatedCounterProps {
  value: number;
  displayText?: string;
  suffix?: string;
  padZero?: boolean;
  outline?: boolean;
  strokeColor?: string;
  fontSize?: number;
  style?: TextStyle;
}

export function AnimatedCounter({
  value,
  displayText,
  suffix = '',
  padZero = false,
  outline = false,
  strokeColor = '#1E1B4B',
  fontSize = 56,
  style,
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (displayText !== undefined) return;
    let frameId = 0;
    const start = Date.now();
    const duration = motion.duration.counter;

    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, displayText]);

  const formatted =
    displayText ??
    `${padZero && displayValue < 10 ? `0${displayValue}` : String(displayValue)}${suffix}`;

  if (outline) {
    const svgWidth = Math.max(108, formatted.length * (fontSize * 0.66));
    return (
      <Svg width={svgWidth} height={68} viewBox={`0 0 ${svgWidth} 68`}>
        <SvgText
          x={svgWidth - 4}
          y="55"
          textAnchor="end"
          fontSize={String(fontSize)}
          fontWeight="700"
          fill="none"
          stroke={strokeColor}
          strokeOpacity="0.82"
          strokeWidth="1.25"
          strokeLinejoin="round"
        >
          {formatted}
        </SvgText>
      </Svg>
    );
  }

  return <Text style={[{ fontVariant: ['tabular-nums'] }, style]}>{formatted}</Text>;
}
