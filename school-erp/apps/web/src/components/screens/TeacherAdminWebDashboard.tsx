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
import { StatusBadge } from '../ds/StatusBadge';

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

  const adminNav: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'attendance', label: 'Attendance Upload', icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'results', label: 'Test Results Upload', icon: <BookOpenCheck className="h-4 w-4" /> },
    { id: 'leaves', label: 'Leave Approval', icon: <CalendarDays className="h-4 w-4" />, badge: pendingLeaves > 0 ? String(pendingLeaves) : undefined },
    { id: 'concerns', label: 'Parent Concerns', icon: <MessageSquareText className="h-4 w-4" />, badge: openConcerns > 0 ? String(openConcerns) : undefined },
    { id: 'details', label: 'Personal Details', icon: <UserCog className="h-4 w-4" />, badge: String(state.students.length) },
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
      roleLabel="Admin / Teacher"
      workspaceName={`${state.schoolName} · Student Management`}
      userName="Mrs. Priya Nair"
      userSubtitle="Class Coordinator · 10A"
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
            onClick={() => setActiveNav('attendance')}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-[#EAECEF] bg-white px-3 py-1.5 text-xs font-semibold text-[#09090B] hover:border-[#2F5BFF] transition"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 text-[#2F5BFF]" />
            Mark Attendance
          </button>
          <button
            type="button"
            onClick={() => setActiveNav('results')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#181824] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#3A2557] transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Upload Marks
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

      {/* Header */}
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#2F5BFF]">
            Teacher &amp; Admin Operations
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

      {/* LEAVE APPROVAL & SELF LEAVE */}
      {activeNav === 'leaves' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="swiss-card p-6 xl:col-span-8 space-y-4">
            <h2 className="text-sm font-bold text-[#09090B]">Leave Requests Queue</h2>
            <div className="space-y-3">
              {state.leaveRequests.map((lv) => (
                <div key={lv.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#09090B]">{lv.requesterName}</span>
                      <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-500 border border-[#EAECEF]">
                        {lv.requesterRole}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-semibold text-zinc-600">
                      {lv.classOrDept} · {lv.fromDate} → {lv.toDate}
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{lv.reason}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {lv.status === 'pending' && lv.requesterRole === 'student' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            reviewLeaveRequest(lv.id, 'approved', 'Mrs. Priya Nair');
                            showToast(`Approved leave for ${lv.requesterName}.`);
                          }}
                          className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reviewLeaveRequest(lv.id, 'rejected', 'Mrs. Priya Nair');
                            showToast(`Rejected leave for ${lv.requesterName}.`);
                          }}
                          className="rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700 border border-rose-200 hover:bg-rose-100"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <StatusBadge
                        label={lv.status.charAt(0).toUpperCase() + lv.status.slice(1)}
                        tone={lv.status === 'approved' ? 'eligible' : lv.status === 'rejected' ? 'ineligible' : 'review'}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <form onSubmit={handleSelfLeave} className="swiss-card p-6 xl:col-span-4 space-y-4 h-fit">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Self Leave Submission</h2>
              <p className="text-xs text-zinc-500">Submit your own teacher leave to Super Admin</p>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">From Date</span>
              <input type="date" value={selfFrom} onChange={(e) => setSelfFrom(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">To Date</span>
              <input type="date" value={selfTo} onChange={(e) => setSelfTo(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-semibold" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Reason</span>
              <textarea rows={3} required value={selfReason} onChange={(e) => setSelfReason(e.target.value)} placeholder="Personal / medical reason..." className="w-full rounded-xl border border-slate-200 px-3 py-2" />
            </label>
            <button type="submit" className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white hover:bg-[#3A2557]">
              Submit My Leave
            </button>
          </form>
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

      {/* PERSONAL DETAILS MANAGEMENT */}
      {activeNav === 'details' && (
        <section className="swiss-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EAECEF] px-6 py-4">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Student Personal Details Directory</h2>
              <p className="text-xs text-zinc-500">Edit contact info used for notices &amp; automated AI calls</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddStudent(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#181824] px-4 py-1.5 text-xs font-bold text-white"
            >
              <Users className="h-3.5 w-3.5" /> Add Student
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-4 py-3">Parent Name</th>
                  <th className="px-4 py-3">Student Phone</th>
                  <th className="px-4 py-3">Parent Phone</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {state.students.map((stu) => {
                  const isEd = editingStuId === stu.id;
                  return (
                    <tr key={stu.id} className="hover:bg-[#FAFAFC]">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-[#09090B]">{stu.name}</div>
                        <div className="font-mono text-[11px] text-zinc-400">{stu.rollNumber}</div>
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
