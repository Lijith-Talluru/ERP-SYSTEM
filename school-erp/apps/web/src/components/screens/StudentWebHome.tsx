'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Home,
  MessageSquarePlus,
  PhoneCall,
  Printer,
  Search,
  Sparkles,
  User,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  computeAttendanceSummary,
  computeScoreAverage,
  getAttendanceBorderColor,
  getAttendanceUrgency,
  getLetterGrade,
  type SubjectInfo,
} from '@school-erp/design-system';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AbstractLogoMark } from '../ds/AbstractLogoMark';
import { LeaveDecisionPopup } from '../ds/LeaveDecisionPopup';
import { OutlineNumber } from '../ds/OutlineNumber';
import { StatusBadge } from '../ds/StatusBadge';
import { StudentAvatar } from '../ds/StudentAvatar';
import { StudentIdCardModal } from '../ds/StudentIdCardModal';
import { SubjectEmblem } from '../ds/SubjectEmblem';
import { StudentAnalyticsView } from './StudentAnalyticsView';

type StudentSection = 'home' | 'results' | 'analytics' | 'schedule' | 'leave';
type FilterMode = 'all' | 'strong' | 'watch' | 'attention';

export function StudentWebHome({
  embedded = false,
  initialParentMode = false,
}: {
  embedded?: boolean;
  initialParentMode?: boolean;
}) {
  const {
    state,
    homeworkList,
    ptmBookings,
    bookPtmSlot,
    activeRole,
    authUser,
    setActiveRole,
    setActiveStudentId,
    signOutUser,
    submitLeaveRequest,
    raiseConcern,
    triggerAiCallForConcern,
    updateStudent,
  } = useSchoolErp();

  const [isEmpty, setIsEmpty] = useState(false);
  const [isParentView, setIsParentView] = useState(initialParentMode || activeRole === 'parent');

  useEffect(() => {
    setIsParentView(initialParentMode || activeRole === 'parent');
  }, [activeRole, initialParentMode]);
  const [activeSection, setActiveSection] = useState<StudentSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [inspectedSubject, setInspectedSubject] = useState<SubjectInfo | null>(null);
  const [showIdCard, setShowIdCard] = useState(false);
  const [showReportCard, setShowReportCard] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showConcernModal, setShowConcernModal] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);

  // PTM booking state
  const [ptmDate, setPtmDate] = useState('2027-01-09');
  const [ptmSlot, setPtmSlot] = useState('10:00 AM');
  const [ptmNote, setPtmNote] = useState('');
  const [ptmNotice, setPtmNotice] = useState<string | null>(null);

  // Leave form
  const [leaveFrom, setLeaveFrom] = useState('2026-12-28');
  const [leaveTo, setLeaveTo] = useState('2026-12-29');
  const [leaveReason, setLeaveReason] = useState('');
  const [leaveNotice, setLeaveNotice] = useState<string | null>(null);

  // Parent Concern form
  const [concernCategory, setConcernCategory] = useState<'Attendance' | 'Academics' | 'Behaviour' | 'Transport' | 'Fee' | 'General'>('Academics');
  const [concernSubject, setConcernSubject] = useState('');
  const [concernMessage, setConcernMessage] = useState('');
  const [concernNotice, setConcernNotice] = useState<string | null>(null);

  // Profile edit
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [dockVisible, setDockVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 56 && currentY > lastScrollY.current + 6) {
        setDockVisible(false);
      } else if (currentY < lastScrollY.current - 6 || currentY <= 40) {
        setDockVisible(true);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const student = state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0];
  const parentChildren = (() => {
    if (!isParentView) return [];
    const byAuthEmail = authUser?.email
      ? state.students.filter((s) => s.parentEmail.toLowerCase() === authUser.email.toLowerCase())
      : [];
    if (byAuthEmail.length > 0) return byAuthEmail;
    const byStudentParentEmail = state.students.filter(
      (s) => s.parentEmail.toLowerCase() === student.parentEmail.toLowerCase()
    );
    if (byStudentParentEmail.length > 1) return byStudentParentEmail;
    const mehtaKids = state.students.filter(
      (s) => s.parentEmail.toLowerCase() === 'parent.mehta@oakridgeschool.edu'
    );
    return mehtaKids.length > 0 ? mehtaKids : [student];
  })();
  const [profileForm, setProfileForm] = useState({
    phone: student.phone,
    email: student.email,
    parentPhone: student.parentPhone,
    address: student.address,
  });

  useEffect(() => {
    setProfileForm({
      phone: student.phone,
      email: student.email,
      parentPhone: student.parentPhone,
      address: student.address,
    });
  }, [student.id, student.phone, student.email, student.parentPhone, student.address]);

  const liveAttendance = isEmpty ? [] : state.attendance;
  const liveResults = isEmpty ? [] : state.testResults;
  const attSummary = computeAttendanceSummary(liveAttendance, student.id);
  const scoreSummary = computeScoreAverage(liveResults, student.id);
  const studentLeaves = isEmpty
    ? []
    : state.leaveRequests.filter((l) => l.requesterRole === 'student' && l.requesterId === student.id);
  const studentConcerns = isEmpty
    ? []
    : state.concerns.filter((c) => c.studentId === student.id);

  const greetingPeriod = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Morning';
    if (h < 17) return 'Afternoon';
    return 'Evening';
  })();

  const filteredSubjects = state.subjects.filter((sub) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      sub.name.toLowerCase().includes(q) ||
      sub.code.toLowerCase().includes(q) ||
      sub.teacherName.toLowerCase().includes(q);
    const sa = computeAttendanceSummary(liveAttendance, student.id, sub.code);
    const urgency = getAttendanceUrgency(sa.percentage);
    const matchesFilter =
      filterMode === 'all'
        ? true
        : filterMode === 'strong'
          ? urgency === 'plenty'
          : filterMode === 'watch'
            ? urgency === 'half'
            : urgency === 'urgent';
    return matchesSearch && matchesFilter;
  });

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    submitLeaveRequest({
      requesterRole: 'student',
      requesterId: student.id,
      requesterName: student.name,
      classOrDept: `${student.className} · ${student.section}`,
      fromDate: leaveFrom,
      toDate: leaveTo,
      reason: leaveReason.trim(),
    });
    setLeaveReason('');
    setShowLeaveModal(false);
    setLeaveNotice('Leave application submitted to your class teacher.');
    setTimeout(() => setLeaveNotice(null), 3200);
  };

  const handleConcernSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernSubject.trim() || !concernMessage.trim()) return;
    const created = raiseConcern({
      studentId: student.id,
      studentName: student.name,
      className: `${student.className} · ${student.section}`,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      category: concernCategory,
      subject: concernSubject.trim(),
      message: concernMessage.trim(),
    });
    setConcernSubject('');
    setConcernMessage('');
    setShowConcernModal(false);
    setConcernNotice(`Concern submitted! Automated AI call queued to ${student.parentPhone}.`);
    // Simulate automated AI call completing shortly after
    setTimeout(() => {
      triggerAiCallForConcern(created.id);
    }, 3500);
    setTimeout(() => setConcernNotice(null), 4800);
  };

  const handleSaveProfile = () => {
    updateStudent(student.id, {
      phone: profileForm.phone,
      email: profileForm.email,
      parentPhone: profileForm.parentPhone,
      address: profileForm.address,
    });
    setIsEditingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2400);
  };

  const renderSubjectCardsGrid = () => (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 rounded-full bg-white/80 p-1.5 backdrop-blur-md border border-white shadow-xs overflow-x-auto">
          {(
            [
              ['all', `All (${state.subjects.length})`],
              ['strong', '75%+ Good'],
              ['watch', '50–74%'],
              ['attention', 'Below 50%'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilterMode(key)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold transition ${
                filterMode === key
                  ? 'bg-[#181824] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#181824]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 backdrop-blur-md border border-white shadow-xs min-w-[230px]">
          <Search className="h-3.5 w-3.5 text-slate-500" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subject or teacher..."
            className="w-full bg-transparent text-xs font-semibold outline-none text-[#181824] placeholder:text-slate-400"
          />
        </div>
      </div>

      {filteredSubjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredSubjects.map((sub) => {
            const sa = computeAttendanceSummary(liveAttendance, student.id, sub.code);
            const ss = computeScoreAverage(liveResults, student.id, sub.code);
            const urgency = getAttendanceUrgency(sa.percentage);
            const latestResult = liveResults
              .filter((r) => r.studentId === student.id && r.subjectCode === sub.code && r.published)
              .sort((a, b) => b.date.localeCompare(a.date))[0];

            const cardToneClasses =
              urgency === 'urgent'
                ? 'border-rose-300/75 bg-gradient-to-br from-white/95 via-white/90 to-rose-50/65'
                : urgency === 'half'
                  ? 'border-amber-300/75 bg-gradient-to-br from-white/95 via-white/90 to-amber-50/65'
                  : 'border-emerald-300/75 bg-gradient-to-br from-white/95 via-white/90 to-emerald-50/60';
            const pillToneClasses =
              urgency === 'urgent'
                ? 'bg-rose-50 text-rose-700 border border-rose-200/80'
                : urgency === 'half'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200/80'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80';

            return (
              <article
                key={sub.id}
                onClick={() => {
                  setInspectedSubject(sub);
                  if (!embedded && typeof window !== 'undefined') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className={`aurora-glass-hover relative overflow-hidden cursor-pointer rounded-[26px] border p-5 sm:p-6 backdrop-blur-xl shadow-[0_18px_40px_-18px_rgba(27,24,88,0.12)] flex flex-col justify-between gap-4 ${cardToneClasses}`}
              >
                {/* Header */}
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SubjectEmblem code={sub.code} size="lg" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-lg font-extrabold text-[#14132B]">{sub.name}</h3>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4B306A]" />
                      </div>
                      <p className="truncate text-xs font-semibold text-slate-500">
                        {sub.teacherName} · {sub.room}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 rounded-full bg-[#F1EDF9] px-2.5 py-1 text-[10.5px] font-extrabold text-[#4B306A]">
                    {ss.testsCount > 0 ? `${ss.grade} Grade` : 'No Test'}
                  </span>
                </div>

                {/* 3-Column Stats Strip */}
                <div className="grid grid-cols-3 gap-2 rounded-2xl bg-white/80 p-3.5 border border-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Attendance
                    </div>
                    <div className="mt-0.5 truncate text-sm font-black text-[#14132B] tabular-nums">
                      {sa.percentage}% ({sa.presentDays + sa.lateDays}/{sa.totalDays})
                    </div>
                  </div>
                  <div className="min-w-0 border-l border-slate-200/70 pl-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Latest Test
                    </div>
                    <div className="mt-0.5 truncate text-sm font-black text-[#4F46E5] tabular-nums">
                      {latestResult ? `${latestResult.marksObtained}/${latestResult.maxMarks}` : 'Pending'}
                    </div>
                  </div>
                  <div className="min-w-0 border-l border-slate-200/70 pl-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Exam
                    </div>
                    <div className="mt-0.5 truncate text-xs font-bold text-[#14132B]">
                      {latestResult ? latestResult.examName : 'Upcoming'}
                    </div>
                  </div>
                </div>

                {/* Progress Bar & Summary */}
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-white/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        urgency === 'urgent'
                          ? 'bg-rose-500'
                          : urgency === 'half'
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                      }`}
                      style={{ width: `${sa.percentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-slate-500 truncate">
                    {latestResult ? latestResult.remarks : sub.summary}
                  </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-200/60">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${pillToneClasses}`}>
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    {urgency === 'plenty'
                      ? 'Good Standing'
                      : urgency === 'half'
                        ? 'Keep Attending'
                        : 'Low Attendance'}
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#181824]">
                    View Dossier <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="aurora-glass-card p-10 text-center text-xs text-slate-500">
          No subjects match this filter.
        </div>
      )}
    </section>
  );

  return (
    <div
      className={`${
        embedded ? 'rounded-[28px] overflow-hidden min-h-[760px]' : 'min-h-screen'
      } relative aurora-canvas text-[#14132B] pb-28`}
    >
      <div className="mx-auto max-w-[1260px] px-4 pt-5 sm:px-8 space-y-7">
        {/* Top Minimal Utility Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AbstractLogoMark size={36} />
            <div className="hidden sm:block">
              <div className="text-xs font-extrabold text-[#14132B] leading-tight">
                {state.schoolName}
              </div>
              <div className="text-[11px] font-semibold text-slate-500">
                {isParentView ? `Parent Portal · ${student.parentName}` : `${student.className} · Section ${student.section}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Student / Parent View (mirrors workflow branch: IF PARENT) */}
            <button
              type="button"
              onClick={() => {
                const next = !isParentView;
                setIsParentView(next);
                setActiveRole(next ? 'parent' : 'student');
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition shadow-xs border ${
                isParentView
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white/90 text-[#181824] border-white hover:border-[#4F46E5]'
              }`}
            >
              {isParentView ? 'Parent Mode: ON' : 'Switch to Parent'}
            </button>

            <button
              type="button"
              onClick={() => setIsEmpty((p) => !p)}
              className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-xs hover:text-[#4F46E5] transition"
            >
              {isEmpty ? 'Live Data' : 'Empty State'}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifPopover((p) => !p)}
                className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#14132B] shadow-xs hover:bg-white transition"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
              </button>
              {showNotifPopover && (
                <div className="absolute right-0 top-11 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#14132B]">
                      Alerts for {student.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNotifPopover(false)}
                      className="text-[11px] font-bold text-slate-400 hover:text-slate-700"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
                    {homeworkList
                      .filter((hw) => hw.classKey === 'ALL' || hw.classKey === `${student.className} · ${student.section}`)
                      .slice(0, 3)
                      .map((hw) => (
                        <div key={hw.id} className="rounded-xl bg-[#F4F5FB] p-2.5">
                          <div className="font-bold text-[#14132B]">{hw.subjectName}: {hw.title}</div>
                          <div className="text-[11px] text-slate-500">{hw.postedBy} · Due {hw.dueDate}</div>
                        </div>
                      ))}
                    {studentLeaves.slice(0, 2).map((lv) => (
                      <div key={lv.id} className="rounded-xl bg-emerald-50 p-2.5">
                        <div className="font-bold text-emerald-900">
                          Leave {lv.status.toUpperCase()} ({lv.fromDate} → {lv.toDate})
                        </div>
                        <div className="text-[11px] text-emerald-700">{lv.reason}</div>
                      </div>
                    ))}
                    {liveResults.some((r) => r.studentId === student.id && r.published) && (
                      <div className="rounded-xl bg-indigo-50 p-2.5">
                        <div className="font-bold text-indigo-900">Term Results Published</div>
                        <div className="text-[11px] text-indigo-700">Tap Results to download your Report Card PDF.</div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {!embedded && (
              <>
                <a
                  href="/mobile"
                  className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-[#181824] shadow-xs hover:bg-white transition"
                >
                  Mobile
                </a>
                <a
                  href="/login"
                  onClick={() => signOutUser()}
                  className="rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-rose-600 shadow-xs hover:bg-rose-50 transition"
                >
                  Sign out
                </a>
              </>
            )}
          </div>
        </header>

        {/* Live Feedback Banners */}
        <LeaveDecisionPopup />
        {(leaveNotice || concernNotice) && (
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-800 shadow-xs">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{leaveNotice ?? concernNotice}</span>
          </div>
        )}

        {/* Full-Page Subject & Test Result Dossier */}
        {inspectedSubject ? (
          (() => {
            const sa = computeAttendanceSummary(liveAttendance, student.id, inspectedSubject.code);
            const subResults = liveResults
              .filter((r) => r.studentId === student.id && r.subjectCode === inspectedSubject.code && r.published)
              .sort((a, b) => b.date.localeCompare(a.date));
            const subLogs = liveAttendance
              .filter((a) => a.studentId === student.id && a.subjectCode === inspectedSubject.code)
              .sort((a, b) => b.date.localeCompare(a.date));

            return (
              <section className="space-y-6">
                <button
                  type="button"
                  onClick={() => setInspectedSubject(null)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2 text-xs font-extrabold text-[#14132B] shadow-xs hover:bg-white transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Overview
                </button>

                {/* Midnight Charcoal Hero Banner */}
                <div
                  className="relative overflow-hidden rounded-[28px] p-6 sm:p-8 text-white shadow-[0_24px_56px_-18px_rgba(24,24,36,0.48)] border border-white/15"
                  style={{
                    background: 'linear-gradient(135deg, #161523 0%, #241F38 56%, #3D285C 100%)',
                  }}
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="rounded-2xl bg-white p-1">
                        <SubjectEmblem code={inspectedSubject.code} size="lg" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-widest text-purple-200">
                          {inspectedSubject.code} · {inspectedSubject.room}
                        </span>
                        <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                          {inspectedSubject.name}
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-300 mt-0.5">
                          Faculty: {inspectedSubject.teacherName}
                        </p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                        Subject Attendance
                      </div>
                      <div className="text-5xl font-black text-emerald-300 tabular-nums">
                        {sa.percentage}%
                      </div>
                      <div className="text-xs text-zinc-300">
                        {sa.presentDays + sa.lateDays} attended out of {sa.totalDays} classes
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Exam Marks */}
                  <div className="aurora-glass-card p-6 lg:col-span-7 space-y-4">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B]">
                      Test Results &amp; Teacher Remarks
                    </h2>
                    {subResults.length > 0 ? (
                      <div className="space-y-3">
                        {subResults.map((res) => {
                          const pct = res.maxMarks > 0 ? Math.round((res.marksObtained / res.maxMarks) * 100) : 0;
                          return (
                            <div key={res.id} className="rounded-2xl bg-white/90 p-4 border border-white space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                  <div className="text-sm font-extrabold text-[#14132B]">{res.examName}</div>
                                  <div className="text-xs text-slate-500">
                                    {res.examType} · {res.date}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-lg font-black text-[#4F46E5] tabular-nums">
                                    {res.marksObtained}/{res.maxMarks}
                                  </span>
                                  <span className="rounded-full bg-[#F1EDF9] px-2.5 py-0.5 text-xs font-extrabold text-[#4B306A]">
                                    {getLetterGrade(pct)}
                                  </span>
                                </div>
                              </div>
                              <p className="text-xs text-slate-600">{res.remarks}</p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">No published marks yet for this subject.</p>
                    )}
                  </div>

                  {/* Daily Attendance Log */}
                  <div className="aurora-glass-card p-6 lg:col-span-5 space-y-4">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B]">
                      Attendance Log
                    </h2>
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {subLogs.map((log) => (
                        <div
                          key={log.id}
                          className="flex items-center justify-between rounded-xl bg-white/90 px-3.5 py-2.5 text-xs border border-white"
                        >
                          <div className="flex items-center gap-2.5">
                            {log.status === 'present' ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                            ) : log.status === 'late' ? (
                              <Clock className="h-4 w-4 text-amber-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-rose-500" />
                            )}
                            <span className="font-bold text-[#14132B]">{log.date}</span>
                          </div>
                          <StatusBadge
                            label={log.status.charAt(0).toUpperCase() + log.status.slice(1)}
                            tone={
                              log.status === 'present'
                                ? 'eligible'
                                : log.status === 'late'
                                  ? 'review'
                                  : 'ineligible'
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          })()
        ) : (
          <>
            {/* Open-Canvas Hero — Hollow Outlined Right Number Shows ATTENDANCE % */}
            <section className="py-1">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowIdCard(true)}
                    aria-label="Open Student ID Pass and Attendance Log"
                    className="group relative rounded-[24px] focus:outline-none transition hover:scale-[1.03]"
                    title="Tap to view Student ID Pass & Attendance Log"
                  >
                    <StudentAvatar size={84} />
                  </button>
                  <div className="min-w-0">
                    {isParentView && parentChildren.length > 1 && (
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                          My Children:
                        </span>
                        {parentChildren.map((child) => {
                          const active = child.id === student.id;
                          return (
                            <button
                              key={child.id}
                              type="button"
                              onClick={() => {
                                setActiveStudentId(child.id);
                                setInspectedSubject(null);
                              }}
                              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition ${
                                active
                                  ? 'bg-[#181824] text-white shadow-sm'
                                  : 'bg-white/85 text-[#181824] border border-slate-200/80 hover:bg-white'
                              }`}
                            >
                              <span>{child.name}</span>
                              <span
                                className={`text-[10px] font-bold ${
                                  active ? 'text-indigo-200' : 'text-slate-500'
                                }`}
                              >
                                {child.className} · {child.section}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <p className="text-lg sm:text-2xl font-semibold tracking-tight text-slate-600">
                      Good {greetingPeriod},
                    </p>
                    <h1 className="mt-0.5 text-4xl sm:text-[54px] font-black tracking-[-0.03em] leading-none text-[#14132B] truncate">
                      {isParentView ? student.parentName : student.name}
                    </h1>
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setShowLeaveModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#3A2557] transition"
                      >
                        Apply for Leave <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      {isParentView && (
                        <button
                          type="button"
                          onClick={() => setShowConcernModal(true)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4338CA] transition"
                        >
                          <PhoneCall className="h-3.5 w-3.5" /> Raise Concern (AI Call)
                        </button>
                      )}
                      <span className="rounded-full bg-white/85 px-3 py-1.5 text-xs font-bold text-[#181824] shadow-xs">
                        {student.rollNumber} · Avg {scoreSummary.averagePct}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Contextual Hollow Outlined Hero Stat — ATTENDANCE % */}
                <div className="flex flex-col items-start sm:items-end shrink-0">
                  {activeSection === 'home' && (
                    <>
                      <OutlineNumber
                        value={attSummary.percentage}
                        suffix="%"
                        size="lg"
                        strokeColor={getAttendanceBorderColor(attSummary.percentage)}
                      />
                      <div className="mt-1 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        <span>Attendance</span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            attSummary.percentage >= 75
                              ? 'bg-emerald-500'
                              : attSummary.percentage >= 50
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                          }`}
                        />
                        <span className="text-slate-400 font-semibold">
                          {attSummary.presentDays + attSummary.lateDays}/{attSummary.totalDays} Days
                        </span>
                      </div>
                    </>
                  )}

                  {activeSection === 'results' && (
                    <>
                      <OutlineNumber
                        value={scoreSummary.averagePct}
                        suffix="%"
                        size="lg"
                        strokeColor={getAttendanceBorderColor(scoreSummary.averagePct)}
                      />
                      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Test Average · Grade {scoreSummary.grade}
                      </div>
                    </>
                  )}

                  {activeSection === 'analytics' && (
                    <>
                      <OutlineNumber
                        value={attSummary.percentage}
                        suffix="%"
                        size="lg"
                        strokeColor={getAttendanceBorderColor(attSummary.percentage)}
                      />
                      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Overall Attendance · {isEmpty ? 'No Data' : 'Live Sync'}
                      </div>
                    </>
                  )}

                  {activeSection === 'leave' && (
                    <>
                      <OutlineNumber value={studentLeaves.length} padZero size="lg" />
                      <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                        Leave Requests · {studentConcerns.length} Concerns
                      </div>
                    </>
                  )}
                </div>
              </div>
            </section>

            {activeSection === 'home' && (
              <div className="space-y-8">
                {/* 3 Core Action Cards — 1:1 visual twin of reference */}
                <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {/* Card 1: Midnight Charcoal — Attendance Summary */}
                  <button
                    type="button"
                    onClick={() => setShowIdCard(true)}
                    className="relative overflow-hidden rounded-[26px] p-6 text-left text-white flex flex-col justify-between shadow-[0_22px_46px_-16px_rgba(24,24,36,0.45)] border border-white/15 transition hover:-translate-y-1"
                    style={{
                      background: 'linear-gradient(135deg, #181824 0%, #27253B 65%, #3B355B 100%)',
                    }}
                  >
                    <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
                    <div className="relative flex items-center justify-between w-full">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            attSummary.percentage >= 75
                              ? 'bg-emerald-400'
                              : attSummary.percentage >= 50
                                ? 'bg-amber-400'
                                : 'bg-rose-400'
                          }`}
                        />
                        ATTENDANCE
                      </span>
                      <CalendarCheck2 className="h-4 w-4 text-zinc-300" />
                    </div>
                    <div className="relative mt-5 flex items-end justify-between w-full gap-3">
                      <div>
                        <div className="text-2xl font-black tabular-nums">
                          {attSummary.percentage}% Present
                        </div>
                        <p className="mt-1 text-xs text-zinc-300">
                          {attSummary.presentDays + attSummary.lateDays} / {attSummary.totalDays} days · {attSummary.absentDays} absent
                        </p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#181824] shadow-sm">
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </button>

                  {/* Card 2: Deep Velvet Plum — Test Results with Progress Ring */}
                  <button
                    type="button"
                    onClick={() => setActiveSection('results')}
                    className="relative overflow-hidden rounded-[26px] p-6 text-left text-white flex items-center justify-between gap-4 shadow-[0_22px_46px_-16px_rgba(75,48,106,0.42)] border border-white/20 transition hover:-translate-y-1"
                    style={{
                      background: 'linear-gradient(130deg, #3A2557 0%, #55347A 60%, #6D4696 100%)',
                    }}
                  >
                    <div className="pointer-events-none absolute -left-8 -bottom-8 h-36 w-36 rounded-full bg-purple-200/15 blur-2xl" />
                    <div className="relative">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-purple-200">
                        <BookOpenCheck className="h-3.5 w-3.5" /> Test Results
                      </span>
                      <div className="mt-2 text-xl font-black">
                        Grade {scoreSummary.grade} Standing
                      </div>
                      <div className="mt-1 text-xs font-medium text-purple-100/90">
                        {scoreSummary.testsCount} published tests · Peak {scoreSummary.highestPct}%
                      </div>
                    </div>

                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                      <svg width="64" height="64" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.22)" strokeWidth="6" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="26"
                          stroke="#34D399"
                          strokeWidth="6"
                          strokeLinecap="round"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 26}`}
                          strokeDashoffset={`${2 * Math.PI * 26 * (1 - scoreSummary.averagePct / 100)}`}
                          transform="rotate(-90 32 32)"
                        />
                      </svg>
                      <span className="absolute text-xs font-extrabold tabular-nums">
                        {scoreSummary.averagePct}%
                      </span>
                    </div>
                  </button>

                  {/* Card 3: Frosted Aurora Glass — Leave / Parent AI Call Desk */}
                  <button
                    type="button"
                    onClick={() => (isParentView ? setShowConcernModal(true) : setShowLeaveModal(true))}
                    className="aurora-glass-card aurora-glass-hover relative overflow-hidden text-left p-6 flex flex-col justify-between"
                  >
                    <div className="pointer-events-none absolute -right-10 -bottom-10 h-36 w-36 rounded-full bg-purple-400/15 blur-2xl" />
                    <div className="relative flex items-center justify-between w-full">
                      <span className="rounded-full bg-[#F1EDF9] px-3 py-1 text-[11px] font-extrabold text-[#4B306A]">
                        {isParentView ? 'PARENT AI CALL' : 'LEAVE DESK'}
                      </span>
                      <Sparkles className="h-4 w-4 text-[#55347A]" />
                    </div>
                    <div className="relative mt-5 flex items-end justify-between w-full gap-3">
                      <div>
                        <div className="text-xl font-extrabold text-[#181824]">
                          {isParentView ? 'Raise Concern' : 'Apply for Leave'}
                        </div>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {isParentView
                            ? 'Triggers automated AI voice call & summary'
                            : 'Instant approval tracking with class teacher'}
                        </p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#181824] text-white shadow-md">
                        {isParentView ? <PhoneCall className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                      </span>
                    </div>
                  </button>
                </section>

                {/* Parent Workflow Banner when in Parent Mode */}
                {isParentView && studentConcerns.length > 0 && (
                  <section className="aurora-glass-card p-5 space-y-3 border border-indigo-200/80">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#3730A3]">
                        <PhoneCall className="h-4 w-4" /> Recent Parent Concerns &amp; Automated AI Calls
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowConcernModal(true)}
                        className="rounded-full bg-[#4F46E5] px-3 py-1 text-[11px] font-bold text-white"
                      >
                        + New Concern
                      </button>
                    </div>
                    {studentConcerns.slice(0, 2).map((c) => (
                      <div key={c.id} className="rounded-2xl bg-white/90 p-4 border border-white space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-[#14132B]">{c.subject}</span>
                          <StatusBadge
                            label={
                              c.aiCallStatus === 'completed'
                                ? 'AI Call Completed'
                                : c.aiCallStatus === 'scheduled'
                                  ? 'AI Call Queued'
                                  : 'Open'
                            }
                            tone={
                              c.aiCallStatus === 'completed'
                                ? 'eligible'
                                : c.aiCallStatus === 'scheduled'
                                  ? 'info'
                                  : 'review'
                            }
                          />
                        </div>
                        <p className="text-slate-600">{c.message}</p>
                        {c.aiCallTranscript && (
                          <div className="rounded-xl bg-[#EEF2FF] px-3 py-2 text-[11.5px] font-medium text-[#3730A3]">
                            <strong>AI Call Summary:</strong> {c.aiCallTranscript}
                          </div>
                        )}
                      </div>
                    ))}
                  </section>
                )}

                {renderSubjectCardsGrid()}
              </div>
            )}

            {activeSection === 'results' && (
              <div className="space-y-5">
                <div className="aurora-glass-card p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-extrabold text-[#14132B]">
                      Term Report Card · {student.name} ({student.rollNumber})
                    </h2>
                    <p className="text-xs text-slate-500">
                      {student.className} · Section {student.section} · Overall Average {scoreSummary.averagePct}% (Grade {scoreSummary.grade})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReportCard(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#3A2557] transition"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Report Card (PDF)
                  </button>
                </div>
                {renderSubjectCardsGrid()}
              </div>
            )}

            {activeSection === 'schedule' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Weekly Timetable */}
                  <section className="aurora-glass-card p-6 lg:col-span-7 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B] inline-flex items-center gap-2">
                        <Clock className="h-4 w-4 text-[#4F46E5]" /> Weekly Class Timetable
                      </h2>
                      <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-[11px] font-bold text-[#3730A3]">
                        {student.className} · {student.section}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {state.timetable.map((slot) => (
                        <div key={slot.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/90 px-4 py-3 border border-white text-xs">
                          <div>
                            <div className="font-extrabold text-[#14132B]">
                              {slot.day} · Period {slot.period} ({slot.time})
                            </div>
                            <div className="text-slate-500">
                              {slot.subjectName} · {slot.teacherName}
                            </div>
                          </div>
                          <span className="rounded-full bg-[#F4F5FB] px-3 py-1 font-bold text-[#181824]">
                            {slot.room}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* Upcoming Holidays & Exams */}
                  <section className="aurora-glass-card p-6 lg:col-span-5 space-y-4">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B] inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#4F46E5]" /> Holidays &amp; School Calendar
                    </h2>
                    <div className="space-y-2.5">
                      {state.holidays.map((h) => (
                        <div key={h.id} className="flex items-center justify-between rounded-2xl bg-white/90 px-4 py-3 border border-white text-xs">
                          <div>
                            <div className="font-bold text-[#14132B]">{h.title}</div>
                            <div className="text-[11px] text-slate-500">{h.date}</div>
                          </div>
                          <StatusBadge
                            label={h.type.toUpperCase()}
                            tone={h.type === 'exam' ? 'review' : h.type === 'holiday' ? 'eligible' : 'info'}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                </div>

                {/* Homework & Teacher Announcements */}
                <section className="aurora-glass-card p-6 space-y-4">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B] inline-flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#4F46E5]" /> Homework &amp; Class Announcements
                  </h2>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {homeworkList
                      .filter((hw) => hw.classKey === 'ALL' || hw.classKey === `${student.className} · ${student.section}`)
                      .map((hw) => (
                        <div key={hw.id} className="rounded-2xl bg-white/90 p-4 border border-white space-y-1.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
                              {hw.subjectName}
                            </span>
                            <span className="text-[11px] font-semibold text-slate-400">Due {hw.dueDate}</span>
                          </div>
                          <div className="text-sm font-extrabold text-[#14132B]">{hw.title}</div>
                          <p className="text-slate-600">{hw.description}</p>
                          <div className="text-[11px] text-slate-400">Posted by {hw.postedBy} · {hw.postedAt}</div>
                        </div>
                      ))}
                  </div>
                </section>

                {/* PTM Slot Booking */}
                <section className="aurora-glass-card p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B]">
                      Book PTM Slot
                    </h2>
                    {ptmNotice && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        {ptmNotice}
                      </span>
                    )}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      bookPtmSlot({
                        studentId: student.id,
                        studentName: student.name,
                        classKey: `${student.className} · ${student.section}`,
                        parentName: student.parentName,
                        date: ptmDate,
                        slotTime: ptmSlot,
                        note: ptmNote.trim() || 'General academic review',
                      });
                      setPtmNote('');
                      setPtmNotice('PTM slot booked!');
                      setTimeout(() => setPtmNotice(null), 3000);
                    }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs"
                  >
                    <input
                      type="date"
                      value={ptmDate}
                      onChange={(e) => setPtmDate(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
                    />
                    <select
                      value={ptmSlot}
                      onChange={(e) => setPtmSlot(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
                    >
                      {['09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12:00 PM'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#181824] px-3 py-2 font-bold text-white hover:bg-[#4F46E5] transition"
                    >
                      Reserve Slot
                    </button>
                    <input
                      value={ptmNote}
                      onChange={(e) => setPtmNote(e.target.value)}
                      placeholder="Discussion topic (optional)"
                      className="sm:col-span-3 rounded-xl border border-slate-200 bg-white px-3 py-2"
                    />
                  </form>
                  <div className="space-y-1.5">
                    {ptmBookings
                      .filter((b) => b.studentId === student.id)
                      .slice(0, 2)
                      .map((b) => (
                        <div key={b.id} className="flex items-center justify-between rounded-xl bg-white/90 px-3 py-2 text-xs border border-white">
                          <span className="font-bold text-[#14132B]">{b.date} · {b.slotTime}</span>
                          <span className="text-[11px] text-slate-500 truncate max-w-[180px]">{b.note}</span>
                        </div>
                      ))}
                  </div>
                </section>
              </div>
            )}

            {activeSection === 'analytics' && (
              <StudentAnalyticsView
                studentId={student.id}
                subjects={state.subjects}
                attendance={state.attendance}
                testResults={state.testResults}
                isEmpty={isEmpty}
              />
            )}

            {activeSection === 'leave' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Leave Requests + Parent Concerns */}
                <div className="lg:col-span-7 space-y-5">
                  <div className="aurora-glass-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-extrabold text-[#14132B]">Leave Applications</h2>
                        <p className="text-xs text-slate-500">Apply for leave and track teacher approval</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLeaveModal(true)}
                        className="rounded-full bg-[#181824] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#3A2557] transition"
                      >
                        + Apply Leave
                      </button>
                    </div>
                    {studentLeaves.length > 0 ? (
                      <div className="space-y-2.5">
                        {studentLeaves.map((lv) => (
                          <div key={lv.id} className="rounded-2xl bg-white/90 p-4 border border-white flex flex-wrap items-center justify-between gap-3 text-xs">
                            <div>
                              <div className="font-extrabold text-[#14132B]">
                                {lv.fromDate} → {lv.toDate}
                              </div>
                              <div className="mt-0.5 text-slate-600">{lv.reason}</div>
                              {lv.reviewedBy && (
                                <div className="mt-0.5 text-[11px] text-slate-400">Reviewed by {lv.reviewedBy}</div>
                              )}
                            </div>
                            <StatusBadge
                              label={lv.status.charAt(0).toUpperCase() + lv.status.slice(1)}
                              tone={lv.status === 'approved' ? 'eligible' : lv.status === 'rejected' ? 'ineligible' : 'review'}
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-white/70 p-6 text-center text-xs text-slate-500">
                        No leave requests submitted yet.
                      </div>
                    )}
                  </div>

                  {/* Parent Concern + AI Call Panel */}
                  <div className="aurora-glass-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-extrabold text-[#14132B]">Parent Concerns &amp; AI Calls</h2>
                        <p className="text-xs text-slate-500">Parents can raise concerns and receive automated AI calls</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowConcernModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4338CA] transition"
                      >
                        <MessageSquarePlus className="h-3.5 w-3.5" /> Raise Concern
                      </button>
                    </div>
                    {studentConcerns.length > 0 ? (
                      <div className="space-y-3">
                        {studentConcerns.map((c) => (
                          <div key={c.id} className="rounded-2xl bg-white/90 p-4 border border-white space-y-2 text-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-extrabold text-[#14132B]">{c.subject}</span>
                                <span className="ml-2 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                                  {c.category}
                                </span>
                              </div>
                              <StatusBadge
                                label={
                                  c.status === 'resolved'
                                    ? 'Resolved'
                                    : c.aiCallStatus === 'completed'
                                      ? 'AI Call Done'
                                      : 'AI Call Scheduled'
                                }
                                tone={c.status === 'resolved' || c.aiCallStatus === 'completed' ? 'eligible' : 'info'}
                              />
                            </div>
                            <p className="text-slate-600">{c.message}</p>
                            {c.aiCallTranscript && (
                              <div className="rounded-xl bg-[#EEF2FF] p-3 text-[11.5px] text-[#3730A3]">
                                <strong>AI Call:</strong> {c.aiCallTranscript}
                              </div>
                            )}
                            {c.teacherReply && (
                              <div className="rounded-xl bg-emerald-50 p-3 text-[11.5px] text-emerald-800">
                                <strong>Teacher Reply:</strong> {c.teacherReply}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-2xl bg-white/70 p-6 text-center text-xs text-slate-500">
                        No parent concerns raised yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Personal Details Card */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="aurora-glass-card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-lg font-extrabold text-[#14132B]">Personal Details</h2>
                        <p className="text-xs text-slate-500">Student &amp; parent contact records</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => (isEditingProfile ? handleSaveProfile() : setIsEditingProfile(true))}
                        className="rounded-full bg-[#181824] px-3.5 py-1.5 text-xs font-bold text-white"
                      >
                        {isEditingProfile ? 'Save' : 'Edit'}
                      </button>
                    </div>
                    {profileSaved && (
                      <div className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                        ✓ Saved to school records
                      </div>
                    )}
                    {isEditingProfile ? (
                      <div className="space-y-2.5 text-xs">
                        {([
                          ['email', 'Student Email'],
                          ['phone', 'Student Phone'],
                          ['parentPhone', 'Parent Phone (for AI Calls)'],
                          ['address', 'Home Address'],
                        ] as const).map(([key, label]) => (
                          <label key={key} className="block rounded-xl bg-white p-3 border border-slate-200/70">
                            <span className="text-[11px] font-semibold text-slate-500">{label}</span>
                            <input
                              value={profileForm[key]}
                              onChange={(e) => setProfileForm((p) => ({ ...p, [key]: e.target.value }))}
                              className="mt-1 w-full bg-transparent text-xs font-bold text-[#14132B] outline-none"
                            />
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 text-xs">
                        {[
                          ['Name', student.name],
                          ['Roll Number', student.rollNumber],
                          ['Class', `${student.className} · ${student.section}`],
                          ['House', student.house],
                          ['Parent', student.parentName],
                          ['Parent Phone', student.parentPhone],
                          ['Blood Group', student.bloodGroup],
                          ['DOB', student.dob],
                        ].map(([k, v]) => (
                          <div key={k} className="rounded-xl bg-white/85 p-3">
                            <div className="text-[10.5px] text-slate-400">{k}</div>
                            <div className="mt-0.5 font-bold text-[#14132B] truncate">{v}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Upcoming Holidays */}
                  <div className="aurora-glass-card p-6 space-y-3">
                    <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#14132B] inline-flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#4B306A]" /> Upcoming Holidays &amp; Exams
                    </h2>
                    {state.holidays.slice(0, 4).map((h) => (
                      <div key={h.id} className="flex items-center justify-between rounded-xl bg-white/85 px-3.5 py-2.5 text-xs">
                        <div>
                          <div className="font-bold text-[#14132B]">{h.title}</div>
                          <div className="text-[11px] text-slate-500">{h.date}</div>
                        </div>
                        <StatusBadge
                          label={h.type.toUpperCase()}
                          tone={h.type === 'exam' ? 'review' : h.type === 'holiday' ? 'eligible' : 'info'}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* SCROLL-HIDING LIQUID GLASS FLOATING DOCK */}
      <div
        className={`pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 transition-all duration-300 ease-out ${
          dockVisible ? 'translate-y-0 opacity-100' : 'translate-y-24 opacity-0'
        }`}
      >
        <nav
          aria-label="Primary student navigation"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
          }}
          className={`liquid-glass-dock flex items-center gap-1.5 rounded-full p-1.5 ${
            dockVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {(
            [
              { id: 'home', label: 'Home', Icon: Home, active: activeSection === 'home' && !inspectedSubject },
              { id: 'results', label: 'Results', Icon: BookOpenCheck, active: activeSection === 'results' || Boolean(inspectedSubject) },
              { id: 'schedule', label: 'Timetable', Icon: CalendarDays, active: activeSection === 'schedule' && !inspectedSubject },
              { id: 'analytics', label: 'Analytics', Icon: BarChart3, active: activeSection === 'analytics' && !inspectedSubject },
              { id: 'leave', label: 'Leave & Info', Icon: User, active: activeSection === 'leave' && !inspectedSubject },
            ] as const
          ).map(({ id, label, Icon, active }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setInspectedSubject(null);
                setActiveSection(id);
              }}
              aria-label={label}
              className={`relative z-10 flex items-center gap-2 rounded-full px-3.5 sm:px-4 py-2 text-xs font-extrabold transition-all duration-200 ${
                active
                  ? 'liquid-glass-active-pill text-[#141320]'
                  : 'text-[#141320]/75 hover:bg-white/25 hover:text-[#141320]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className={active ? 'inline whitespace-nowrap' : 'hidden sm:inline whitespace-nowrap'}>
                {label}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Printable Official Term Report Card PDF Modal */}
      {showReportCard && (() => {
        const subjectRows = state.subjects.map((sub) => {
          const sa = computeAttendanceSummary(liveAttendance, student.id, sub.code);
          const ss = computeScoreAverage(liveResults, student.id, sub.code);
          const latest = liveResults
            .filter((r) => r.studentId === student.id && r.subjectCode === sub.code && r.published)
            .sort((a, b) => b.date.localeCompare(a.date))[0];
          return {
            sub,
            attendancePct: sa.percentage,
            marks: ss.averagePct,
            grade: getLetterGrade(ss.averagePct),
            remarks: latest?.remarks ?? 'Consistent academic progress',
          };
        });
        const totalObtained = subjectRows.reduce((acc, row) => acc + row.marks, 0);
        const totalMax = subjectRows.length * 100;
        const grandPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100) : 0;
        const grandGrade = getLetterGrade(grandPct);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
            <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs print:hidden" onClick={() => setShowReportCard(false)} />
            <div
              id="official-report-card-print"
              className="relative z-10 w-full max-w-3xl rounded-2xl bg-white p-5 sm:p-7 shadow-2xl border-2 border-[#181824] space-y-4 my-auto"
            >
              {/* Official Crest & School Letterhead */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#181824] pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#181824]/15 bg-[#F4F5FB] p-1.5">
                    <AbstractLogoMark size={38} />
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4F46E5]">
                      Affiliated to CBSE · School Code: OAK-BLR-01
                    </div>
                    <h2 className="text-xl font-black tracking-tight text-[#14132B] uppercase">
                      {state.schoolName}
                    </h2>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Whitefield &amp; Indiranagar Campus, Bengaluru · Official Academic Transcript
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="inline-block rounded-md bg-[#181824] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
                      Official Report Card
                    </span>
                    <div className="mt-1 text-[11px] font-bold text-slate-600">
                      Session: {student.academicYear}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowReportCard(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 print:hidden"
                    aria-label="Close report card"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Official Student Dossier */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 bg-[#F8F8FC] p-3.5 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Student Name</div>
                  <div className="font-extrabold text-[#14132B] mt-0.5">{student.name}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Roll Number</div>
                  <div className="font-mono font-extrabold text-[#14132B] mt-0.5">{student.rollNumber}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Class &amp; Section</div>
                  <div className="font-extrabold text-[#14132B] mt-0.5">{student.className} · {student.section}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Overall Attendance</div>
                  <div className="font-extrabold text-[#047857] mt-0.5">{attSummary.percentage}%</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Parent / Guardian</div>
                  <div className="font-bold text-[#14132B] mt-0.5">{student.parentName}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Date of Birth</div>
                  <div className="font-bold text-[#14132B] mt-0.5">{student.dob}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">House</div>
                  <div className="font-bold text-[#14132B] mt-0.5">{student.house}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase text-slate-400">Result Status</div>
                  <div className="font-extrabold text-[#4F46E5] mt-0.5">
                    {grandPct >= 40 ? 'PASS / PROMOTED' : 'NEEDS IMPROVEMENT'}
                  </div>
                </div>
              </div>

              {/* Scholastic Marks Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#181824] text-white">
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px]">Subject</th>
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">Max</th>
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">Obtained</th>
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">Attendance</th>
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px] text-center">Grade</th>
                      <th className="px-3 py-2.5 font-bold uppercase tracking-wider text-[10px]">Faculty Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {subjectRows.map((row) => (
                      <tr key={row.sub.code} className="even:bg-[#FAFAFE]">
                        <td className="px-3 py-2 font-bold text-[#14132B]">{row.sub.name}</td>
                        <td className="px-3 py-2 text-center text-slate-500 tabular-nums">100</td>
                        <td className="px-3 py-2 text-center font-extrabold text-[#14132B] tabular-nums">{row.marks}</td>
                        <td className="px-3 py-2 text-center text-slate-600 tabular-nums">{row.attendancePct}%</td>
                        <td className="px-3 py-2 text-center font-extrabold text-[#4F46E5]">{row.grade}</td>
                        <td className="px-3 py-2 text-[11px] text-slate-600">{row.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#EEF0FF] font-extrabold text-[#14132B] border-t-2 border-[#181824]">
                      <td className="px-3 py-2.5">Grand Total &amp; Standing</td>
                      <td className="px-3 py-2.5 text-center tabular-nums">{totalMax}</td>
                      <td className="px-3 py-2.5 text-center tabular-nums">{totalObtained} ({grandPct}%)</td>
                      <td className="px-3 py-2.5 text-center tabular-nums">{attSummary.percentage}%</td>
                      <td className="px-3 py-2.5 text-center text-[#4F46E5]">{grandGrade}</td>
                      <td className="px-3 py-2.5 text-[11px] text-[#3730A3]">Verified &amp; Published by Super Admin</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Grading Scale & Official Seal + Signatures */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10px] font-semibold text-slate-500 border border-slate-200">
                <span><strong>Grading Scale:</strong> A+ (90–100%) · A (80–89%) · B+ (70–79%) · B (60–69%) · C (50–59%) · D (40–49%)</span>
                <span><strong>Issued:</strong> 28 Dec 2026</span>
              </div>

              <div className="grid grid-cols-3 items-end gap-4 pt-4 border-t border-slate-200 text-center text-[11px]">
                <div>
                  <div className="mx-auto mb-1 w-32 border-b border-slate-400 pb-1 font-semibold italic text-slate-700">
                    Ms. Ananya Rao
                  </div>
                  <div className="font-bold text-[#14132B]">Class Teacher</div>
                </div>
                <div className="flex flex-col items-center">
                  <svg width="64" height="64" viewBox="0 0 80 80" className="text-[#3730A3] opacity-85">
                    <circle cx="40" cy="40" r="35" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="3 2" />
                    <circle cx="40" cy="40" r="27" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    <text x="40" y="36" textAnchor="middle" fontSize="8" fontWeight="800" fill="currentColor">OAKRIDGE</text>
                    <text x="40" y="46" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="currentColor">OFFICIAL SEAL</text>
                    <text x="40" y="55" textAnchor="middle" fontSize="5.5" fontWeight="600" fill="currentColor">VERIFIED</text>
                  </svg>
                </div>
                <div>
                  <div className="mx-auto mb-1 w-32 border-b border-slate-400 pb-1 font-semibold italic text-slate-700">
                    Dr. Vikram Rao
                  </div>
                  <div className="font-bold text-[#14132B]">Principal / Super Admin</div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 print:hidden">
                <span className="text-[11px] text-slate-500">Use &ldquo;Save as PDF&rdquo; in the print dialog for a clean 1-page official transcript.</span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#181824] px-5 py-2 text-xs font-bold text-white hover:bg-[#3A2557]"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save Official PDF
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Digital Student ID Card Pass Modal */}
      <StudentIdCardModal
        open={showIdCard}
        onClose={() => setShowIdCard(false)}
        onManageDetails={() => setActiveSection('leave')}
        schoolName={state.schoolName}
        student={student}
        attendance={liveAttendance}
        testResults={liveResults}
      />

      {/* Apply for Leave Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs" onClick={() => setShowLeaveModal(false)} />
          <form onSubmit={handleLeaveSubmit} className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#14132B]">
                <UserCheck className="h-4 w-4 text-[#4F46E5]" /> Apply for Leave
              </div>
              <button type="button" onClick={() => setShowLeaveModal(false)} className="text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold text-slate-600">From Date</span>
                <input
                  type="date"
                  required
                  value={leaveFrom}
                  onChange={(e) => setLeaveFrom(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold outline-none focus:border-[#4F46E5]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold text-slate-600">To Date</span>
                <input
                  type="date"
                  required
                  value={leaveTo}
                  onChange={(e) => setLeaveTo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold outline-none focus:border-[#4F46E5]"
                />
              </label>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Reason</span>
              <textarea
                required
                rows={3}
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                placeholder="Explain reason for absence..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium outline-none focus:border-[#4F46E5]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowLeaveModal(false)} className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600">
                Cancel
              </button>
              <button type="submit" className="rounded-full bg-[#181824] px-5 py-2 text-xs font-bold text-white hover:bg-[#3A2557]">
                Submit Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Raise Parent Concern -> Automated AI Call Modal */}
      {showConcernModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs" onClick={() => setShowConcernModal(false)} />
          <form onSubmit={handleConcernSubmit} className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold text-[#14132B]">
                <PhoneCall className="h-4 w-4 text-[#4F46E5]" /> Raise Student Concern
              </div>
              <button type="button" onClick={() => setShowConcernModal(false)} className="text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="rounded-2xl bg-[#EEF2FF] px-3.5 py-2.5 text-[11.5px] font-medium text-[#3730A3]">
              Submitting triggers an <strong>Automated AI Voice Call</strong> to {student.parentPhone} to confirm details and schedule follow-up with the teacher.
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Category</span>
              <select
                value={concernCategory}
                onChange={(e) => setConcernCategory(e.target.value as typeof concernCategory)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold outline-none focus:border-[#4F46E5]"
              >
                {['Academics', 'Attendance', 'Behaviour', 'Transport', 'Fee', 'General'].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Subject</span>
              <input
                required
                value={concernSubject}
                onChange={(e) => setConcernSubject(e.target.value)}
                placeholder="e.g. Math homework difficulty"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold outline-none focus:border-[#4F46E5]"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Details</span>
              <textarea
                required
                rows={3}
                value={concernMessage}
                onChange={(e) => setConcernMessage(e.target.value)}
                placeholder="Describe your concern..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-medium outline-none focus:border-[#4F46E5]"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowConcernModal(false)} className="rounded-full px-4 py-2 text-xs font-semibold text-slate-600">
                Cancel
              </button>
              <button type="submit" className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-5 py-2 text-xs font-bold text-white hover:bg-[#4338CA]">
                <PhoneCall className="h-3.5 w-3.5" /> Submit &amp; Queue AI Call
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
