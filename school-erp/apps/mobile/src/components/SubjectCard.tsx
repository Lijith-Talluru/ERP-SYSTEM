import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  colors,
  getAttendanceUrgency,
  motion,
  radii,
  shadows,
  spacing,
  type SubjectInfo,
} from '@school-erp/design-system';

interface SubjectCardProps {
  subject: SubjectInfo;
  attendancePct: number;
  attendedLabel: string;
  scoreLabel: string;
  gradeLabel: string;
  isAndroid: boolean;
  onPress?: () => void;
}

export function SubjectCard({
  subject,
  attendancePct,
  attendedLabel,
  scoreLabel,
  gradeLabel,
  isAndroid,
  onPress,
}: SubjectCardProps) {
  const urgency = getAttendanceUrgency(attendancePct);
  const toneStyle =
    urgency === 'urgent'
      ? { backgroundColor: '#FFF7F8', borderColor: '#FDA4AF' }
      : urgency === 'half'
        ? { backgroundColor: '#FFFDF5', borderColor: '#FCD34D' }
        : { backgroundColor: '#F5FDF9', borderColor: '#6EE7B7' };
  const badgeStyle =
    urgency === 'urgent'
      ? { bg: '#FFE4E6', fg: '#BE123C' }
      : urgency === 'half'
        ? { bg: '#FEF3C7', fg: '#B45309' }
        : { bg: '#DCFCE7', fg: '#047857' };

  return (
    <Pressable
      onPress={onPress}
      android_ripple={isAndroid ? { color: colors.brand.softLavender } : undefined}
      style={({ pressed }) => [
        styles.card,
        { borderWidth: 1, borderColor: toneStyle.borderColor, backgroundColor: toneStyle.backgroundColor },
        isAndroid ? styles.cardAndroid : styles.cardIos,
        pressed && !isAndroid && { transform: [{ scale: motion.easing.springPressScale }] },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.logoBox}>
          <Text style={[styles.monogram, { color: subject.accentHex }]}>{subject.monogram}</Text>
        </View>

        <View style={styles.metaColumn}>
          <View style={styles.topMetaHeader}>
            <Text style={styles.subjectName} numberOfLines={1}>
              {subject.name}
            </Text>
            <View style={styles.gradePill}>
              <Text style={styles.gradeText}>{gradeLabel}</Text>
            </View>
          </View>
          <Text style={styles.teacherText} numberOfLines={1}>
            {subject.teacherName} · {subject.room}
          </Text>
          <Text style={styles.metricsText} numberOfLines={1}>
            Attendance: {attendancePct}% ({attendedLabel}) · Score: {scoreLabel}
          </Text>
        </View>
      </View>

      <View style={styles.bottomRow}>
        <View style={[styles.statusChip, { backgroundColor: badgeStyle.bg }]}>
          <Text style={[styles.statusText, { color: badgeStyle.fg }]}>
            {urgency === 'plenty' ? 'Good Standing' : urgency === 'half' ? 'Keep Attending' : 'Low Attendance'}
          </Text>
        </View>

        <View style={styles.actionCircle}>
          <Text style={styles.actionArrow}>→</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    padding: spacing[3] + 2,
    marginBottom: spacing[3],
  },
  cardIos: {
    ...shadows.cardNative,
  },
  cardAndroid: {
    elevation: 2,
    borderRadius: radii.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  logoBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  monogram: {
    fontSize: 15,
    fontWeight: '900',
  },
  metaColumn: {
    flex: 1,
  },
  topMetaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subjectName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: '#14132B',
  },
  gradePill: {
    backgroundColor: '#F1EDF9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  gradeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#4B306A',
  },
  teacherText: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  metricsText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: '#1E1B4B',
  },
  bottomRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148, 163, 184, 0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  actionCircle: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: '#181824',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionArrow: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
