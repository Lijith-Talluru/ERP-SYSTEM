import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  computeAttendanceSummary,
  radii,
  shadows,
  type AttendanceStatus,
  type SchoolErpState,
} from '@school-erp/design-system';

interface TeacherQuickScreenProps {
  erpState: SchoolErpState;
  onSaveAttendance: (subjectCode: string, entries: Array<{ studentId: string; status: AttendanceStatus }>) => void;
  onPublishMarks: (examName: string, subjectCode: string, studentId: string, marks: number) => void;
  onLogout: () => void;
}

export function TeacherQuickScreen({
  erpState,
  onSaveAttendance,
  onPublishMarks,
  onLogout,
}: TeacherQuickScreenProps) {
  const [mode, setMode] = useState<'attendance' | 'marks'>('attendance');
  const [subjectCode, setSubjectCode] = useState('MATH');
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(erpState.students.map((s) => [s.id, 'present']))
  );
  const [examName, setExamName] = useState('Unit Test 3');
  const [selectedStudentId, setSelectedStudentId] = useState(erpState.students[0].id);
  const [marks, setMarks] = useState('90');
  const [toast, setToast] = useState<string | null>(null);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.kicker}>TEACHER / ADMIN MOBILE</Text>
            <Text style={styles.title}>Quick Upload Desk</Text>
          </View>
          <Pressable onPress={onLogout} style={styles.switchBtn}>
            <Text style={styles.switchText}>Switch Role</Text>
          </Pressable>
        </View>

        {toast ? <View style={styles.toast}><Text style={styles.toastText}>✓ {toast}</Text></View> : null}

        <View style={styles.segment}>
          <Pressable onPress={() => setMode('attendance')} style={[styles.segBtn, mode === 'attendance' && styles.segActive]}>
            <Text style={[styles.segText, mode === 'attendance' && styles.segTextActive]}>Mark Attendance</Text>
          </Pressable>
          <Pressable onPress={() => setMode('marks')} style={[styles.segBtn, mode === 'marks' && styles.segActive]}>
            <Text style={[styles.segText, mode === 'marks' && styles.segTextActive]}>Upload Marks</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {erpState.subjects.map((sub) => (
            <Pressable
              key={sub.code}
              onPress={() => setSubjectCode(sub.code)}
              style={[styles.chip, subjectCode === sub.code && styles.chipActive]}
            >
              <Text style={[styles.chipText, subjectCode === sub.code && { color: '#FFF' }]}>{sub.code}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {mode === 'attendance' ? (
          <View style={{ gap: 10 }}>
            {erpState.students.map((stu) => {
              const cur = draft[stu.id] ?? 'present';
              const pct = computeAttendanceSummary(erpState.attendance, stu.id).percentage;
              return (
                <View key={stu.id} style={styles.card}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.stuName}>{stu.name}</Text>
                    <Text style={styles.stuSub}>{stu.rollNumber} · {pct}%</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    {(['present', 'late', 'absent'] as const).map((st) => (
                      <Pressable
                        key={st}
                        onPress={() => setDraft((p) => ({ ...p, [stu.id]: st }))}
                        style={[
                          styles.statusBtn,
                          cur === st && { backgroundColor: st === 'present' ? '#059669' : st === 'late' ? '#D97706' : '#E11D48' },
                        ]}
                      >
                        <Text style={[styles.statusBtnText, cur === st && { color: '#FFF' }]}>{st[0].toUpperCase()}</Text>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })}
            <Pressable
              onPress={() => {
                onSaveAttendance(
                  subjectCode,
                  erpState.students.map((s) => ({ studentId: s.id, status: draft[s.id] ?? 'present' }))
                );
                setToast(`Saved ${subjectCode} attendance!`);
                setTimeout(() => setToast(null), 2600);
              }}
              style={styles.cta}
            >
              <Text style={styles.ctaText}>Save Attendance</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.cardCol}>
            <Text style={styles.label}>Exam Name</Text>
            <TextInput value={examName} onChangeText={setExamName} style={styles.input} />
            <Text style={styles.label}>Select Student</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {erpState.students.map((s) => (
                <Pressable
                  key={s.id}
                  onPress={() => setSelectedStudentId(s.id)}
                  style={[styles.chip, selectedStudentId === s.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selectedStudentId === s.id && { color: '#FFF' }]}>{s.name}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.label}>Marks (out of 100)</Text>
            <TextInput value={marks} onChangeText={setMarks} keyboardType="numeric" style={styles.input} />
            <Pressable
              onPress={() => {
                const n = Number(marks);
                if (Number.isNaN(n)) return;
                onPublishMarks(examName, subjectCode, selectedStudentId, Math.max(0, Math.min(100, n)));
                setToast(`Published ${subjectCode} mark (${n}/100)!`);
                setTimeout(() => setToast(null), 2600);
              }}
              style={styles.cta}
            >
              <Text style={styles.ctaText}>Publish Mark</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F4FA' },
  content: { padding: 18, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { fontSize: 10, fontWeight: '800', color: '#4F46E5', letterSpacing: 1.2 },
  title: { fontSize: 24, fontWeight: '900', color: '#14132B' },
  switchBtn: { backgroundColor: '#FFFFFF', borderRadius: radii.pill, paddingHorizontal: 12, paddingVertical: 8 },
  switchText: { fontSize: 11.5, fontWeight: '800', color: '#1E1B4B' },
  toast: { backgroundColor: '#ECFDF5', borderRadius: 12, padding: 10, borderWidth: 1, borderColor: '#A7F3D0' },
  toastText: { color: '#047857', fontSize: 12, fontWeight: '700' },
  segment: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 14, padding: 3 },
  segBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 11 },
  segActive: { backgroundColor: '#181824' },
  segText: { fontSize: 12, fontWeight: '800', color: '#475569' },
  segTextActive: { color: '#FFFFFF' },
  chip: { backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  chipActive: { backgroundColor: '#4F46E5' },
  chipText: { fontSize: 11.5, fontWeight: '800', color: '#1E1B4B' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', ...shadows.cardNative },
  cardCol: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, gap: 10, ...shadows.cardNative },
  stuName: { fontSize: 14, fontWeight: '800', color: '#14132B' },
  stuSub: { fontSize: 11, color: '#64748B' },
  statusBtn: { width: 32, height: 32, borderRadius: 999, backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center' },
  statusBtnText: { fontSize: 12, fontWeight: '900', color: '#475569' },
  label: { fontSize: 12, fontWeight: '700', color: '#334155' },
  input: { backgroundColor: '#F7F8FD', borderWidth: 1, borderColor: '#E2E6F4', borderRadius: 12, padding: 11, fontSize: 13 },
  cta: { backgroundColor: '#181824', borderRadius: 999, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  ctaText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
});
