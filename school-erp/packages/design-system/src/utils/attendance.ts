import type { AttendanceRecord, TestResultRecord } from '../types/erp';

export type MetricUrgency = 'urgent' | 'half' | 'plenty';

/**
 * Computes card/hero tint urgency from attendance percentage:
 * - >= 75% -> 'plenty' (green)
 * - 50% - 74% -> 'half' (yellow/amber)
 * - < 50% -> 'urgent' (red)
 */
export function getAttendanceUrgency(pct: number): MetricUrgency {
  if (pct >= 75) return 'plenty';
  if (pct >= 50) return 'half';
  return 'urgent';
}

export function getAttendanceBorderColor(pct: number): string {
  if (pct >= 75) return '#059669'; // green (emerald-600)
  if (pct >= 50) return '#D97706'; // yellow (amber-600)
  return '#E11D48';                // red (rose-600)
}

export function getScoreUrgency(pct: number): MetricUrgency {
  if (pct >= 80) return 'plenty';
  if (pct >= 60) return 'half';
  return 'urgent';
}

export function getLetterGrade(pct: number): string {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 35) return 'D';
  return 'F';
}

export interface AttendanceSummary {
  totalDays: number;
  presentDays: number;
  lateDays: number;
  absentDays: number;
  excusedDays: number;
  percentage: number;
}

export function computeAttendanceSummary(
  records: AttendanceRecord[],
  studentId?: string,
  subjectCode?: string
): AttendanceSummary {
  const filtered = records.filter((r) => {
    if (studentId && r.studentId !== studentId) return false;
    if (subjectCode && r.subjectCode !== subjectCode) return false;
    return true;
  });

  const totalDays = filtered.length;
  if (totalDays === 0) {
    return {
      totalDays: 0,
      presentDays: 0,
      lateDays: 0,
      absentDays: 0,
      excusedDays: 0,
      percentage: 0,
    };
  }

  let presentDays = 0;
  let lateDays = 0;
  let absentDays = 0;
  let excusedDays = 0;

  for (const r of filtered) {
    if (r.status === 'present') presentDays += 1;
    else if (r.status === 'late') lateDays += 1;
    else if (r.status === 'absent') absentDays += 1;
    else excusedDays += 1;
  }

  // Present, late, and excused count toward attended sessions (standard school policy).
  const attended = presentDays + lateDays + excusedDays;
  const percentage = Math.round((attended / totalDays) * 100);

  return { totalDays, presentDays, lateDays, absentDays, excusedDays, percentage };
}

export function computeScoreAverage(
  results: TestResultRecord[],
  studentId?: string,
  subjectCode?: string
): { averagePct: number; grade: string; testsCount: number; highestPct: number; passCount: number } {
  const filtered = results.filter((r) => {
    if (!r.published) return false;
    if (studentId && r.studentId !== studentId) return false;
    if (subjectCode && r.subjectCode !== subjectCode) return false;
    return true;
  });

  if (filtered.length === 0) {
    return { averagePct: 0, grade: '—', testsCount: 0, highestPct: 0, passCount: 0 };
  }

  let sumPct = 0;
  let highestPct = 0;
  let passCount = 0;

  for (const r of filtered) {
    const pct = r.maxMarks > 0 ? Math.round((r.marksObtained / r.maxMarks) * 100) : 0;
    sumPct += pct;
    if (pct > highestPct) highestPct = pct;
    if (pct >= 35) passCount += 1;
  }

  const averagePct = Math.round(sumPct / filtered.length);
  return {
    averagePct,
    grade: getLetterGrade(averagePct),
    testsCount: filtered.length,
    highestPct,
    passCount,
  };
}
