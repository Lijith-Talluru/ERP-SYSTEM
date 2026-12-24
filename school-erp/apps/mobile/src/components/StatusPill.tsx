import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@school-erp/design-system';

export type PillTone = 'good' | 'warning' | 'alert' | 'info';

interface StatusPillProps {
  tone: PillTone;
  label: string;
}

const TONE_MAP = {
  good: colors.status.eligible,
  warning: colors.status.review,
  alert: colors.status.ineligible,
  info: colors.status.info,
} as const;

export function StatusPill({ tone, label }: StatusPillProps) {
  const palette = TONE_MAP[tone];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: palette.dot }]} />
      <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.pill,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
  },
});
