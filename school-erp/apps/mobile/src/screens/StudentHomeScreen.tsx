import React, { useCallback, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import {
  colors,
  computeAttendanceSummary,
  computeScoreAverage,
  getAttendanceBorderColor,
  getLetterGrade,
  radii,
  shadows,
  spacing,
  type SchoolErpState,
  type SubjectInfo,
} from '@school-erp/design-system';
import { AbstractLogoMark } from '../components/AbstractLogoMark';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CircularProgressRing } from '../components/CircularProgressRing';
import { PlatformBottomNav, type MobileTabKey } from '../components/PlatformBottomNav';
import { StudentAvatar } from '../components/StudentAvatar';
import { SubjectCard } from '../components/SubjectCard';
import { BellIcon } from '../components/Icons';

interface StudentHomeScreenProps {
  erpState: SchoolErpState;
  isParentMode: boolean;
  onSubmitLeave: (reason: string) => void;
  onRaiseConcern: (subject: string) => void;
  onLogout: () => void;
}

export function StudentHomeScreen({
  erpState,
  isParentMode,
  onSubmitLeave,
  onRaiseConcern,
  onLogout,
}: StudentHomeScreenProps) {
  const isAndroid = Platform.OS === 'android';
  const [activeTab, setActiveTab] = useState<MobileTabKey>('home');
  const [refreshing, setRefreshing] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<SubjectInfo | null>(null);
  const [leaveReason, setLeaveReason] = useState('');
  const [concernSubject, setConcernSubject] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const student = erpState.students.find((s) => s.id === erpState.activeStudentId) ?? erpState.students[0];
  const attSummary = computeAttendanceSummary(erpState.attendance, student.id);
  const scoreSummary = computeScoreAverage(erpState.testResults, student.id);

  const triggerHaptic = useCallback(() => {
    if (Platform.OS !== 'web') void Haptics.selectionAsync();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    triggerHaptic();
    setTimeout(() => setRefreshing(false), 600);
  }, [triggerHaptic]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <LinearGradient colors={['#ECEEFF', colors.surface.canvas]} style={styles.topBackdrop} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.brand.electricBlue}
            colors={[colors.brand.electricBlue, colors.brand.subtleViolet]}
          />
        }
      >
        {/* Top Bar */}
        <View style={styles.headerRow}>
          <View style={styles.brandRow}>
            <AbstractLogoMark size={34} />
            <Text style={styles.classPill}>{student.className} · {student.section}</Text>
          </View>
          <View style={styles.headerRight}>
            <Pressable onPress={onLogout} style={styles.logoutPill}>
              <Text style={styles.logoutText}>Switch</Text>
            </Pressable>
            <Pressable onPress={() => setShowIdCard(true)} style={styles.iconCircle}>
              <BellIcon size={18} color="#1E1B4B" />
              <View style={styles.unreadDot} />
            </Pressable>
          </View>
        </View>

        {feedback ? (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>✓ {feedback}</Text>
          </View>
        ) : null}

        {/* Open-Canvas Hero: Student Avatar left, HOLLOW OUTLINED ATTENDANCE % right */}
        <View style={styles.heroSection}>
          <View style={styles.heroMainRow}>
            <View style={styles.heroLeft}>
              <View style={styles.heroNameRow}>
                <Pressable onPress={() => { triggerHaptic(); setShowIdCard(true); }}>
                  <StudentAvatar size={52} />
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Text style={styles.greeting}>Good Morning,</Text>
                  <Text style={styles.studentName} numberOfLines={1}>
                    {isParentMode ? student.parentName.split(' ')[0] : student.name}
                  </Text>
                </View>
              </View>
              <Pressable
                onPress={() => { triggerHaptic(); setActiveTab('leave'); }}
                style={styles.heroCta}
              >
                <Text style={styles.heroCtaText}>
                  {isParentMode ? 'Raise Concern (AI Call) →' : 'Apply for Leave →'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.heroRight}>
              <AnimatedCounter
                value={activeTab === 'results' ? scoreSummary.averagePct : attSummary.percentage}
                suffix="%"
                outline
                strokeColor={getAttendanceBorderColor(
                  activeTab === 'results' ? scoreSummary.averagePct : attSummary.percentage
                )}
                fontSize={52}
              />
              <Text style={styles.heroCounterCaption}>
                {activeTab === 'results' ? 'AVG SCORE' : 'ATTENDANCE'}
              </Text>
            </View>
          </View>
        </View>

        {activeTab === 'home' && (
          <>
            {/* Dark Hero Attendance Summary Card */}
            <Pressable onPress={() => setShowIdCard(true)}>
              <LinearGradient
                colors={['#181824', '#27253B', '#4B306A']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.darkCard}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.darkBadge}>● ATTENDANCE SUMMARY</Text>
                  <Text style={styles.darkTitle}>{attSummary.percentage}% Present</Text>
                  <Text style={styles.darkSub}>
                    {attSummary.presentDays + attSummary.lateDays} of {attSummary.totalDays} days attended · {attSummary.absentDays} absent
                  </Text>
                </View>
                <CircularProgressRing progress={attSummary.percentage / 100} size={58} strokeWidth={6} />
              </LinearGradient>
            </Pressable>

            {/* Subject & Test Result Cards */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Subjects &amp; Test Results</Text>
              <Pressable onPress={() => setActiveTab('results')}>
                <Text style={styles.seeAll}>See all →</Text>
              </Pressable>
            </View>

            {erpState.subjects.map((sub) => {
              const sa = computeAttendanceSummary(erpState.attendance, student.id, sub.code);
              const ss = computeScoreAverage(erpState.testResults, student.id, sub.code);
              return (
                <SubjectCard
                  key={sub.id}
                  subject={sub}
                  attendancePct={sa.percentage}
                  attendedLabel={`${sa.presentDays + sa.lateDays}/${sa.totalDays}`}
                  scoreLabel={ss.testsCount > 0 ? `${ss.averagePct}%` : 'Pending'}
                  gradeLabel={ss.grade}
                  isAndroid={isAndroid}
                  onPress={() => {
                    triggerHaptic();
                    setSelectedSubject(sub);
                  }}
                />
              );
            })}
          </>
        )}

        {activeTab === 'results' && (
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>Published Test Results</Text>
            {erpState.testResults
              .filter((r) => r.studentId === student.id && r.published)
              .map((r) => {
                const pct = Math.round((r.marksObtained / Math.max(1, r.maxMarks)) * 100);
                return (
                  <View key={r.id} style={styles.glassCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resultTitle}>{r.subjectName}</Text>
                      <Text style={styles.resultSub}>{r.examName} · {r.date}</Text>
                      <Text style={styles.resultRemark}>{r.remarks}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.resultScore}>{r.marksObtained}/{r.maxMarks}</Text>
                      <Text style={styles.resultGrade}>{getLetterGrade(pct)}</Text>
                    </View>
                  </View>
                );
              })}
          </View>
        )}

        {activeTab === 'analytics' && (
          <View style={{ gap: 12 }}>
            <Text style={styles.sectionTitle}>Attendance &amp; Score Breakdown</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#059669' }]}>{attSummary.percentage}%</Text>
                <Text style={styles.statLbl}>Attendance</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#4F46E5' }]}>{scoreSummary.averagePct}%</Text>
                <Text style={styles.statLbl}>Avg Score</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#4B306A' }]}>{scoreSummary.grade}</Text>
                <Text style={styles.statLbl}>Grade</Text>
              </View>
            </View>
            {erpState.subjects.map((sub) => {
              const sa = computeAttendanceSummary(erpState.attendance, student.id, sub.code);
              return (
                <View key={sub.id} style={styles.glassCard}>
                  <Text style={[styles.resultTitle, { flex: 1 }]}>{sub.name}</Text>
                  <Text style={{ fontWeight: '900', color: sa.percentage >= 75 ? '#059669' : sa.percentage >= 50 ? '#D97706' : '#E11D48' }}>
                    {sa.percentage}% ({sa.presentDays + sa.lateDays}/{sa.totalDays})
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {activeTab === 'leave' && (
          <View style={{ gap: 14 }}>
            <View style={styles.formCard}>
              <Text style={styles.sectionTitle}>Apply for Leave</Text>
              <TextInput
                value={leaveReason}
                onChangeText={setLeaveReason}
                placeholder="Reason for leave..."
                style={styles.input}
              />
              <Pressable
                onPress={() => {
                  if (!leaveReason.trim()) return;
                  onSubmitLeave(leaveReason.trim());
                  setLeaveReason('');
                  setFeedback('Leave submitted to teacher!');
                  setTimeout(() => setFeedback(null), 2600);
                }}
                style={styles.darkBtn}
              >
                <Text style={styles.darkBtnText}>Submit Leave Request</Text>
              </Pressable>
            </View>

            <View style={styles.formCard}>
              <Text style={[styles.sectionTitle, { color: '#4F46E5' }]}>
                Parent Concern (Automated AI Call)
              </Text>
              <TextInput
                value={concernSubject}
                onChangeText={setConcernSubject}
                placeholder="Describe student concern..."
                style={styles.input}
              />
              <Pressable
                onPress={() => {
                  if (!concernSubject.trim()) return;
                  onRaiseConcern(concernSubject.trim());
                  setConcernSubject('');
                  setFeedback('AI call queued to parent phone!');
                  setTimeout(() => setFeedback(null), 2800);
                }}
                style={styles.indigoBtn}
              >
                <Text style={styles.darkBtnText}>Submit &amp; Trigger AI Call</Text>
              </Pressable>
            </View>
          </View>
        )}
      </ScrollView>

      <PlatformBottomNav activeTab={activeTab} onSelectTab={(t) => { triggerHaptic(); setActiveTab(t); }} isAndroid={isAndroid} />

      {/* Student ID Pass Modal showing Attendance % */}
      <Modal visible={showIdCard} transparent animationType="fade" onRequestClose={() => setShowIdCard(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowIdCard(false)}>
          <View style={styles.idCard}>
            <Text style={styles.idHeader}>{erpState.schoolName}</Text>
            <Text style={styles.idName}>{student.name}</Text>
            <Text style={styles.idRoll}>{student.rollNumber} · {student.className} {student.section}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#059669' }]}>{attSummary.percentage}%</Text>
                <Text style={styles.statLbl}>Attendance</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{scoreSummary.testsCount}</Text>
                <Text style={styles.statLbl}>Tests</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#4F46E5' }]}>{scoreSummary.averagePct}%</Text>
                <Text style={styles.statLbl}>Average</Text>
              </View>
            </View>
            <Pressable onPress={() => setShowIdCard(false)} style={styles.darkBtn}>
              <Text style={styles.darkBtnText}>Close Pass</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Subject Detail Modal */}
      <Modal visible={Boolean(selectedSubject)} transparent animationType="slide" onRequestClose={() => setSelectedSubject(null)}>
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedSubject(null)}>
          {selectedSubject ? (
            <View style={styles.idCard}>
              <Text style={styles.idName}>{selectedSubject.name}</Text>
              <Text style={styles.idRoll}>{selectedSubject.teacherName} · {selectedSubject.room}</Text>
              <Text style={{ fontSize: 13, color: '#334155', marginVertical: 10 }}>{selectedSubject.summary}</Text>
              <Pressable onPress={() => setSelectedSubject(null)} style={styles.darkBtn}>
                <Text style={styles.darkBtnText}>Close</Text>
              </Pressable>
            </View>
          ) : null}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.surface.canvas },
  topBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, height: 220 },
  scrollContent: { paddingHorizontal: 18, paddingBottom: 28, gap: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  classPill: { backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, fontSize: 11, fontWeight: '800', color: '#3730A3' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoutPill: { backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999 },
  logoutText: { fontSize: 11, fontWeight: '800', color: '#1E1B4B' },
  iconCircle: { width: 38, height: 38, borderRadius: 999, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  unreadDot: { position: 'absolute', right: 8, top: 8, width: 7, height: 7, borderRadius: 999, backgroundColor: '#F43F5E' },
  feedbackBanner: { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', borderWidth: 1, borderRadius: 14, padding: 10 },
  feedbackText: { color: '#047857', fontSize: 12, fontWeight: '700' },
  heroSection: { paddingVertical: 6 },
  heroMainRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heroLeft: { flex: 1, gap: 10 },
  heroNameRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  studentName: { fontSize: 26, fontWeight: '900', color: '#14132B' },
  heroCta: { alignSelf: 'flex-start', backgroundColor: '#181824', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  heroCtaText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '800' },
  heroRight: { alignItems: 'flex-end' },
  heroCounterCaption: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: '#64748B' },
  darkCard: { borderRadius: 24, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadows.heroNative },
  darkBadge: { color: '#34D399', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  darkTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '900', marginTop: 4 },
  darkSub: { color: '#E2E8F0', fontSize: 12, marginTop: 2 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#14132B' },
  seeAll: { fontSize: 12, fontWeight: '800', color: '#4F46E5' },
  glassCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', ...shadows.cardNative },
  resultTitle: { fontSize: 14, fontWeight: '800', color: '#14132B' },
  resultSub: { fontSize: 11.5, color: '#64748B', marginTop: 2 },
  resultRemark: { fontSize: 11.5, color: '#475569', marginTop: 4 },
  resultScore: { fontSize: 16, fontWeight: '900', color: '#4F46E5' },
  resultGrade: { fontSize: 11, fontWeight: '800', color: '#4B306A', marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 14, padding: 12, alignItems: 'center' },
  statVal: { fontSize: 18, fontWeight: '900', color: '#14132B' },
  statLbl: { fontSize: 10.5, fontWeight: '700', color: '#64748B', marginTop: 2 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16, gap: 10, ...shadows.cardNative },
  input: { backgroundColor: '#F7F8FD', borderWidth: 1, borderColor: '#E2E6F4', borderRadius: 12, padding: 12, fontSize: 13 },
  darkBtn: { backgroundColor: '#181824', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  indigoBtn: { backgroundColor: '#4F46E5', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
  darkBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.55)', justifyContent: 'center', padding: 20 },
  idCard: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 22, gap: 10 },
  idHeader: { fontSize: 11, fontWeight: '800', color: '#4F46E5', textTransform: 'uppercase', letterSpacing: 1.2 },
  idName: { fontSize: 24, fontWeight: '900', color: '#14132B' },
  idRoll: { fontSize: 12, fontWeight: '600', color: '#64748B' },
});
