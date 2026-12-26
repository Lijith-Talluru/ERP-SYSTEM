'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  Check,
  FileSpreadsheet,
  LayoutDashboard,
  MessageSquareText,
  PhoneCall,
  Plus,
  Search,
  Send,
  Upload,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  computeAttendanceSummary,
  computeScoreAverage,
  getLetterGrade,
  type AttendanceStatus,
} from '@school-erp/design-system';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AnimatedNumber } from '../ds/AnimatedNumber';
import { CollapsibleShell, type NavItem } from '../ds/CollapsibleShell';
import { SchoolVelocityChart } from '../ds/ErpCharts';
import { getLeaveModifyRemainingMin, LeaveDecisionPopup } from '../ds/LeaveDecisionPopup';
import { StatusBadge } from '../ds/StatusBadge';
import { TeacherAssignmentPanel } from '../ds/TeacherAssignmentPanel';

function MiniSparkline({ color = '#2F5BFF', empty = false }: { color?: string; empty?: boolean }) {
  const path = empty
    ? 'M 2 22 L 78 22'
    : 'M 2 20 C 16 19, 22 14, 34 15 C 46 16, 54 8, 66 9 C 72 9.5, 76 4, 78 3';
  return (
    <svg width="80" height="26" viewBox="0 0 80 26" fill="none" className="shrink-0">
      <path d={path} stroke={empty ? '#CBD5E1' : color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TeacherAdminWebDashboard({ embedded = false }: { embedded?: boolean }) {
  const {
    state,
    resultPipeline,
    teacherAssignments,
    teacherAttendance,
    setTeacherAttendanceStatus,
    publishAllClassResults,
    markAttendanceBatch,
    addTestResultsBatch,
    submitLeaveRequest,
    reviewLeaveRequest,
    triggerAiCallForConcern,
    replyToConcern,
    updateStudent,
    addStudent,
  } = useSchoolErp();

  const [isEmpty, setIsEmpty] = useState(false);
  const [activeNav, setActiveNav] = useState('overview');
  const [leaveFilter, setLeaveFilter] = useState<'all' | 'teacher' | 'student' | 'pending'>('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Attendance upload state
  const [attDate, setAttDate] = useState('2026-12-23');
  const [attSubject, setAttSubject] = useState('MATH');
  const [attDraft, setAttDraft] = useState<Record<string, AttendanceStatus>>(() =>
    Object.fromEntries(state.students.map((s) => [s.id, 'present']))
  );
  const attCsvRef = useRef<HTMLInputElement>(null);

  // Marks upload state
  const [examName, setExamName] = useState('Unit Test 3');
  const [examType, setExamType] = useState<'Unit Test' | 'Mid Term' | 'Final Exam' | 'Lab Practical'>('Unit Test');
  const [marksSubject, setMarksSubject] = useState('MATH');
  const [maxMarks, setMaxMarks] = useState(100);
  const [marksDraft, setMarksDraft] = useState<Record<string, { marks: string; remarks: string }>>(() =>
    Object.fromEntries(state.students.map((s) => [s.id, { marks: '88', remarks: 'Good effort' }]))
  );
  const marksCsvRef = useRef<HTMLInputElement>(null);

  // Self leave form
  const [selfFrom, setSelfFrom] = useState('2026-12-30');
  const [selfTo, setSelfTo] = useState('2026-12-30');
  const [selfReason, setSelfReason] = useState('');

  // Concern reply drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Add student modal
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStuName, setNewStuName] = useState('');
  const [newStuRoll, setNewStuRoll] = useState('SCH-10A-007');
  const [newStuParent, setNewStuParent] = useState('');
  const [newStuParentPhone, setNewStuParentPhone] = useState('+91 98765 10099');
  const [editingStuId, setEditingStuId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editParentPhone, setEditParentPhone] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const overallAtt = computeAttendanceSummary(isEmpty ? [] : state.attendance);
  const overallScore = computeScoreAverage(isEmpty ? [] : state.testResults);
  const pendingLeaves = state.leaveRequests.filter((l) => l.status === 'pending').length;
  const openConcerns = state.concerns.filter((c) => c.status !== 'resolved').length;

  const gradeBuckets = useMemo(() => {
    const counts = { 'A+ (90+)': 0, 'A (80–89)': 0, 'B+ (70–79)': 0, 'B (60–69)': 0, 'Needs Help (<60)': 0 };
    if (isEmpty) return counts;
    for (const r of state.testResults) {
      if (!r.published || r.maxMarks <= 0) continue;
      const pct = (r.marksObtained / r.maxMarks) * 100;
      if (pct >= 90) counts['A+ (90+)'] += 1;
      else if (pct >= 80) counts['A (80–89)'] += 1;
      else if (pct >= 70) counts['B+ (70–79)'] += 1;
      else if (pct >= 60) counts['B (60–69)'] += 1;
      else counts['Needs Help (<60)'] += 1;
    }
    return counts;
  }, [state.testResults, isEmpty]);

  const maxBucket = Math.max(1, ...Object.values(gradeBuckets));

  const pipelineEntries = Object.entries(resultPipeline);
  const allClassesSubmitted = pipelineEntries.length > 0 && pipelineEntries.every(([, p]) => p.classTeacherSubmitted);
  const allClassesPublished = pipelineEntries.length > 0 && pipelineEntries.every(([, p]) => p.adminPublished);

  const adminNav: NavItem[] = [
    { id: 'overview', label: 'Admin Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'teacher-attendance', label: 'Teacher Attendance', icon: <CalendarCheck2 className="h-4 w-4" />, badge: String(teacherAssignments.length) },
    { id: 'results-publish', label: 'Publish Class Results', icon: <BookOpenCheck className="h-4 w-4" />, badge: allClassesPublished ? 'Live' : `${pipelineEntries.filter(([, p]) => p.classTeacherSubmitted).length}/${pipelineEntries.length}` },
    { id: 'assign-teachers', label: 'Assign Teachers (1–10)', icon: <Users className="h-4 w-4" />, badge: '30' },
    { id: 'leaves', label: 'Requests & Leaves', icon: <CalendarDays className="h-4 w-4" />, badge: pendingLeaves > 0 ? String(pendingLeaves) : undefined },
    { id: 'concerns', label: 'Parent Concerns', icon: <MessageSquareText className="h-4 w-4" />, badge: openConcerns > 0 ? String(openConcerns) : undefined },
    { id: 'details', label: 'Student Global Search', icon: <Search className="h-4 w-4" />, badge: String(state.students.length) },
  ];

  const handleSaveAttendance = () => {
    const entries = state.students.map((s) => ({
      studentId: s.id,
      status: attDraft[s.id] ?? 'present',
    }));
    markAttendanceBatch(attDate, attSubject, entries, 'Mrs. Priya Nair');
    showToast(`Saved ${attSubject} attendance for ${entries.length} students on ${attDate}. Student portals updated!`);
  };

  const handleAttendanceCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const nextDraft = { ...attDraft };
      let matched = 0;
      for (const line of lines.slice(1)) {
        const [roll, statusRaw] = line.split(',').map((c) => c.trim());
        const stu = state.students.find((s) => s.rollNumber.toLowerCase() === (roll ?? '').toLowerCase());
        if (stu) {
          const st = (statusRaw ?? 'present').toLowerCase();
          nextDraft[stu.id] = st === 'absent' || st === 'a' ? 'absent' : st === 'late' || st === 'l' ? 'late' : 'present';
          matched += 1;
        }
      }
      setAttDraft(nextDraft);
      showToast(`Imported CSV statuses for ${matched} student(s). Click Save Attendance to publish.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePublishMarks = () => {
    const sub = state.subjects.find((s) => s.code === marksSubject) ?? state.subjects[0];
    const batch = state.students
      .map((s) => {
        const draft = marksDraft[s.id];
        const numeric = Number(draft?.marks);
        if (Number.isNaN(numeric) || numeric < 0) return null;
        return {
          examName: examName.trim() || 'Class Test',
          examType,
          subjectCode: sub.code,
          subjectName: sub.name,
          date: attDate,
          studentId: s.id,
          marksObtained: Math.min(maxMarks, numeric),
          maxMarks,
          remarks: draft?.remarks?.trim() || 'Evaluated by faculty.',
          published: true,
          teacherName: sub.teacherName,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (batch.length === 0) return;
    addTestResultsBatch(batch, 'Mrs. Priya Nair');
    showToast(`Published ${batch.length} ${sub.name} marks for ${examName}. Visible on Student Portals!`);
  };

  const handleMarksCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const nextDraft = { ...marksDraft };
      let matched = 0;
      for (const line of lines.slice(1)) {
        const [roll, marks, remarks] = line.split(',').map((c) => c.trim());
        const stu = state.students.find((s) => s.rollNumber.toLowerCase() === (roll ?? '').toLowerCase());
        if (stu && marks) {
          nextDraft[stu.id] = { marks, remarks: remarks || 'Uploaded via CSV' };
          matched += 1;
        }
      }
      setMarksDraft(nextDraft);
      showToast(`Imported marks for ${matched} student(s) from CSV. Click Publish Marks to save.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSelfLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selfReason.trim()) return;
    submitLeaveRequest({
      requesterRole: 'teacher',
      requesterId: 'stf-1',
      requesterName: 'Mrs. Priya Nair',
      classOrDept: 'Mathematics Dept',
      fromDate: selfFrom,
      toDate: selfTo,
      reason: selfReason.trim(),
    });
    setSelfReason('');
    showToast('Self leave application submitted to Super Admin.');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim()) return;
    addStudent({
      rollNumber: newStuRoll.trim(),
      name: newStuName.trim(),
      className: 'Grade 10',
      section: 'A',
      academicYear: '2026–27',
      email: `${newStuName.trim().toLowerCase().replace(/\s+/g, '.')}@oakridgeschool.edu`,
      phone: '+91 98765 43999',
      parentName: newStuParent.trim() || 'Parent Guardian',
      parentPhone: newStuParentPhone.trim(),
      parentEmail: 'parent@mail.com',
      bloodGroup: 'O+',
      dob: '01 Jan 2011',
      address: 'Bengaluru',
      house: 'Sapphire',
    });
    setNewStuName('');
    setNewStuParent('');
    setShowAddStudent(false);
    showToast('New student added to roster.');
  };

  return (
    <CollapsibleShell
      roleLabel="Admin Portal"
      workspaceName={`${state.schoolName} · Operations Admin`}
      userName="Admin Desk"
      userSubtitle="Operations & Approvals"
      navItems={adminNav}
      activeNavId={activeNav}
      onSelectNav={setActiveNav}
      embedded={embedded}
      isEmptyState={isEmpty}
      onToggleEmptyState={() => setIsEmpty((prev) => !prev)}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveNav('leaves')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF0FF] px-3 py-1.5 text-xs font-semibold text-[#3730A3] hover:bg-[#E0E7FF] transition"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Requests ({pendingLeaves})
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('results-publish')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#181824] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3A2557] transition"
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            Publish Results
          </button>
        </div>
      }
    >
      {toast && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
      <LeaveDecisionPopup />

      {/* Header */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F5BFF]">
            Admin Operations &amp; Approvals
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#09090B]">
            {activeNav === 'overview'
              ? 'Student Management Overview'
              : activeNav === 'attendance'
                ? 'Student Attendance Upload'
                : activeNav === 'results'
                  ? 'Test Results & Marks Upload'
                  : activeNav === 'leaves'
                    ? 'Leave Approval & Self Leave'
                    : activeNav === 'concerns'
                      ? 'Parent-Student Concerns'
                      : 'Personal Details Management'}
          </h1>
        </div>
        <span className="rounded-lg border border-[#EAECEF] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-600">
          {state.academicYear}
        </span>
      </div>

      {/* OVERVIEW */}
      {activeNav === 'overview' && (
        <>
          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Total Students', val: state.students.length, sub: 'Grade 10 · A & B', color: '#2F5BFF' },
              { label: 'Avg Attendance', val: overallAtt.percentage, suffix: '%', sub: `${overallAtt.totalDays} records logged`, color: '#10B981' },
              { label: 'Avg Test Score', val: overallScore.averagePct, suffix: '%', sub: `${overallScore.testsCount} published marks`, color: '#7C5CFF' },
              { label: 'Pending Actions', val: pendingLeaves + openConcerns, sub: `${pendingLeaves} leaves · ${openConcerns} concerns`, color: '#F59E0B' },
            ].map((kpi) => (
              <div key={kpi.label} className="swiss-card p-5 flex items-end justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-zinc-500">{kpi.label}</div>
                  <div className="mt-2 text-3xl font-extrabold tracking-tight text-[#09090B]">
                    <AnimatedNumber value={kpi.val} suffix={kpi.suffix ?? ''} />
                  </div>
                  <div className="mt-1 text-[11px] font-medium text-zinc-400">{kpi.sub}</div>
                </div>
                <MiniSparkline color={kpi.color} empty={isEmpty} />
              </div>
            ))}
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 mb-6">
            <div className="swiss-card p-6 xl:col-span-7">
              <SchoolVelocityChart isEmpty={isEmpty} />
            </div>
            <div className="swiss-card p-6 xl:col-span-5">
              <h2 className="text-sm font-bold text-[#09090B]">Test Score Distribution</h2>
              <p className="text-xs text-zinc-500">Live grade breakdown across published exams</p>
              <div className="mt-5 space-y-3.5">
                {Object.entries(gradeBuckets).map(([label, count], idx) => {
                  const widthPct = count > 0 ? Math.max(8, Math.round((count / maxBucket) * 100)) : 0;
                  const barColors = ['#10B981', '#2F5BFF', '#4F46E5', '#F59E0B', '#F43F5E'];
                  return (
                    <div key={label}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-semibold text-zinc-700">{label}</span>
                        <span className="font-bold text-[#09090B] tabular-nums">{count}</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-zinc-100">
                        <div className="h-full rounded-full" style={{ width: `${widthPct}%`, backgroundColor: barColors[idx] }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <section className="swiss-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#EAECEF] px-6 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#09090B]">Student Attendance &amp; Marks Ledger</h2>
                <p className="text-xs text-zinc-500">Live computed percentages visible to students &amp; parents</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNav('attendance')}
                className="text-xs font-semibold text-[#2F5BFF] hover:underline"
              >
                Mark Today →
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Attendance %</th>
                    <th className="px-4 py-3">Avg Marks</th>
                    <th className="px-4 py-3">Parent Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                  {state.students.map((s) => {
                    const sa = computeAttendanceSummary(isEmpty ? [] : state.attendance, s.id);
                    const ss = computeScoreAverage(isEmpty ? [] : state.testResults, s.id);
                    return (
                      <tr key={s.id} className="hover:bg-[#FAFAFC] transition">
                        <td className="px-6 py-3.5">
                          <div className="font-bold text-[#09090B]">{s.name}</div>
                          <div className="font-mono text-[11px] text-zinc-400">{s.rollNumber}</div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-zinc-600">{s.className} · {s.section}</td>
                        <td className="px-4 py-3.5">
                          <StatusBadge
                            label={`${sa.percentage}% (${sa.presentDays + sa.lateDays}/${sa.totalDays})`}
                            tone={sa.percentage >= 75 ? 'eligible' : sa.percentage >= 50 ? 'review' : 'ineligible'}
                          />
                        </td>
                        <td className="px-4 py-3.5 text-xs font-extrabold text-[#09090B] tabular-nums">
                          {ss.testsCount > 0 ? `${ss.averagePct}% (${ss.grade})` : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-zinc-500">{s.parentPhone}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* ATTENDANCE UPLOAD */}
      {activeNav === 'attendance' && (
        <section className="swiss-card p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EAECEF] pb-5">
            <div className="flex flex-wrap items-end gap-3">
              <label className="space-y-1 text-xs">
                <span className="font-bold text-zinc-600">Date</span>
                <input
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="block rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-bold text-zinc-600">Subject</span>
                <select
                  value={attSubject}
                  onChange={(e) => setAttSubject(e.target.value)}
                  className="block rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
                >
                  {state.subjects.map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() =>
                  setAttDraft(Object.fromEntries(state.students.map((s) => [s.id, 'present'])))
                }
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition"
              >
                Mark All Present
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input ref={attCsvRef} type="file" accept=".csv" onChange={handleAttendanceCsv} className="hidden" />
              <button
                type="button"
                onClick={() => attCsvRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-[#2F5BFF] transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#2F5BFF]" /> Import CSV
              </button>
              <button
                type="button"
                onClick={handleSaveAttendance}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white hover:bg-[#3A2557] transition"
              >
                <Upload className="h-3.5 w-3.5" /> Save Attendance
              </button>
            </div>
          </div>

          <p className="text-[11.5px] text-zinc-500">
            CSV format: <code className="rounded bg-zinc-100 px-1.5 py-0.5">rollNumber,status</code> (e.g. <code className="rounded bg-zinc-100 px-1.5 py-0.5">SCH-10A-001,present</code>). Saving updates every student&apos;s live Attendance % immediately.
          </p>

          <div className="divide-y divide-[#EAECEF]">
            {state.students.map((stu) => {
              const current = attDraft[stu.id] ?? 'present';
              const livePct = computeAttendanceSummary(state.attendance, stu.id).percentage;
              return (
                <div key={stu.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <div className="text-sm font-bold text-[#09090B]">{stu.name}</div>
                    <div className="text-xs text-zinc-500">
                      {stu.rollNumber} · Current Attendance: <strong className="text-[#09090B]">{livePct}%</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['present', 'late', 'absent'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setAttDraft((prev) => ({ ...prev, [stu.id]: status }))}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
                          current === status
                            ? status === 'present'
                              ? 'bg-emerald-600 text-white'
                              : status === 'late'
                                ? 'bg-amber-500 text-white'
                                : 'bg-rose-600 text-white'
                            : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TEST RESULTS UPLOAD */}
      {activeNav === 'results' && (
        <section className="swiss-card p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 border-b border-[#EAECEF] pb-5">
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Exam Name</span>
              <input
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Exam Type</span>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value as typeof examType)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
              >
                {['Unit Test', 'Mid Term', 'Final Exam', 'Lab Practical'].map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Subject</span>
              <select
                value={marksSubject}
                onChange={(e) => setMarksSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
              >
                {state.subjects.map((sub) => (
                  <option key={sub.code} value={sub.code}>{sub.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Max Marks</span>
              <input
                type="number"
                min={10}
                max={200}
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value) || 100)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold outline-none focus:border-[#2F5BFF]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11.5px] text-zinc-500">
              CSV format: <code className="rounded bg-zinc-100 px-1.5 py-0.5">rollNumber,marks,remarks</code>
            </p>
            <div className="flex items-center gap-2">
              <input ref={marksCsvRef} type="file" accept=".csv" onChange={handleMarksCsv} className="hidden" />
              <button
                type="button"
                onClick={() => marksCsvRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAECEF] bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 hover:border-[#2F5BFF] transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-[#2F5BFF]" /> Import Marks CSV
              </button>
              <button
                type="button"
                onClick={handlePublishMarks}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white hover:bg-[#3A2557] transition"
              >
                <Upload className="h-3.5 w-3.5" /> Publish Results
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Marks (/{maxMarks})</th>
                  <th className="px-4 py-3">Live Grade</th>
                  <th className="px-4 py-3">Teacher Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {state.students.map((stu) => {
                  const row = marksDraft[stu.id] ?? { marks: '', remarks: '' };
                  const num = Number(row.marks);
                  const pct = !Number.isNaN(num) && maxMarks > 0 ? Math.round((num / maxMarks) * 100) : 0;
                  return (
                    <tr key={stu.id}>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#09090B]">{stu.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">{stu.rollNumber}</div>
                      </td>
                      <td className="px-4 py-3 w-36">
                        <input
                          type="number"
                          min={0}
                          max={maxMarks}
                          value={row.marks}
                          onChange={(e) =>
                            setMarksDraft((p) => ({
                              ...p,
                              [stu.id]: { ...row, marks: e.target.value },
                            }))
                          }
                          className="w-24 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold outline-none focus:border-[#2F5BFF] tabular-nums"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-lg bg-[#EEF2FF] px-2.5 py-1 text-xs font-extrabold text-[#3730A3]">
                          {pct}% · {getLetterGrade(pct)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          value={row.remarks}
                          onChange={(e) =>
                            setMarksDraft((p) => ({
                              ...p,
                              [stu.id]: { ...row, remarks: e.target.value },
                            }))
                          }
                          placeholder="Add feedback..."
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-[#2F5BFF]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TEACHER ATTENDANCE (Priority over student attendance for Admin) */}
      {activeNav === 'teacher-attendance' && (
        <section className="swiss-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#09090B]">Daily Teacher Attendance</h2>
              <p className="text-xs text-zinc-500">
                Track &amp; mark attendance for all subject teachers. For individual student attendance, use Student Global Search.
              </p>
            </div>
            <button
              type="button"
              onClick={() => showToast('Saved daily teacher attendance register.')}
              className="rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white"
            >
              Save Teacher Attendance
            </button>
          </div>
          <div className="space-y-2.5">
            {teacherAssignments.map((t) => {
              const cur = teacherAttendance[t.email] ?? 'present';
              return (
                <div
                  key={t.email}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] px-4 py-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#181824]">{t.name}</span>
                      <span className="rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[10.5px] font-bold text-[#3730A3]">
                        {t.subjectName}
                      </span>
                      {t.classTeacherOf && (
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700 border border-emerald-200">
                          Class Teacher: {t.classTeacherOf}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-500">
                      {t.email} · {t.assignedClasses.length} classes assigned
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {(['present', 'absent', 'late'] as AttendanceStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setTeacherAttendanceStatus(t.email, st);
                          showToast(`Marked ${t.name} as ${st}.`);
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                          cur === st
                            ? st === 'present'
                              ? 'bg-emerald-600 text-white'
                              : st === 'absent'
                                ? 'bg-rose-600 text-white'
                                : 'bg-amber-500 text-white'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ASSIGN TEACHERS TO GRADES 1-10 (SECTIONS A, B, C) */}
      {activeNav === 'assign-teachers' && <TeacherAssignmentPanel actorLabel="Admin" />}

      {/* PUBLISH CLASS RESULTS (Admin Bulk Publish once all Class Teachers submit) */}
      {activeNav === 'results-publish' && (
        <section className="swiss-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#09090B]">
                All-Class Results Publishing Gate
              </h2>
              <p className="text-xs text-zinc-500">
                Subject Teachers submit to their Class Teacher → Class Teachers forward each class here → Admin publishes all classes at once.
              </p>
            </div>
            <button
              type="button"
              disabled={!allClassesSubmitted || allClassesPublished}
              onClick={() => {
                publishAllClassResults('Admin');
                showToast('Published verified results for ALL classes to Student & Parent portals!');
              }}
              className="rounded-full bg-[#181824] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#3A2557] disabled:opacity-40 transition"
            >
              {allClassesPublished
                ? '✓ All Classes Published'
                : allClassesSubmitted
                  ? 'Publish Results for All Classes →'
                  : 'Waiting for Class Teachers'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pipelineEntries.map(([classKey, p]) => (
              <div key={classKey} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-extrabold text-[#181824]">{classKey}</div>
                  <StatusBadge
                    label={
                      p.adminPublished
                        ? 'Published'
                        : p.classTeacherSubmitted
                          ? 'Ready for Admin'
                          : 'Pending Class Teacher'
                    }
                    tone={p.adminPublished || p.classTeacherSubmitted ? 'eligible' : 'review'}
                  />
                </div>
                <div className="text-xs text-zinc-600">
                  Subjects submitted by Subject Teachers: <b>{p.subjectsSubmitted.length} / {state.subjects.length}</b>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {state.subjects.map((sub) => {
                    const ok = p.subjectsSubmitted.includes(sub.code);
                    return (
                      <span
                        key={sub.code}
                        className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                          ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {sub.name} {ok ? '✓' : '…'}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* LEAVE APPROVAL & REQUESTS */}
      {activeNav === 'leaves' && (
        <div className="space-y-6">
          <section className="swiss-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#09090B]">All Leave Requests (Teachers &amp; Students)</h2>
                <p className="text-xs text-zinc-500">Approve or reject any leave request regardless of who applied</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 rounded-full bg-[#F4F5FB] p-1">
                {(
                  [
                    ['all', 'All'],
                    ['teacher', 'Teachers'],
                    ['student', 'Students'],
                    ['pending', `Pending (${pendingLeaves})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLeaveFilter(key)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                      leaveFilter === key ? 'bg-[#181824] text-white' : 'text-slate-600 hover:text-[#181824]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              {state.leaveRequests
                .filter((lv) => {
                  if (leaveFilter === 'teacher') return lv.requesterRole === 'teacher';
                  if (leaveFilter === 'student') return lv.requesterRole === 'student';
                  if (leaveFilter === 'pending') return lv.status === 'pending';
                  return true;
                })
                .map((lv) => (
                <div key={lv.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#09090B]">{lv.requesterName}</span>
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase border ${
                        lv.requesterRole === 'teacher'
                          ? 'bg-[#EEF0FF] text-[#3730A3] border-indigo-200'
                          : 'bg-white text-zinc-500 border-[#EAECEF]'
                      }`}>
                        {lv.requesterRole}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-zinc-600">
                      {lv.classOrDept} · {lv.fromDate} → {lv.toDate}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{lv.reason}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {lv.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            reviewLeaveRequest(lv.id, 'approved', 'Admin');
                            showToast(`Approved ${lv.requesterRole} leave for ${lv.requesterName}.`);
                          }}
                          className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reviewLeaveRequest(lv.id, 'rejected', 'Admin');
                            showToast(`Rejected ${lv.requesterRole} leave for ${lv.requesterName}.`);
                          }}
                          className="rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <>
                        <StatusBadge
                          label={lv.status.charAt(0).toUpperCase() + lv.status.slice(1)}
                          tone={lv.status === 'approved' ? 'eligible' : lv.status === 'rejected' ? 'ineligible' : 'review'}
                        />
                        {getLeaveModifyRemainingMin(lv.reviewedAt) > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const next = lv.status === 'approved' ? 'rejected' : 'approved';
                              reviewLeaveRequest(lv.id, next, 'Admin');
                              showToast(`Modified ${lv.requesterName} leave to ${next}.`);
                            }}
                            className="rounded-full bg-[#EEF0FF] px-3 py-1 text-[11px] font-bold text-[#3730A3] hover:bg-[#E0E7FF] transition"
                          >
                            Modify ({getLeaveModifyRemainingMin(lv.reviewedAt)}m left)
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      )}

      {/* PARENT-STUDENT CONCERNS MANAGEMENT */}
      {activeNav === 'concerns' && (
        <section className="space-y-4">
          {state.concerns.map((c) => (
            <div key={c.id} className="swiss-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-[#09090B]">{c.subject}</span>
                    <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
                      {c.category}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
                    Student: <strong>{c.studentName}</strong> ({c.className}) · Parent: <strong>{c.parentName}</strong> ({c.parentPhone})
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    label={
                      c.status === 'resolved'
                        ? 'Resolved'
                        : c.aiCallStatus === 'completed'
                          ? 'AI Call Completed'
                          : 'AI Call Pending'
                    }
                    tone={c.status === 'resolved' ? 'eligible' : c.aiCallStatus === 'completed' ? 'info' : 'review'}
                  />
                  {c.aiCallStatus !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerAiCallForConcern(c.id);
                        showToast(`Triggered automated AI call to ${c.parentName} (${c.parentPhone}).`);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4338CA]"
                    >
                      <PhoneCall className="h-3.5 w-3.5" /> Run AI Call Now
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-zinc-700">{c.message}</p>

              {c.aiCallTranscript && (
                <div className="rounded-2xl bg-[#EEF2FF] p-4 text-xs text-[#3730A3] border border-[#C7D2FE]">
                  <strong>Automated AI Voice Call Summary:</strong> {c.aiCallTranscript}
                </div>
              )}

              {c.teacherReply ? (
                <div className="rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-800 border border-emerald-200">
                  <strong>Coordinator Reply:</strong> {c.teacherReply}
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={replyDrafts[c.id] ?? ''}
                    onChange={(e) => setReplyDrafts((p) => ({ ...p, [c.id]: e.target.value }))}
                    placeholder="Write response to parent & mark resolved..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs outline-none focus:border-[#2F5BFF]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const reply = (replyDrafts[c.id] ?? '').trim();
                      if (!reply) return;
                      replyToConcern(c.id, reply);
                      setReplyDrafts((p) => ({ ...p, [c.id]: '' }));
                      showToast('Concern resolved and shared with parent.');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white"
                  >
                    <Send className="h-3.5 w-3.5" /> Resolve
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* GLOBAL STUDENT SEARCH & DETAILS */}
      {activeNav === 'details' && (
        <section className="swiss-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECEF] px-6 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Global Student Search (Grades 1–10)</h2>
              <p className="text-xs text-zinc-500">Search any particular student by name, roll number, or class to view attendance &amp; details</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-full bg-[#F4F5FB] px-3.5 py-1.5 border border-slate-200 min-w-[240px]">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search name, roll no, Grade 10..."
                  className="w-full bg-transparent text-xs font-semibold text-[#181824] outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowAddStudent(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#181824] px-4 py-1.5 text-xs font-bold text-white"
              >
                <Users className="h-3.5 w-3.5" /> Add Student
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-4 py-3">Class &amp; Attendance</th>
                  <th className="px-4 py-3">Parent Name</th>
                  <th className="px-4 py-3">Student Phone</th>
                  <th className="px-4 py-3">Parent Phone</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {state.students
                  .filter((stu) => {
                    const q = studentSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      stu.name.toLowerCase().includes(q) ||
                      stu.rollNumber.toLowerCase().includes(q) ||
                      `${stu.className} ${stu.section}`.toLowerCase().includes(q)
                    );
                  })
                  .slice(0, 25)
                  .map((stu) => {
                  const isEd = editingStuId === stu.id;
                  const att = computeAttendanceSummary(state.attendance, stu.id);
                  const sc = computeScoreAverage(state.testResults, stu.id);
                  return (
                    <tr key={stu.id} className="hover:bg-[#FAFAFC]">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-[#09090B]">{stu.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">{stu.rollNumber}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-bold text-[#181824]">{stu.className} · {stu.section}</div>
                        <div className="text-[11px] text-slate-500">Att: {att.percentage}% · Avg: {sc.averagePct}%</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-zinc-700">{stu.parentName}</td>
                      <td className="px-4 py-3.5 text-xs">
                        {isEd ? (
                          <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
                        ) : (
                          stu.phone
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {isEd ? (
                          <input value={editParentPhone} onChange={(e) => setEditParentPhone(e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1 text-xs" />
                        ) : (
                          stu.parentPhone
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {isEd ? (
                          <button
                            type="button"
                            onClick={() => {
                              updateStudent(stu.id, { phone: editPhone, parentPhone: editParentPhone });
                              setEditingStuId(null);
                              showToast(`Updated details for ${stu.name}.`);
                            }}
                            className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStuId(stu.id);
                              setEditPhone(stu.phone);
                              setEditParentPhone(stu.parentPhone);
                            }}
                            className="rounded-lg border border-[#EAECEF] bg-white px-3 py-1 text-xs font-bold text-zinc-700 hover:border-[#2F5BFF]"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ADD STUDENT DRAWER */}
      {showAddStudent && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-zinc-950/35 backdrop-blur-xs" onClick={() => setShowAddStudent(false)} />
          <form onSubmit={handleAddStudent} className="relative z-10 h-full w-full max-w-md bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAECEF] pb-4">
              <h3 className="text-lg font-extrabold text-[#09090B]">Enroll New Student</h3>
              <button type="button" onClick={() => setShowAddStudent(false)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Full Name</span>
              <input required value={newStuName} onChange={(e) => setNewStuName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Roll Number</span>
              <input required value={newStuRoll} onChange={(e) => setNewStuRoll(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Parent / Guardian Name</span>
              <input required value={newStuParent} onChange={(e) => setNewStuParent(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Parent Phone (for AI Calls)</span>
              <input required value={newStuParentPhone} onChange={(e) => setNewStuParentPhone(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <button type="submit" className="w-full rounded-full bg-[#181824] py-3 text-xs font-bold text-white hover:bg-[#3A2557]">
              Save Student
            </button>
          </form>
        </div>
      )}
    </CollapsibleShell>
  );
}
