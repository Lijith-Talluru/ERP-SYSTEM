'use client';

import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpenCheck,
  Building,
  CalendarCheck2,
  CalendarDays,
  Clock,
  CreditCard,
  Download,
  Globe2,
  MessageSquareText,
  PhoneCall,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  computeAttendanceSummary,
  computeScoreAverage,
  getLetterGrade,
} from '@school-erp/design-system';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AnimatedNumber } from '../ds/AnimatedNumber';
import { CollapsibleShell, type NavItem } from '../ds/CollapsibleShell';
import { SchoolVelocityChart } from '../ds/ErpCharts';
import { getLeaveModifyRemainingMin, LeaveDecisionPopup } from '../ds/LeaveDecisionPopup';
import { StatusBadge } from '../ds/StatusBadge';
import { TeacherAssignmentPanel } from '../ds/TeacherAssignmentPanel';

type SuperNavId =
  | 'overview'
  | 'requests'
  | 'assign-teachers'
  | 'fees'
  | 'timetable'
  | 'students'
  | 'school'
  | 'staff'
  | 'attendance'
  | 'exams'
  | 'reports'
  | 'calendar'
  | 'audit';

export function SuperAdminWebDashboard({ embedded = false }: { embedded?: boolean }) {
  const {
    state,
    resultPipeline,
    teacherAssignments,
    teacherAttendance,
    setTeacherAttendanceStatus,
    substitutions,
    assignSubstituteTeacher,
    promoteClassStudents,
    ptmBookings,
    syllabusProgress,
    publishAllClassResults,
    addHomework,
    recordFeePayment,
    addBranch,
    toggleBranchStatus,
    addStaffMember,
    addHoliday,
    deleteHoliday,
    addTimetableSlot,
    reviewLeaveRequest,
    triggerAiCallForConcern,
    replyToConcern,
  } = useSchoolErp();

  const [isEmpty, setIsEmpty] = useState(false);
  const [activeNav, setActiveNav] = useState<SuperNavId>('overview');
  const [reqFilter, setReqFilter] = useState<'all' | 'teacher' | 'student' | 'concerns'>('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [promoteGrade, setPromoteGrade] = useState(9);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeBody, setNoticeBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };
  const [showProvisionDrawer, setShowProvisionDrawer] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchCity, setNewBranchCity] = useState('');
  const [newBranchPrincipal, setNewBranchPrincipal] = useState('');

  // Staff modal
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffDept, setNewStaffDept] = useState('Mathematics');
  const [newStaffRole, setNewStaffRole] = useState('Faculty');

  // Holiday form
  const [holTitle, setHolTitle] = useState('');
  const [holDate, setHolDate] = useState('2027-02-14');
  const [holType, setHolType] = useState<'holiday' | 'exam' | 'event' | 'ptm'>('holiday');

  // Timetable slot form
  const [ttDay, setTtDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'>('Wed');
  const [ttPeriod, setTtPeriod] = useState(2);
  const [ttSubjectCode, setTtSubjectCode] = useState('MATH');

  const pendingLeavesCount = state.leaveRequests.filter((l) => l.status === 'pending').length;
  const openConcernsCount = state.concerns.filter((c) => c.status !== 'resolved').length;
  const totalPendingRequests = pendingLeavesCount + openConcernsCount;

  const superAdminNav: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Globe2 className="h-4 w-4" /> },
    { id: 'requests', label: 'Requests & Leaves', icon: <CalendarDays className="h-4 w-4" />, badge: totalPendingRequests > 0 ? String(totalPendingRequests) : undefined },
    { id: 'assign-teachers', label: 'Assign Teachers (1–10)', icon: <Users className="h-4 w-4" />, badge: '30' },
    { id: 'fees', label: 'Fee Management', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'timetable', label: 'Timetable Management', icon: <Clock className="h-4 w-4" /> },
    { id: 'students', label: 'Student Global Search', icon: <Search className="h-4 w-4" />, badge: String(state.students.length) },
    { id: 'school', label: 'School Management', icon: <Building className="h-4 w-4" />, badge: String(state.branches.length) },
    { id: 'staff', label: 'Staff Management', icon: <UserPlus className="h-4 w-4" />, badge: String(state.staff.length) },
    { id: 'attendance', label: 'Teacher Attendance', icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'exams', label: 'Publish Class Results', icon: <BookOpenCheck className="h-4 w-4" /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'calendar', label: 'Holidays & Calendar', icon: <CalendarDays className="h-4 w-4" /> },
    { id: 'audit', label: 'Audit Log & PTM', icon: <ShieldCheck className="h-4 w-4" />, badge: String(state.auditLog.length) },
  ];

  const totalFees = state.fees.reduce((s, f) => s + f.amount, 0);
  const collectedFees = state.fees.reduce((s, f) => s + f.paidAmount, 0);
  const totalBranchStudents = state.branches.reduce((s, b) => s + b.studentCount, 0);
  const overallAtt = computeAttendanceSummary(isEmpty ? [] : state.attendance);
  const overallScore = computeScoreAverage(isEmpty ? [] : state.testResults);

  const downloadCsv = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAttendanceCsv = () => {
    const header = 'Date,StudentId,Subject,Status,MarkedBy\n';
    const rows = state.attendance
      .map((a) => `${a.date},${a.studentId},${a.subjectCode},${a.status},"${a.markedBy}"`)
      .join('\n');
    downloadCsv('oakridge-attendance-register.csv', header + rows);
  };

  const handleExportFeesCsv = () => {
    const header = 'Student,StudentId,Term,Amount,PaidAmount,DueDate,Status\n';
    const rows = state.fees
      .map((f) => `"${f.studentName}",${f.studentId},"${f.term}",${f.amount},${f.paidAmount},${f.dueDate},${f.status}`)
      .join('\n');
    downloadCsv('oakridge-fee-register.csv', header + rows);
  };

  const handleExportCsv = () => {
    const header = 'RollNumber,Name,Class,AttendancePct,AvgScorePct,Grade\n';
    const rows = state.students
      .map((s) => {
        const a = computeAttendanceSummary(state.attendance, s.id).percentage;
        const r = computeScoreAverage(state.testResults, s.id);
        return `${s.rollNumber},${s.name},${s.className} ${s.section},${a},${r.averagePct},${r.grade}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'school-erp-report.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleProvisionBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    addBranch({
      name: newBranchName.trim(),
      code: `OAK-${(newBranchCity || 'IND').slice(0, 3).toUpperCase()}-0${state.branches.length + 1}`,
      city: newBranchCity.trim() || 'Bengaluru',
      principal: newBranchPrincipal.trim() || 'Principal Appointed',
      studentCount: 0,
      teacherCount: 0,
      status: 'onboarding',
      plan: 'K-12 Pro',
    });
    setNewBranchName('');
    setNewBranchCity('');
    setNewBranchPrincipal('');
    setShowProvisionDrawer(false);
  };

  return (
    <CollapsibleShell
      roleLabel="Super Admin"
      workspaceName="Super Admin Control Plane"
      userName="Dr. Vikram Rao"
      userSubtitle="Super Admin · School Head"
      navItems={superAdminNav}
      activeNavId={activeNav}
      onSelectNav={(id) => setActiveNav(id as SuperNavId)}
      embedded={embedded}
      darkRail
      isEmptyState={isEmpty}
      onToggleEmptyState={() => setIsEmpty((prev) => !prev)}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveNav('requests')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EEF0FF] px-3 py-1.5 text-xs font-semibold text-[#3730A3] hover:bg-[#E0E7FF] transition"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Requests ({totalPendingRequests})
          </button>
          <button
            type="button"
            onClick={() => setShowProvisionDrawer(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#181824] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F5BFF] transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Campus
          </button>
        </div>
      }
    >
      {toast && (
        <div className="mb-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-800">
          {toast}
        </div>
      )}
      <LeaveDecisionPopup />
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C5CFF]">
            Super Admin · 9 Integrated ERP Modules
          </span>
          <h1 className="mt-0.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#09090B]">
            {superAdminNav.find((n) => n.id === activeNav)?.label ?? 'Overview'}
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          All {state.branches.length} Campuses Synced
        </div>
      </div>

      {/* Top 5 KPIs */}
      <section className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <div className="swiss-card p-4">
          <div className="text-xs font-medium text-zinc-500">Campuses</div>
          <div className="mt-2 text-3xl font-extrabold text-[#09090B]">
            <AnimatedNumber value={state.branches.length} />
          </div>
        </div>
        <div className="swiss-card p-4">
          <div className="text-xs font-medium text-zinc-500">Total Students</div>
          <div className="mt-2 text-3xl font-extrabold text-[#2F5BFF]">
            <AnimatedNumber value={totalBranchStudents} />
          </div>
        </div>
        <div className="swiss-card p-4">
          <div className="text-xs font-medium text-zinc-500">Attendance Rate</div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-700">
            <AnimatedNumber value={overallAtt.percentage} suffix="%" />
          </div>
        </div>
        <div className="swiss-card p-4">
          <div className="text-xs font-medium text-zinc-500">Avg Exam Score</div>
          <div className="mt-2 text-3xl font-extrabold text-[#09090B]">
            <AnimatedNumber value={overallScore.averagePct} suffix="%" />
          </div>
        </div>
        <div className="swiss-card p-4 col-span-2 md:col-span-1">
          <div className="text-xs font-medium text-zinc-500">Fees Collected</div>
          <div className="mt-2 text-2xl font-extrabold text-emerald-700 tabular-nums">
            ₹{(collectedFees / 1000).toFixed(1)}k
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      {activeNav === 'overview' && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <section className="swiss-card overflow-hidden xl:col-span-8">
            <div className="flex items-center justify-between border-b border-[#EAECEF] px-6 py-4">
              <div>
                <h2 className="text-sm font-bold text-[#09090B]">School Branches &amp; Campuses</h2>
                <p className="text-xs text-zinc-500">Live student capacity and status across campuses</p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1 rounded-lg border border-[#EAECEF] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:border-[#2F5BFF]"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Campus</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Students / Staff</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                  {state.branches.map((br) => (
                    <tr key={br.id} className="hover:bg-[#FAFAFC]">
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-[#09090B]">{br.name}</div>
                        <div className="text-xs text-zinc-500">{br.code} · {br.city}</div>
                        <div className="text-[11px] text-zinc-400">{br.principal}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-md bg-[#F0F1FE] px-2 py-1 text-xs font-bold text-[#3730A3]">
                          {br.plan}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#09090B] tabular-nums">
                        {br.studentCount.toLocaleString()} / {br.teacherCount} staff
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          label={br.status.charAt(0).toUpperCase() + br.status.slice(1)}
                          tone={br.status === 'active' ? 'eligible' : br.status === 'onboarding' ? 'review' : 'ineligible'}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => toggleBranchStatus(br.id)}
                          className="rounded-lg border border-[#EAECEF] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:border-[#2F5BFF]"
                        >
                          {br.status === 'suspended' ? 'Activate' : 'Suspend'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="space-y-6 xl:col-span-4">
            <div className="swiss-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#09090B]">Super Admin Notice Broadcast</h2>
              <p className="text-xs text-zinc-500">Send an official circular to all Parents &amp; Teachers.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noticeTitle.trim() || !noticeBody.trim()) return;
                  addHomework({
                    classKey: 'ALL',
                    subjectCode: 'PRINCIPAL',
                    subjectName: 'Principal Circular',
                    title: noticeTitle.trim(),
                    description: noticeBody.trim(),
                    dueDate: new Date().toISOString().slice(0, 10),
                    postedBy: 'Dr. Vikram Rao (Super Admin)',
                  });
                  setNoticeTitle('');
                  setNoticeBody('');
                  showToast('Super Admin circular broadcast to all portals.');
                }}
                className="space-y-2"
              >
                <input
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="Circular title (e.g., Annual Day Rehearsal)"
                  className="w-full rounded-lg border border-[#EAECEF] px-3 py-2 text-xs outline-none focus:border-[#2F5BFF]"
                />
                <textarea
                  rows={2}
                  value={noticeBody}
                  onChange={(e) => setNoticeBody(e.target.value)}
                  placeholder="Official announcement details..."
                  className="w-full rounded-lg border border-[#EAECEF] px-3 py-2 text-xs outline-none focus:border-[#2F5BFF]"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#181824] px-3 py-2 text-xs font-bold text-white hover:bg-[#2F5BFF] transition"
                >
                  <Send className="h-3.5 w-3.5" /> Broadcast Circular
                </button>
              </form>
            </div>

            <div className="swiss-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#09090B]">Pending Requests &amp; Leaves</h2>
                <button
                  type="button"
                  onClick={() => setActiveNav('requests')}
                  className="text-xs font-bold text-[#4F46E5] hover:underline"
                >
                  View All ({totalPendingRequests}) →
                </button>
              </div>
              <div className="space-y-2">
                {state.leaveRequests.filter((l) => l.status === 'pending').slice(0, 3).map((lv) => (
                  <div key={lv.id} className="rounded-xl border border-[#EAECEF] bg-[#FAFAFC] p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#09090B] truncate">{lv.requesterName}</span>
                      <span className="rounded bg-[#EEF0FF] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#3730A3]">
                        {lv.requesterRole}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 truncate">{lv.fromDate} → {lv.toDate} · {lv.reason}</p>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          reviewLeaveRequest(lv.id, 'approved', 'Super Admin');
                          showToast(`Approved ${lv.requesterRole} leave for ${lv.requesterName}.`);
                        }}
                        className="flex-1 rounded-full bg-emerald-600 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          reviewLeaveRequest(lv.id, 'rejected', 'Super Admin');
                          showToast(`Rejected ${lv.requesterRole} leave for ${lv.requesterName}.`);
                        }}
                        className="flex-1 rounded-full bg-rose-50 py-1 text-[11px] font-bold text-rose-700 border border-rose-200 hover:bg-rose-100"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
                {pendingLeavesCount === 0 && (
                  <p className="text-xs text-zinc-500">No pending leave requests.</p>
                )}
              </div>
            </div>

            <div className="swiss-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-[#09090B]">Quick Module Launch</h2>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {superAdminNav.slice(1, 9).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveNav(m.id as SuperNavId)}
                    className="rounded-xl border border-[#EAECEF] bg-[#FAFAFC] px-3 py-2.5 text-left font-bold text-[#09090B] hover:border-[#2F5BFF] hover:text-[#2F5BFF] transition truncate"
                  >
                    {m.label.replace(' Management', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="swiss-card p-5">
              <h2 className="text-sm font-bold text-[#09090B]">Activity &amp; Audit Stream</h2>
              <div className="mt-3 space-y-2.5 max-h-60 overflow-y-auto">
                {state.auditLog.slice(0, 6).map((ev) => (
                  <div key={ev.id} className="rounded-xl border border-[#EAECEF] bg-[#FAFAFC] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#3730A3]">{ev.module}</span>
                      <span className="text-zinc-400">{ev.timestampLabel}</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#09090B]">{ev.action}</p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{ev.actor}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ASSIGN TEACHERS TO GRADES 1-10 (SECTIONS A, B, C) */}
      {activeNav === 'assign-teachers' && <TeacherAssignmentPanel actorLabel="Super Admin" />}

      {/* REQUESTS & LEAVES (Teachers, Students & Parent Concerns) */}
      {activeNav === 'requests' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 rounded-full bg-white p-1.5 shadow-xs border border-[#EAECEF]">
              {(
                [
                  ['all', 'All Requests'],
                  ['teacher', 'Teacher Leaves'],
                  ['student', 'Student Leaves'],
                  ['concerns', `Parent Concerns (${openConcernsCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setReqFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    reqFilter === key ? 'bg-[#181824] text-white' : 'text-slate-600 hover:text-[#181824]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {reqFilter !== 'concerns' && (
            <section className="swiss-card p-6 space-y-4">
              <h2 className="text-sm font-bold text-[#09090B]">Leave Requests (Teachers, Staff &amp; Students)</h2>
              <div className="space-y-3">
                {state.leaveRequests
                  .filter((lv) => {
                    if (reqFilter === 'teacher') return lv.requesterRole === 'teacher';
                    if (reqFilter === 'student') return lv.requesterRole === 'student';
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
                                reviewLeaveRequest(lv.id, 'approved', 'Super Admin');
                                showToast(`Approved ${lv.requesterRole} leave for ${lv.requesterName}.`);
                              }}
                              className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                reviewLeaveRequest(lv.id, 'rejected', 'Super Admin');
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
                                  reviewLeaveRequest(lv.id, next, 'Super Admin');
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
          )}

          {(reqFilter === 'all' || reqFilter === 'concerns') && (
            <section className="swiss-card p-6 space-y-4">
              <h2 className="text-sm font-bold text-[#09090B]">Parent Concerns &amp; AI Call Escalations</h2>
              <div className="space-y-3">
                {state.concerns.map((c) => (
                  <div key={c.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#09090B]">{c.subject}</span>
                          <StatusBadge label={c.category} tone="info" />
                        </div>
                        <div className="mt-1 text-xs font-semibold text-zinc-600">
                          {c.parentName} (Parent of {c.studentName} · {c.className})
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">{c.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          triggerAiCallForConcern(c.id);
                          showToast(`AI call triggered to ${c.parentPhone}.`);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#4F46E5] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4338CA]"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Trigger AI Call
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[c.id] ?? ''}
                        onChange={(e) => setReplyDrafts((p) => ({ ...p, [c.id]: e.target.value }))}
                        placeholder="Write Super Admin response & mark resolved..."
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#4F46E5]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const text = replyDrafts[c.id]?.trim();
                          if (!text) return;
                          replyToConcern(c.id, text);
                          setReplyDrafts((p) => ({ ...p, [c.id]: '' }));
                          showToast(`Replied & resolved concern from ${c.parentName}.`);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#181824] px-4 py-2 text-xs font-bold text-white hover:bg-[#27253B]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Resolve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* FEE MANAGEMENT */}
      {activeNav === 'fees' && (
        <section className="swiss-card overflow-hidden">
          <div className="border-b border-[#EAECEF] px-6 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Fee Collection Ledger</h2>
              <p className="text-xs text-zinc-500">
                Collected ₹{collectedFees.toLocaleString()} of ₹{totalFees.toLocaleString()} ({Math.round((collectedFees / Math.max(1, totalFees)) * 100)}%)
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-4 py-3">Term</th>
                  <th className="px-4 py-3">Paid / Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {state.fees.map((f) => (
                  <tr key={f.id}>
                    <td className="px-6 py-3.5">
                      <div className="font-bold text-[#09090B]">{f.studentName}</div>
                      <div className="text-xs text-zinc-500">{f.className}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-zinc-700">{f.term}</td>
                    <td className="px-4 py-3.5 text-xs font-extrabold tabular-nums">
                      ₹{f.paidAmount.toLocaleString()} / ₹{f.amount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={f.status.toUpperCase()}
                        tone={f.status === 'paid' ? 'eligible' : f.status === 'partial' ? 'review' : 'ineligible'}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {f.status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => recordFeePayment(f.id, f.amount - f.paidAmount)}
                          className="rounded-lg bg-[#181824] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#3A2557]"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TIMETABLE MANAGEMENT */}
      {activeNav === 'timetable' && (
        <section className="swiss-card p-6 space-y-5">
          <div className="flex flex-wrap items-end gap-3 border-b border-[#EAECEF] pb-4">
            <select value={ttDay} onChange={(e) => setTtDay(e.target.value as typeof ttDay)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input type="number" min={1} max={8} value={ttPeriod} onChange={(e) => setTtPeriod(Number(e.target.value) || 1)} className="w-20 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold" />
            <select value={ttSubjectCode} onChange={(e) => setTtSubjectCode(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
              {state.subjects.map((s) => <option key={s.code} value={s.code}>{s.name}</option>)}
            </select>
            <button
              type="button"
              onClick={() => {
                const sub = state.subjects.find((s) => s.code === ttSubjectCode) ?? state.subjects[0];
                addTimetableSlot({
                  day: ttDay,
                  period: ttPeriod,
                  time: `${7 + ttPeriod}:30 – ${8 + ttPeriod}:15`,
                  className: 'Grade 10 · A',
                  subjectCode: sub.code,
                  subjectName: sub.name,
                  teacherName: sub.teacherName,
                  room: sub.room,
                });
              }}
              className="rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white"
            >
              + Assign Period
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {state.timetable.map((slot) => (
              <div key={slot.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#2F5BFF]">
                  <span>{slot.day} · Period {slot.period}</span>
                  <span className="text-zinc-400">{slot.room}</span>
                </div>
                <div className="text-sm font-extrabold text-[#09090B]">{slot.subjectName}</div>
                <div className="text-xs text-zinc-500">{slot.teacherName}</div>
                <div className="text-[11px] font-semibold text-zinc-400">{slot.time}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STAFF MANAGEMENT */}
      {activeNav === 'staff' && (
        <section className="swiss-card p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newStaffName.trim()) return;
              addStaffMember({
                empCode: `EMP-10${state.staff.length + 1}`,
                name: newStaffName.trim(),
                role: newStaffRole,
                department: newStaffDept,
                email: `${newStaffName.trim().toLowerCase().replace(/\s+/g, '.')}@oakridgeschool.edu`,
                phone: '+91 98450 20999',
                assignedClasses: '9A, 10A',
                status: 'active',
              });
              setNewStaffName('');
            }}
            className="flex flex-wrap gap-2 border-b border-[#EAECEF] pb-4"
          >
            <input required value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} placeholder="Teacher name..." className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold" />
            <input value={newStaffDept} onChange={(e) => setNewStaffDept(e.target.value)} placeholder="Department" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold" />
            <input value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value)} placeholder="Role" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold" />
            <button type="submit" className="rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white">+ Add Staff</button>
          </form>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {state.staff.map((st) => (
              <div key={st.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-[#09090B]">{st.name}</div>
                  <div className="text-xs text-zinc-500">{st.role} · {st.department}</div>
                  <div className="text-[11px] text-zinc-400">Classes: {st.assignedClasses}</div>
                </div>
                <StatusBadge label={st.status === 'active' ? 'Active' : 'On Leave'} tone={st.status === 'active' ? 'eligible' : 'review'} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TEACHER ATTENDANCE PRIORITY */}
      {activeNav === 'attendance' && (
        <section className="swiss-card overflow-hidden">
          <div className="border-b border-[#EAECEF] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Faculty &amp; Teacher Attendance (Super Admin Priority)</h2>
              <p className="text-xs text-zinc-500">Mark daily attendance for subject &amp; class teachers</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                Present: {teacherAssignments.filter((t) => (teacherAttendance[t.email] ?? 'present') === 'present').length}
              </span>
              <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
                Late: {teacherAssignments.filter((t) => teacherAttendance[t.email] === 'late').length}
              </span>
              <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-700">
                Absent: {teacherAssignments.filter((t) => teacherAttendance[t.email] === 'absent').length}
              </span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-6 py-3">Teacher</th>
                  <th className="px-4 py-3">Subject &amp; Class Teacher</th>
                  <th className="px-4 py-3">Assigned Classes</th>
                  <th className="px-4 py-3 text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {teacherAssignments.map((t) => {
                  const status = teacherAttendance[t.email] ?? 'present';
                  const approvedTeacherLeave = state.leaveRequests.find(
                    (lv) =>
                      lv.requesterRole === 'teacher' &&
                      lv.status === 'approved' &&
                      lv.requesterName.toLowerCase() === t.name.toLowerCase()
                  );
                  return (
                    <tr key={t.email}>
                      <td className="px-6 py-3.5">
                        <div className="font-bold text-[#09090B]">{t.name}</div>
                        <div className="text-xs text-zinc-500">{t.email}</div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-zinc-700">
                        {t.subjectName}
                        {t.classTeacherOf && (
                          <span className="ml-1.5 rounded bg-[#EEF0FF] px-1.5 py-0.5 text-[10px] font-bold text-[#3730A3]">
                            CT: {t.classTeacherOf}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-zinc-500">
                        {t.assignedClasses.length} classes
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          {approvedTeacherLeave ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-extrabold text-emerald-700">
                              Leave Approved ({approvedTeacherLeave.fromDate} → {approvedTeacherLeave.toDate})
                            </span>
                          ) : (
                            <div className="inline-flex rounded-lg border border-[#EAECEF] bg-[#FAFAFC] p-0.5">
                              {(['present', 'late', 'absent'] as const).map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => {
                                    setTeacherAttendanceStatus(t.email, st);
                                    showToast(`${t.name} marked ${st}.`);
                                  }}
                                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold capitalize transition ${
                                    status === st
                                      ? st === 'present'
                                        ? 'bg-emerald-600 text-white'
                                        : st === 'late'
                                          ? 'bg-amber-500 text-white'
                                          : 'bg-rose-600 text-white'
                                      : 'text-zinc-600 hover:text-zinc-900'
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          )}
                          {(status === 'absent' || Boolean(approvedTeacherLeave)) && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-zinc-400">Substitute:</span>
                              <select
                                value={
                                  substitutions.find((s) => s.absentTeacherEmail === t.email)?.substituteTeacherEmail ?? ''
                                }
                                onChange={(e) => {
                                  if (!e.target.value) return;
                                  assignSubstituteTeacher(t.email, e.target.value, new Date().toISOString().slice(0, 10));
                                  showToast(`Substitute assigned for ${t.name}.`);
                                }}
                                className="rounded-lg border border-[#EAECEF] bg-white px-2 py-1 text-[11px] font-semibold"
                              >
                                <option value="">Select cover…</option>
                                {teacherAssignments
                                  .filter((other) => other.email !== t.email)
                                  .map((other) => (
                                    <option key={other.email} value={other.email}>
                                      {other.name} ({other.subjectCode})
                                    </option>
                                  ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* STUDENT GLOBAL SEARCH */}
      {activeNav === 'students' && (
        <section className="swiss-card overflow-hidden">
          <div className="border-b border-[#EAECEF] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#09090B]">Student Global Search (Grades 1–10)</h2>
              <p className="text-xs text-zinc-500">Search any student across all sections or run end-of-year class promotion</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-[#EAECEF] bg-[#FAFAFC] px-2.5 py-1 text-xs">
                <select
                  value={promoteGrade}
                  onChange={(e) => setPromoteGrade(Number(e.target.value))}
                  className="bg-transparent font-bold outline-none"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                    <option key={g} value={g}>Grade {g} → {g + 1}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const count = promoteClassStudents(promoteGrade);
                    showToast(`Promoted ${count} students from Grade ${promoteGrade} to Grade ${promoteGrade + 1}.`);
                  }}
                  className="rounded-md bg-[#181824] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#2F5BFF]"
                >
                  Promote
                </button>
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#FAFAFC] px-3 py-1.5 min-w-[230px]">
                <Search className="h-3.5 w-3.5 text-zinc-400" />
                <input
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search name, roll no, grade or parent..."
                  className="w-full bg-transparent text-xs font-medium outline-none"
                />
              </div>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-6 py-3">Student</th>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Parent &amp; Phone</th>
                  <th className="px-4 py-3">Attendance %</th>
                  <th className="px-4 py-3">Avg Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAECEF]">
                {state.students
                  .filter((s) => {
                    const q = studentSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      s.name.toLowerCase().includes(q) ||
                      s.rollNumber.toLowerCase().includes(q) ||
                      `${s.className} ${s.section}`.toLowerCase().includes(q) ||
                      s.parentName.toLowerCase().includes(q) ||
                      s.parentPhone.toLowerCase().includes(q)
                    );
                  })
                  .slice(0, 40)
                  .map((s) => {
                    const sa = computeAttendanceSummary(state.attendance, s.id);
                    const ss = computeScoreAverage(state.testResults, s.id);
                    return (
                      <tr key={s.id} className="hover:bg-[#FAFAFC]">
                        <td className="px-6 py-3">
                          <div className="font-bold text-[#09090B]">{s.name}</div>
                          <div className="font-mono text-[11px] text-zinc-400">{s.rollNumber}</div>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold">{s.className} · {s.section}</td>
                        <td className="px-4 py-3 text-xs text-zinc-600">
                          <div className="font-semibold text-[#09090B]">{s.parentName}</div>
                          <div>{s.parentPhone}</div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            label={`${sa.percentage}%`}
                            tone={sa.percentage >= 75 ? 'eligible' : sa.percentage >= 50 ? 'review' : 'ineligible'}
                          />
                        </td>
                        <td className="px-4 py-3 text-xs font-extrabold">{ss.averagePct}% ({ss.grade})</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* PUBLISH CLASS RESULTS & EXAMS */}
      {activeNav === 'exams' && (
        <div className="space-y-6">
          <section className="swiss-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#09090B]">3-Stage Class Results Pipeline (Super Admin Final Publish)</h2>
                <p className="text-xs text-zinc-500">
                  Subject Teachers enter marks &rarr; Class Teacher submits class results &rarr; Super Admin publishes all results together
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  publishAllClassResults('Dr. Vikram Rao (Super Admin)');
                  showToast('All verified class results published to Parent Portals!');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#181824] px-4 py-2 text-xs font-bold text-white hover:bg-[#2F5BFF] transition"
              >
                <BookOpenCheck className="h-3.5 w-3.5" /> Publish All Class Results
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(resultPipeline).map(([cls, pipe]) => (
                <div key={cls} className="rounded-xl border border-[#EAECEF] bg-[#FAFAFC] p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#09090B]">{cls}</span>
                    <StatusBadge
                      label={pipe.adminPublished ? 'Published' : pipe.classTeacherSubmitted ? 'Ready for Super Admin' : 'In Progress'}
                      tone={pipe.adminPublished ? 'eligible' : pipe.classTeacherSubmitted ? 'review' : 'ineligible'}
                    />
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    Subjects submitted: <strong>{pipe.subjectsSubmitted.length}/6</strong> · Class Teacher:{' '}
                    <strong>{pipe.classTeacherSubmitted ? 'Submitted' : 'Pending'}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="swiss-card overflow-hidden">
            <div className="border-b border-[#EAECEF] px-6 py-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#09090B]">Examination Results Ledger</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Exam &amp; Subject</th>
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">Score</th>
                    <th className="px-4 py-3">Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                  {state.testResults.map((r) => {
                    const stu = state.students.find((s) => s.id === r.studentId);
                    const pct = Math.round((r.marksObtained / Math.max(1, r.maxMarks)) * 100);
                    return (
                      <tr key={r.id}>
                        <td className="px-6 py-3"><div className="font-bold">{r.examName}</div><div className="text-xs text-zinc-500">{r.subjectName}</div></td>
                        <td className="px-4 py-3 text-xs font-semibold">{stu?.name ?? r.studentId}</td>
                        <td className="px-4 py-3 text-xs font-extrabold tabular-nums">{r.marksObtained}/{r.maxMarks} ({pct}%)</td>
                        <td className="px-4 py-3"><StatusBadge label={getLetterGrade(pct)} tone={pct >= 80 ? 'eligible' : pct >= 60 ? 'review' : 'ineligible'} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* AUDIT LOG, PTM & SYLLABUS */}
      {activeNav === 'audit' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="swiss-card p-6 space-y-3">
              <h2 className="text-sm font-bold text-[#09090B]">PTM Slot Bookings ({ptmBookings.length})</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {ptmBookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl border border-[#EAECEF] bg-[#FAFAFC] px-3.5 py-2.5 text-xs">
                    <div>
                      <div className="font-bold text-[#09090B]">{b.studentName} ({b.classKey})</div>
                      <div className="text-[11px] text-zinc-500">Parent: {b.parentName} · {b.note}</div>
                    </div>
                    <span className="rounded-full bg-[#EEF0FF] px-2.5 py-1 text-[11px] font-bold text-[#3730A3] shrink-0">
                      {b.date} · {b.slotTime}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="swiss-card p-6 space-y-3">
              <h2 className="text-sm font-bold text-[#09090B]">Syllabus Completion Tracker</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {syllabusProgress.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[#EAECEF] bg-[#FAFAFC] px-3.5 py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#09090B]">{s.subjectName} · {s.classKey}</span>
                      <span className="font-extrabold text-[#4F46E5]">{s.percent}%</span>
                    </div>
                    <div className="text-[11px] text-zinc-500">{s.chapterTitle} · {s.updatedBy}</div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="swiss-card overflow-hidden">
            <div className="border-b border-[#EAECEF] px-6 py-4">
              <h2 className="text-sm font-bold text-[#09090B]">System Audit Log</h2>
              <p className="text-xs text-zinc-500">Tracks leave approvals, teacher assignments, promotions, and result publishing</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Module</th>
                    <th className="px-4 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                  {state.auditLog.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAFAFC]">
                      <td className="px-6 py-3 text-xs font-bold text-[#09090B]">{log.actor}</td>
                      <td className="px-4 py-3 text-xs text-zinc-700">{log.action}</td>
                      <td className="px-4 py-3"><StatusBadge label={log.module} tone="review" /></td>
                      <td className="px-4 py-3 text-right text-xs text-zinc-400">{log.timestampLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SCHOOL MANAGEMENT */}
      {activeNav === 'school' && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {state.branches.map((br) => (
            <div key={br.id} className="swiss-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#2F5BFF]">{br.code}</span>
                <StatusBadge label={br.status} tone={br.status === 'active' ? 'eligible' : br.status === 'onboarding' ? 'review' : 'ineligible'} />
              </div>
              <h3 className="text-lg font-extrabold text-[#09090B]">{br.name}</h3>
              <p className="text-xs text-zinc-500">{br.city} · Principal: {br.principal}</p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="rounded-xl bg-[#FAFAFC] p-3"><div className="text-zinc-400">Students</div><div className="text-lg font-black">{br.studentCount}</div></div>
                <div className="rounded-xl bg-[#FAFAFC] p-3"><div className="text-zinc-400">Teachers</div><div className="text-lg font-black">{br.teacherCount}</div></div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* REPORTS & ANALYTICS */}
      {activeNav === 'reports' && (
        <section className="space-y-6">
          <div className="swiss-card p-6">
            <div className="flex flex-wrap justify-end gap-2 mb-3">
              <button
                type="button"
                onClick={handleExportAttendanceCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#181824] hover:border-[#4F46E5]"
              >
                <Download className="h-3.5 w-3.5" /> Attendance CSV
              </button>
              <button
                type="button"
                onClick={handleExportFeesCsv}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-[#181824] hover:border-[#4F46E5]"
              >
                <Download className="h-3.5 w-3.5" /> Fees CSV
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Student Report CSV
              </button>
            </div>
            <SchoolVelocityChart isEmpty={isEmpty} />
          </div>
          <div className="swiss-card p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#FAFAFC] p-4 flex items-center gap-3">
              <Activity className="h-6 w-6 text-[#2F5BFF]" />
              <div>
                <div className="text-xs text-zinc-500">Attendance Logs</div>
                <div className="text-xl font-black">{state.attendance.length}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAFAFC] p-4 flex items-center gap-3">
              <BookOpenCheck className="h-6 w-6 text-[#7C5CFF]" />
              <div>
                <div className="text-xs text-zinc-500">Published Results</div>
                <div className="text-xl font-black">{state.testResults.length}</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAFAFC] p-4 flex items-center gap-3">
              <CreditCard className="h-6 w-6 text-emerald-600" />
              <div>
                <div className="text-xs text-zinc-500">Fee Realization</div>
                <div className="text-xl font-black">{Math.round((collectedFees / Math.max(1, totalFees)) * 100)}%</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HOLIDAYS & CALENDAR MANAGEMENT */}
      {activeNav === 'calendar' && (
        <section className="swiss-card p-6 space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!holTitle.trim()) return;
              addHoliday({
                title: holTitle.trim(),
                date: holDate,
                type: holType,
                description: `Scheduled by Super Admin (${holType}).`,
              });
              setHolTitle('');
            }}
            className="flex flex-wrap gap-2 border-b border-[#EAECEF] pb-4"
          >
            <input required value={holTitle} onChange={(e) => setHolTitle(e.target.value)} placeholder="Holiday / event title..." className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold flex-1 min-w-[200px]" />
            <input type="date" value={holDate} onChange={(e) => setHolDate(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold" />
            <select value={holType} onChange={(e) => setHolType(e.target.value as typeof holType)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold">
              {['holiday', 'exam', 'event', 'ptm'].map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
            </select>
            <button type="submit" className="rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white">+ Add Event</button>
          </form>
          <div className="space-y-2.5">
            {state.holidays.map((h) => (
              <div key={h.id} className="rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-[#09090B]">{h.title}</div>
                  <div className="text-xs text-zinc-500">{h.date}{h.endDate ? ` → ${h.endDate}` : ''} · {h.description}</div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge label={h.type.toUpperCase()} tone={h.type === 'exam' ? 'review' : h.type === 'holiday' ? 'eligible' : 'info'} />
                  <button type="button" onClick={() => deleteHoliday(h.id)} className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PROVISION CAMPUS DRAWER */}
      {showProvisionDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-zinc-950/35 backdrop-blur-xs" onClick={() => setShowProvisionDrawer(false)} />
          <form onSubmit={handleProvisionBranch} className="relative z-10 h-full w-full max-w-md bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#EAECEF] pb-4">
              <h3 className="text-lg font-extrabold text-[#09090B]">Add School Campus</h3>
              <button type="button" onClick={() => setShowProvisionDrawer(false)} className="text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Campus Name</span>
              <input required value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">City</span>
              <input required value={newBranchCity} onChange={(e) => setNewBranchCity(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="font-bold text-zinc-600">Principal Name</span>
              <input required value={newBranchPrincipal} onChange={(e) => setNewBranchPrincipal(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5" />
            </label>
            <button type="submit" className="w-full rounded-full bg-[#181824] py-3 text-xs font-bold text-white hover:bg-[#3A2557]">
              Create Campus
            </button>
          </form>
        </div>
      )}
    </CollapsibleShell>
  );
}
