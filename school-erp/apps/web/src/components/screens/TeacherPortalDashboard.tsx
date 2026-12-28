'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Lock,
  MessageSquareText,
  Send,
  Users,
} from 'lucide-react';
import {
  computeAttendanceSummary,
  computeScoreAverage,
  getLetterGrade,
  type AttendanceStatus,
} from '@school-erp/design-system';
import { SUBJECT_LIST, useSchoolErp } from '@/lib/SchoolErpContext';
import { CollapsibleShell, type NavItem } from '../ds/CollapsibleShell';
import { LeaveDecisionPopup } from '../ds/LeaveDecisionPopup';
import { StatusBadge } from '../ds/StatusBadge';

export function TeacherPortalDashboard({ embedded = false }: { embedded?: boolean }) {
  const {
    state,
    authUser,
    teacherAssignments,
    resultPipeline,
    homeworkList,
    syllabusProgress,
    updateSyllabusProgress,
    substitutions,
    addHomework,
    markAttendanceBatch,
    submitSubjectMarks,
    submitClassResultsToAdmin,
    submitLeaveRequest,
    reviewLeaveRequest,
    replyToConcern,
  } = useSchoolErp();

  const currentTeacher = useMemo(() => {
    const email = authUser?.email?.toLowerCase();
    return (
      teacherAssignments.find((t) => t.email.toLowerCase() === email) ??
      teacherAssignments[0]
    );
  }, [teacherAssignments, authUser]);

  const [selectedClass, setSelectedClass] = useState<string>(
    currentTeacher.assignedClasses[0] ?? 'Grade 10 · A'
  );
  const [viewMode, setViewMode] = useState<'subject' | 'class_teacher'>('subject');
  const [activeNav, setActiveNav] = useState('overview');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!currentTeacher.assignedClasses.includes(selectedClass)) {
      setSelectedClass(currentTeacher.assignedClasses[0] ?? 'Grade 10 · A');
    }
    if (!currentTeacher.classTeacherOf && viewMode === 'class_teacher') {
      setViewMode('subject');
      setActiveNav('overview');
    }
  }, [currentTeacher, selectedClass, viewMode]);

  const isClassTeacher = Boolean(currentTeacher.classTeacherOf);
  const classTeacherTarget = currentTeacher.classTeacherOf ?? 'Grade 10 · A';
  const activeClass = viewMode === 'class_teacher' ? classTeacherTarget : selectedClass;

  const classStudents = useMemo(() => {
    const matched = state.students.filter(
      (s) => `${s.className} · ${s.section}` === activeClass
    );
    return matched.length > 0 ? matched : state.students.slice(0, 3);
  }, [state.students, activeClass]);

  const [attDate, setAttDate] = useState('2026-12-26');
  const [attDraft, setAttDraft] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(state.students.map((s) => [s.id, 'present']))
  );

  const [examName, setExamName] = useState('Term 2 Final');
  const [marksDraft, setMarksDraft] = useState<Record<string, { marks: string; remarks: string }>>(() =>
    Object.fromEntries(state.students.map((s) => [s.id, { marks: '86', remarks: 'Well prepared' }]))
  );

  const [selfFrom, setSelfFrom] = useState('2026-12-30');
  const [selfTo, setSelfTo] = useState('2026-12-30');
  const [selfReason, setSelfReason] = useState('');
  const [hwTitle, setHwTitle] = useState('');
  const [hwDesc, setHwDesc] = useState('');
  const [hwDue, setHwDue] = useState('2026-12-29');
  const [sylChapter, setSylChapter] = useState('Unit 6: Core Concepts & Practice');
  const [sylPercent, setSylPercent] = useState(75);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [savedAttendanceSummary, setSavedAttendanceSummary] = useState<{
    date: string;
    classKey: string;
    subjectName: string;
    total: number;
    presentNames: string[];
    absentNames: string[];
    lateNames: string[];
    leaveNames: string[];
  } | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const pipeline = resultPipeline[activeClass] ?? {
    subjectsSubmitted: [],
    classTeacherSubmitted: false,
    adminPublished: false,
  };
  const allSubjectCodes = SUBJECT_LIST.map((s) => s.code);
  const allSubjectsSubmitted = allSubjectCodes.every((code) =>
    pipeline.subjectsSubmitted.includes(code)
  );

  const classStudentIds = new Set(classStudents.map((s) => s.id));
  const classLeaves = state.leaveRequests.filter(
    (l) => l.requesterRole === 'student' && classStudentIds.has(l.requesterId)
  );
  const classConcerns = state.concerns.filter((c) => classStudentIds.has(c.studentId));
  const myTeacherLeaves = state.leaveRequests.filter((l) => l.requesterRole === 'teacher');

  const teacherNav: NavItem[] =
    viewMode === 'subject'
      ? [
          { id: 'overview', label: `${currentTeacher.subjectName} Overview`, icon: <LayoutDashboard className="h-4 w-4" /> },
          { id: 'attendance', label: `${currentTeacher.subjectName} Attendance`, icon: <CalendarCheck2 className="h-4 w-4" /> },
          { id: 'results', label: `${currentTeacher.subjectName} Marks Entry`, icon: <BookOpenCheck className="h-4 w-4" /> },
          { id: 'homework', label: 'Homework & Circulars', icon: <Send className="h-4 w-4" /> },
          { id: 'schedule', label: 'Timetable & Holidays', icon: <Clock className="h-4 w-4" /> },
          { id: 'my-leave', label: 'Apply for Leave', icon: <CalendarDays className="h-4 w-4" /> },
        ]
      : [
          { id: 'overview', label: `Class Teacher (${classTeacherTarget})`, icon: <LayoutDashboard className="h-4 w-4" /> },
          { id: 'results', label: 'Class Results & Publish', icon: <BookOpenCheck className="h-4 w-4" />, badge: `${pipeline.subjectsSubmitted.length}/${allSubjectCodes.length}` },
          { id: 'students', label: 'Class Student Roster', icon: <Users className="h-4 w-4" />, badge: String(classStudents.length) },
          { id: 'homework', label: 'Homework & Circulars', icon: <Send className="h-4 w-4" /> },
          { id: 'schedule', label: 'Timetable & Holidays', icon: <Clock className="h-4 w-4" /> },
          { id: 'class-leaves', label: 'Class Student Leaves', icon: <CalendarDays className="h-4 w-4" />, badge: String(classLeaves.filter((l) => l.status === 'pending').length || '') || undefined },
          { id: 'concerns', label: 'Class Concerns', icon: <MessageSquareText className="h-4 w-4" />, badge: String(classConcerns.filter((c) => c.status !== 'resolved').length || '') || undefined },
          { id: 'my-leave', label: 'Apply for Leave', icon: <CalendarDays className="h-4 w-4" /> },
        ];

  const getApprovedStudentLeave = (studentId: string, date: string) =>
    state.leaveRequests.find(
      (lv) =>
        lv.requesterRole === 'student' &&
        lv.requesterId === studentId &&
        lv.status === 'approved' &&
        date >= lv.fromDate &&
        date <= lv.toDate
    );

  const handleSaveSubjectAttendance = () => {
    const presentNames: string[] = [];
    const absentNames: string[] = [];
    const lateNames: string[] = [];
    const leaveNames: string[] = [];

    const entries = classStudents.map((s) => {
      const approved = getApprovedStudentLeave(s.id, attDate);
      if (approved) {
        leaveNames.push(s.name);
        return { studentId: s.id, status: 'excused' as AttendanceStatus, note: 'Leave Approved' };
      }
      const st = attDraft[s.id] ?? 'present';
      if (st === 'present') presentNames.push(s.name);
      else if (st === 'absent') absentNames.push(s.name);
      else if (st === 'late') lateNames.push(s.name);
      return { studentId: s.id, status: st };
    });
    markAttendanceBatch(attDate, currentTeacher.subjectCode, entries, currentTeacher.name);
    setSavedAttendanceSummary({
      date: attDate,
      classKey: activeClass,
      subjectName: currentTeacher.subjectName,
      total: classStudents.length,
      presentNames,
      absentNames,
      lateNames,
      leaveNames,
    });
    showToast(`Saved ${currentTeacher.subjectName} attendance for ${activeClass}.`);
  };

  const handleSubmitSubjectMarks = () => {
    const batch = classStudents.map((s) => ({
      examName,
      examType: 'Final Exam' as const,
      subjectCode: currentTeacher.subjectCode,
      subjectName: currentTeacher.subjectName,
      date: attDate,
      studentId: s.id,
      marksObtained: Math.min(100, Math.max(0, Number(marksDraft[s.id]?.marks ?? 0))),
      maxMarks: 100,
      remarks: marksDraft[s.id]?.remarks ?? '',
      published: false,
      teacherName: currentTeacher.name,
    }));
    submitSubjectMarks(activeClass, currentTeacher.subjectCode, currentTeacher.name, batch);
    showToast(`Submitted ${currentTeacher.subjectName} results for ${activeClass} to its Class Teacher.`);
  };

  const handleSelfLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfReason.trim()) return;
    submitLeaveRequest({
      requesterRole: 'teacher',
      requesterId: currentTeacher.email,
      requesterName: currentTeacher.name,
      classOrDept: `${currentTeacher.subjectName}${isClassTeacher ? ` · Class Teacher (${classTeacherTarget})` : ''}`,
      fromDate: selfFrom,
      toDate: selfTo,
      reason: selfReason.trim(),
    });
    setSelfReason('');
    showToast('Leave request sent to Super Admin.');
  };

  return (
    <CollapsibleShell
      roleLabel="Admin · Teacher Portal"
      workspaceName={`${currentTeacher.subjectName} · ${currentTeacher.name}`}
      userName={currentTeacher.name}
      userSubtitle={
        isClassTeacher
          ? `${currentTeacher.subjectName} · Class Teacher (${classTeacherTarget})`
          : `${currentTeacher.subjectName} Subject Teacher`
      }
      navItems={teacherNav}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      embedded={embedded}
      headerActions={
        isClassTeacher ? (
          <div className="flex items-center gap-1.5 rounded-full bg-[#F4F5FB] p-1 border border-[#EAECEF]">
            <button
              type="button"
              onClick={() => {
                setViewMode('subject');
                setActiveNav('overview');
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                viewMode === 'subject' ? 'bg-[#181824] text-white' : 'text-slate-600'
              }`}
            >
              {currentTeacher.subjectName} Classes ({currentTeacher.assignedClasses.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('class_teacher');
                setActiveNav('overview');
              }}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                viewMode === 'class_teacher' ? 'bg-[#4F46E5] text-white' : 'text-slate-600'
              }`}
            >
              Class Teacher ({classTeacherTarget})
            </button>
          </div>
        ) : (
          <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-bold text-[#3730A3]">
            {currentTeacher.subjectName} · {currentTeacher.assignedClasses.length} Classes
          </span>
        )
      }
    >
      <LeaveDecisionPopup />

      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#4F46E5]">
            {viewMode === 'subject'
              ? `${currentTeacher.subjectName} Subject Teacher · Assigned Classes Only`
              : `Class Teacher Console · Full ${classTeacherTarget} Access`}
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#09090B]">
            {teacherNav.find((n) => n.id === activeNav)?.label ?? 'Overview'}
          </h1>
        </div>

        {viewMode === 'subject' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 mr-1">My Assigned Classes:</span>
            {currentTeacher.assignedClasses.length > 0 ? (
              currentTeacher.assignedClasses.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setSelectedClass(cls)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    selectedClass === cls
                      ? 'bg-[#181824] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:border-[#4F46E5]'
                  }`}
                >
                  {cls}
                </button>
              ))
            ) : (
              <span className="text-xs font-semibold text-rose-600">No classes assigned by Admin yet</span>
            )}
          </div>
        )}
      </div>

      {/* OVERVIEW */}
      {activeNav === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="swiss-card p-5">
              <div className="text-xs font-semibold text-zinc-500">Active Class &amp; Section</div>
              <div className="mt-1 text-2xl font-extrabold text-[#181824]">{activeClass}</div>
              <div className="mt-1 text-xs text-zinc-500">
                {viewMode === 'class_teacher'
                  ? `You are Class Teacher for ${classTeacherTarget}`
                  : `Teaching ${currentTeacher.subjectName}`}
              </div>
            </div>
            <div className="swiss-card p-5">
              <div className="text-xs font-semibold text-zinc-500">
                {viewMode === 'subject' ? 'Assigned Subject' : 'Subjects Submitted'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#4F46E5]">
                {viewMode === 'subject'
                  ? currentTeacher.subjectName
                  : `${pipeline.subjectsSubmitted.length} / ${allSubjectCodes.length}`}
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {viewMode === 'subject'
                  ? 'Subject-scoped access'
                  : allSubjectsSubmitted
                    ? 'All 6 subject teachers submitted!'
                    : 'Waiting for remaining subject teachers'}
              </div>
            </div>
            <div className="swiss-card p-5">
              <div className="text-xs font-semibold text-zinc-500">Class Teacher Assignment</div>
              <div className="mt-1 text-2xl font-extrabold text-[#047857]">
                {currentTeacher.classTeacherOf ?? 'Subject Only'}
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {isClassTeacher
                  ? 'Class Teacher tools unlocked in top bar'
                  : 'Assigned by Admin / Super Admin'}
              </div>
            </div>
          </div>

          {/* Syllabus Progress & Substitute Cover */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="swiss-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-[#181824]">
                  Syllabus Progress ({activeClass} · {currentTeacher.subjectName})
                </div>
                <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-xs font-extrabold text-[#3730A3]">
                  {syllabusProgress.find((s) => s.classKey === activeClass && s.subjectCode === currentTeacher.subjectCode)?.percent ?? sylPercent}%
                </span>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSyllabusProgress({
                    classKey: activeClass,
                    subjectCode: currentTeacher.subjectCode,
                    subjectName: currentTeacher.subjectName,
                    chapterTitle: sylChapter.trim() || 'Current Unit',
                    percent: sylPercent,
                    updatedBy: currentTeacher.name,
                  });
                  showToast(`Updated ${currentTeacher.subjectName} syllabus progress to ${sylPercent}%.`);
                }}
                className="space-y-2.5 text-xs"
              >
                <input
                  value={sylChapter}
                  onChange={(e) => setSylChapter(e.target.value)}
                  placeholder="Current chapter / unit"
                  aria-label="Current chapter or unit"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
                />
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={sylPercent}
                    aria-label="Syllabus completion percentage"
                    onChange={(e) => setSylPercent(Number(e.target.value))}
                    className="flex-1 accent-[#4F46E5]"
                  />
                  <span className="w-10 text-right font-extrabold text-[#181824]">{sylPercent}%</span>
                  <button
                    type="submit"
                    className="rounded-full bg-[#181824] px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>

            <div className="swiss-card p-5 space-y-2.5">
              <div className="text-sm font-bold text-[#181824]">Leave &amp; Substitute Cover</div>
              {substitutions.filter(
                (sub) =>
                  sub.substituteTeacherEmail === currentTeacher.email ||
                  sub.absentTeacherEmail === currentTeacher.email
              ).length > 0 ? (
                <div className="space-y-2 text-xs">
                  {substitutions
                    .filter(
                      (sub) =>
                        sub.substituteTeacherEmail === currentTeacher.email ||
                        sub.absentTeacherEmail === currentTeacher.email
                    )
                    .map((sub) => (
                      <div key={sub.id} className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <div className="font-bold text-amber-900">
                          {sub.substituteTeacherEmail === currentTeacher.email
                            ? `Covering for ${sub.absentTeacherName} (${sub.date})`
                            : `Covered by ${sub.substituteTeacherName} (${sub.date})`}
                        </div>
                        <div className="text-[11px] text-amber-700 mt-0.5">
                          Classes: {sub.classes.join(', ')}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No substitute cover assigned. When Super Admin assigns a substitute for an absent/on-leave teacher, it appears here.
                </p>
              )}
            </div>
          </div>

          {viewMode === 'subject' ? (
            <div className="swiss-card p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-[#181824]">
                <Lock className="h-4 w-4 text-[#4F46E5]" />
                {currentTeacher.subjectName} Teacher Access ({activeClass})
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                You are signed in as <b>{currentTeacher.name}</b> ({currentTeacher.subjectName}). You can access only the classes &amp; sections assigned to you by Admin/Super Admin ({currentTeacher.assignedClasses.join(', ') || 'None'}).
                {isClassTeacher
                  ? ` Because you are also assigned as Class Teacher for ${classTeacherTarget}, you can switch to the Class Teacher view in the top bar anytime.`
                  : ''}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveNav('attendance')}
                  className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white"
                >
                  Mark {currentTeacher.subjectName} Attendance ({activeClass})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveNav('results')}
                  className="rounded-full bg-[#EEF0FF] px-4 py-2 text-xs font-bold text-[#3730A3]"
                >
                  Enter {currentTeacher.subjectName} Marks ({activeClass})
                </button>
              </div>
            </div>
          ) : (
            <div className="swiss-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#181824]">Class Teacher Results Consolidation ({classTeacherTarget})</h2>
                  <p className="text-xs text-slate-500">
                    Once all 6 subject teachers submit marks, forward {classTeacherTarget} results to Admin.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!allSubjectsSubmitted || pipeline.classTeacherSubmitted}
                  onClick={() => {
                    submitClassResultsToAdmin(classTeacherTarget, currentTeacher.name);
                    showToast(`Forwarded all ${classTeacherTarget} results to Admin!`);
                  }}
                  className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  {pipeline.classTeacherSubmitted
                    ? '✓ Submitted to Admin'
                    : allSubjectsSubmitted
                      ? 'Submit Class Results to Admin →'
                      : 'Waiting for Subject Teachers'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                {SUBJECT_LIST.map((sub) => {
                  const submitted = pipeline.subjectsSubmitted.includes(sub.code);
                  return (
                    <div
                      key={sub.code}
                      className={`rounded-2xl border p-3 ${
                        submitted ? 'border-emerald-200 bg-emerald-50/70' : 'border-amber-200 bg-amber-50/70'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-[#181824]">{sub.name}</div>
                      <div className="text-[11px] text-slate-600 truncate">Subject</div>
                      <div className={`mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-bold ${submitted ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {submitted ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {submitted ? 'Submitted' : 'Pending'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ATTENDANCE */}
      {activeNav === 'attendance' && (() => {
        const liveLeaveCount = classStudents.filter((s) => Boolean(getApprovedStudentLeave(s.id, attDate))).length;
        const livePresentCount = classStudents.filter((s) => !getApprovedStudentLeave(s.id, attDate) && (attDraft[s.id] ?? 'present') === 'present').length;
        const liveAbsentCount = classStudents.filter((s) => !getApprovedStudentLeave(s.id, attDate) && attDraft[s.id] === 'absent').length;
        const liveLateCount = classStudents.filter((s) => !getApprovedStudentLeave(s.id, attDate) && attDraft[s.id] === 'late').length;

        return (
        <section className="swiss-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-bold text-[#3730A3]">
                {activeClass} · {currentTeacher.subjectName}
              </span>
              <input
                type="date"
                value={attDate}
                aria-label="Attendance date"
                onChange={(e) => setAttDate(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveSubjectAttendance}
              className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white hover:bg-[#2F5BFF] transition"
            >
              Save {currentTeacher.subjectName} Attendance
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-slate-500">Total Students</div>
              <div className="text-lg font-black text-[#181824]">{classStudents.length}</div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-emerald-700">Present</div>
              <div className="text-lg font-black text-emerald-700">{livePresentCount}</div>
            </div>
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-rose-700">Absent</div>
              <div className="text-lg font-black text-rose-700">{liveAbsentCount}</div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2">
              <div className="text-[10px] font-bold uppercase text-amber-700">Late</div>
              <div className="text-lg font-black text-amber-700">{liveLateCount}</div>
            </div>
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 px-3 py-2 col-span-2 sm:col-span-1">
              <div className="text-[10px] font-bold uppercase text-indigo-700">Leave Approved</div>
              <div className="text-lg font-black text-indigo-700">{liveLeaveCount}</div>
            </div>
          </div>

          {savedAttendanceSummary && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-extrabold text-emerald-900">
                  Attendance Completed · {savedAttendanceSummary.classKey} ({savedAttendanceSummary.subjectName}) · {savedAttendanceSummary.date}
                </div>
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                  Total: {savedAttendanceSummary.total}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                <div className="rounded-xl bg-white/90 p-2.5 border border-emerald-100">
                  <div className="font-bold text-emerald-700">Present ({savedAttendanceSummary.presentNames.length})</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {savedAttendanceSummary.presentNames.length > 0 ? savedAttendanceSummary.presentNames.join(', ') : 'None'}
                  </div>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5 border border-rose-100">
                  <div className="font-bold text-rose-700">Absentees ({savedAttendanceSummary.absentNames.length})</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {savedAttendanceSummary.absentNames.length > 0 ? savedAttendanceSummary.absentNames.join(', ') : 'None'}
                  </div>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5 border border-amber-100">
                  <div className="font-bold text-amber-700">Late ({savedAttendanceSummary.lateNames.length})</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {savedAttendanceSummary.lateNames.length > 0 ? savedAttendanceSummary.lateNames.join(', ') : 'None'}
                  </div>
                </div>
                <div className="rounded-xl bg-white/90 p-2.5 border border-indigo-100">
                  <div className="font-bold text-indigo-700">Leave Approved ({savedAttendanceSummary.leaveNames.length})</div>
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    {savedAttendanceSummary.leaveNames.length > 0 ? savedAttendanceSummary.leaveNames.join(', ') : 'None'}
                  </div>
                </div>
              </div>
            </div>
          )}
          <div className="space-y-2">
            {classStudents.map((stu) => {
              const approvedLeave = getApprovedStudentLeave(stu.id, attDate);
              const cur = attDraft[stu.id] ?? 'present';
              return (
                <div
                  key={stu.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                    approvedLeave
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-[#EAECEF] bg-[#FAFAFC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#181824]">{stu.name}</span>
                      {approvedLeave && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                          <Lock className="h-3 w-3" /> Leave Approved
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {stu.rollNumber}
                      {approvedLeave ? ` · Approved (${approvedLeave.fromDate} → ${approvedLeave.toDate})` : ''}
                    </div>
                  </div>
                  {approvedLeave ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-extrabold text-emerald-700">
                      <Lock className="h-3.5 w-3.5" /> Leave Approved (Attendance Locked)
                    </span>
                  ) : (
                    <div className="flex gap-1.5">
                      {(['present', 'absent', 'late'] as AttendanceStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setAttDraft((p) => ({ ...p, [stu.id]: st }))}
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize transition ${
                            cur === st ? 'bg-[#181824] text-white' : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
        );
      })()}

      {/* RESULTS */}
      {activeNav === 'results' && (
        viewMode === 'subject' ? (
          <section className="swiss-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-bold text-[#3730A3]">
                  {activeClass} · {currentTeacher.subjectName} Only
                </span>
                <input
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold"
                />
                <label className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#181824] hover:border-[#4F46E5] transition">
                  Import Marks CSV
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        const text = String(reader.result ?? '');
                        const lines = text.split(/\r?\n/).filter((l) => l.trim());
                        let updatedCount = 0;
                        setMarksDraft((prev) => {
                          const next = { ...prev };
                          for (const line of lines) {
                            const [keyRaw, marksRaw, ...rest] = line.split(',').map((p) => p.trim());
                            if (!keyRaw || isNaN(Number(marksRaw))) continue;
                            const stu = classStudents.find(
                              (s) =>
                                s.rollNumber.toLowerCase() === keyRaw.toLowerCase() ||
                                s.name.toLowerCase() === keyRaw.toLowerCase()
                            );
                            if (stu) {
                              next[stu.id] = {
                                marks: String(Math.min(100, Math.max(0, Number(marksRaw)))),
                                remarks: rest.join(', ') || prev[stu.id]?.remarks || 'Imported via CSV',
                              };
                              updatedCount += 1;
                            }
                          }
                          return next;
                        });
                        showToast(`Imported marks for ${updatedCount} students from CSV.`);
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={handleSubmitSubjectMarks}
                className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white"
              >
                Submit {currentTeacher.subjectName} Marks to Class Teacher
              </button>
            </div>
            <div className="space-y-2">
              {classStudents.map((stu) => {
                const row = marksDraft[stu.id] ?? { marks: '86', remarks: '' };
                const autoGrade = getLetterGrade(Math.min(100, Math.max(0, Number(row.marks || 0))));
                return (
                  <div key={stu.id} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-3 rounded-xl border border-[#EAECEF] bg-[#FAFAFC] p-3">
                    <div className="sm:col-span-4">
                      <div className="text-sm font-bold text-[#181824]">{stu.name}</div>
                      <div className="text-xs text-slate-500">{stu.rollNumber}</div>
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={row.marks}
                        onChange={(e) => setMarksDraft((p) => ({ ...p, [stu.id]: { ...row, marks: e.target.value } }))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <span className="inline-flex rounded-full bg-[#EEF0FF] px-3 py-1 text-xs font-extrabold text-[#3730A3]">
                        Grade {autoGrade}
                      </span>
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        value={row.remarks}
                        onChange={(e) => setMarksDraft((p) => ({ ...p, [stu.id]: { ...row, remarks: e.target.value } }))}
                        placeholder="Remarks..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="swiss-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#181824]">All 6 Subject Results for {classTeacherTarget}</h2>
                <p className="text-xs text-slate-500">
                  Once all 6 subject teachers submit, click below to forward {classTeacherTarget} results to Admin.
                </p>
              </div>
              <button
                type="button"
                disabled={!allSubjectsSubmitted || pipeline.classTeacherSubmitted}
                onClick={() => {
                  submitClassResultsToAdmin(classTeacherTarget, currentTeacher.name);
                  showToast(`Class Teacher submitted ${classTeacherTarget} results to Admin.`);
                }}
                className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                {pipeline.classTeacherSubmitted ? '✓ Submitted to Admin' : 'Submit Class Results to Admin →'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SUBJECT_LIST.map((sub) => {
                const submitted = pipeline.subjectsSubmitted.includes(sub.code);
                return (
                  <div key={sub.code} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold text-[#181824]">{sub.name}</div>
                      <div className="text-xs text-slate-500">Subject Result</div>
                    </div>
                    <StatusBadge label={submitted ? 'Submitted' : 'Pending'} tone={submitted ? 'eligible' : 'review'} />
                  </div>
                );
              })}
            </div>
          </section>
        )
      )}

      {/* CLASS STUDENT ROSTER */}
      {activeNav === 'students' && viewMode === 'class_teacher' && (
        <section className="swiss-card p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#181824]">{classTeacherTarget} Student Roster</h2>
          {classStudents.map((stu) => {
            const att = computeAttendanceSummary(state.attendance, stu.id);
            const sc = computeScoreAverage(state.testResults, stu.id);
            return (
              <div key={stu.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#181824]">{stu.name} ({stu.rollNumber})</div>
                  <div className="text-xs text-slate-500">Parent: {stu.parentName} · {stu.parentPhone}</div>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="rounded-full bg-[#EEF0FF] px-3 py-1 text-[#3730A3]">Attendance {att.percentage}%</span>
                  <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-[#181824]">Avg {sc.averagePct}%</span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* CLASS STUDENT LEAVES */}
      {activeNav === 'class-leaves' && viewMode === 'class_teacher' && (
        <section className="swiss-card p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#181824]">{classTeacherTarget} Student Leave Requests</h2>
          {classLeaves.map((lv) => (
            <div key={lv.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#181824]">{lv.requesterName}</div>
                <div className="text-xs text-slate-500">{lv.fromDate} → {lv.toDate} · {lv.reason}</div>
              </div>
              {lv.status === 'pending' ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      reviewLeaveRequest(lv.id, 'approved', `${currentTeacher.name} (Class Teacher)`);
                      showToast(`Approved leave for ${lv.requesterName}.`);
                    }}
                    className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reviewLeaveRequest(lv.id, 'rejected', `${currentTeacher.name} (Class Teacher)`);
                      showToast(`Rejected leave for ${lv.requesterName}.`);
                    }}
                    className="rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 border border-rose-200"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <StatusBadge label={lv.status} tone={lv.status === 'approved' ? 'eligible' : 'ineligible'} />
              )}
            </div>
          ))}
        </section>
      )}

      {/* CLASS CONCERNS */}
      {activeNav === 'concerns' && viewMode === 'class_teacher' && (
        <section className="swiss-card p-6 space-y-3">
          <h2 className="text-sm font-bold text-[#181824]">{classTeacherTarget} Parent Concerns</h2>
          {classConcerns.map((c) => (
            <div key={c.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 space-y-2">
              <div className="text-sm font-bold text-[#181824]">{c.subject} · {c.studentName}</div>
              <p className="text-xs text-slate-600">{c.message}</p>
              <div className="flex gap-2">
                <input
                  value={replyDrafts[c.id] ?? ''}
                  onChange={(e) => setReplyDrafts((p) => ({ ...p, [c.id]: e.target.value }))}
                  placeholder="Reply to parent..."
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const txt = replyDrafts[c.id]?.trim();
                    if (!txt) return;
                    replyToConcern(c.id, txt);
                    setReplyDrafts((p) => ({ ...p, [c.id]: '' }));
                    showToast('Reply sent to parent.');
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#181824] px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <Send className="h-3 w-3" /> Reply
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* HOMEWORK & CIRCULARS */}
      {activeNav === 'homework' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!hwTitle.trim() || !hwDesc.trim()) return;
              addHomework({
                classKey: activeClass,
                subjectCode: currentTeacher.subjectCode,
                subjectName: currentTeacher.subjectName,
                title: hwTitle.trim(),
                description: hwDesc.trim(),
                dueDate: hwDue,
                postedBy: currentTeacher.name,
              });
              setHwTitle('');
              setHwDesc('');
              showToast(`Posted ${currentTeacher.subjectName} homework for ${activeClass}.`);
            }}
            className="swiss-card p-6 xl:col-span-5 space-y-4 h-fit"
          >
            <div>
              <h2 className="text-sm font-bold text-[#181824]">Post Homework / Circular ({activeClass})</h2>
              <p className="text-xs text-slate-500">Visible immediately on Parent portals for {activeClass}</p>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Title</span>
              <input
                required
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder={`e.g. ${currentTeacher.subjectName} Chapter 5 Worksheet`}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Due Date</span>
              <input type="date" value={hwDue} onChange={(e) => setHwDue(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Instructions</span>
              <textarea
                required
                rows={3}
                value={hwDesc}
                onChange={(e) => setHwDesc(e.target.value)}
                placeholder="Homework instructions or class circular..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </label>
            <button type="submit" className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white">
              Post to {activeClass}
            </button>
          </form>

          <section className="swiss-card p-6 xl:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-[#181824]">Posted Homework &amp; Circulars ({activeClass})</h2>
            {homeworkList.filter((h) => h.classKey === activeClass).map((hw) => (
              <div key={hw.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 font-bold text-[#3730A3]">{hw.subjectName}</span>
                  <span className="text-slate-500">Due {hw.dueDate}</span>
                </div>
                <div className="text-sm font-bold text-[#181824]">{hw.title}</div>
                <p className="text-xs text-slate-600">{hw.description}</p>
              </div>
            ))}
          </section>
        </div>
      )}

      {/* TIMETABLE & HOLIDAYS */}
      {activeNav === 'schedule' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="swiss-card p-6 lg:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-[#181824]">Weekly Class Timetable</h2>
            {state.timetable.map((slot) => (
              <div key={slot.id} className="flex items-center justify-between rounded-xl border border-[#EAECEF] bg-[#FAFAFC] px-4 py-3 text-xs">
                <div>
                  <div className="font-bold text-[#181824]">{slot.day} · Period {slot.period} ({slot.time})</div>
                  <div className="text-slate-500">{slot.subjectName} · {slot.teacherName}</div>
                </div>
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1 font-bold text-[#181824]">{slot.room}</span>
              </div>
            ))}
          </section>
          <section className="swiss-card p-6 lg:col-span-5 space-y-3">
            <h2 className="text-sm font-bold text-[#181824]">School Holidays &amp; Calendar</h2>
            {state.holidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between rounded-xl border border-[#EAECEF] bg-[#FAFAFC] px-4 py-3 text-xs">
                <div>
                  <div className="font-bold text-[#181824]">{h.title}</div>
                  <div className="text-slate-500">{h.date}</div>
                </div>
                <StatusBadge label={h.type.toUpperCase()} tone={h.type === 'exam' ? 'review' : 'eligible'} />
              </div>
            ))}
          </section>
        </div>
      )}

      {/* MY LEAVE */}
      {activeNav === 'my-leave' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <form onSubmit={handleSelfLeave} className="swiss-card p-6 xl:col-span-5 space-y-4 h-fit">
            <div>
              <h2 className="text-sm font-bold text-[#181824]">Apply for Teacher Leave</h2>
              <p className="text-xs text-slate-500">Sent directly to Admin &amp; Super Admin Requests queue</p>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">From Date</span>
              <input type="date" value={selfFrom} onChange={(e) => setSelfFrom(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">To Date</span>
              <input type="date" value={selfTo} onChange={(e) => setSelfTo(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-slate-600">Reason</span>
              <textarea rows={3} required value={selfReason} onChange={(e) => setSelfReason(e.target.value)} placeholder="Personal / medical reason..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <button type="submit" className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white">
              Submit Leave to Admin
            </button>
          </form>

          <section className="swiss-card p-6 xl:col-span-7 space-y-3">
            <h2 className="text-sm font-bold text-[#181824]">My Submitted Leave Status</h2>
            {myTeacherLeaves.map((lv) => (
              <div key={lv.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#181824]">{lv.requesterName}</div>
                  <div className="text-xs text-slate-500">{lv.fromDate} → {lv.toDate} · {lv.reason}</div>
                </div>
                <StatusBadge
                  label={lv.status.charAt(0).toUpperCase() + lv.status.slice(1)}
                  tone={lv.status === 'approved' ? 'eligible' : lv.status === 'rejected' ? 'ineligible' : 'review'}
                />
              </div>
            ))}
          </section>
        </div>
      )}
    </CollapsibleShell>
  );
}
