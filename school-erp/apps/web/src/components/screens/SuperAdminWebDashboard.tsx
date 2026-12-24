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
  Plus,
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
import { StatusBadge } from '../ds/StatusBadge';

type SuperNavId =
  | 'overview'
  | 'fees'
  | 'timetable'
  | 'students'
  | 'school'
  | 'staff'
  | 'attendance'
  | 'exams'
  | 'reports'
  | 'calendar';

export function SuperAdminWebDashboard({ embedded = false }: { embedded?: boolean }) {
  const {
    state,
    recordFeePayment,
    addBranch,
    toggleBranchStatus,
    addStaffMember,
    addHoliday,
    deleteHoliday,
    addTimetableSlot,
  } = useSchoolErp();

  const [isEmpty, setIsEmpty] = useState(false);
  const [activeNav, setActiveNav] = useState<SuperNavId>('overview');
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

  const superAdminNav: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: <Globe2 className="h-4 w-4" /> },
    { id: 'fees', label: 'Fee Management', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'timetable', label: 'Timetable Management', icon: <Clock className="h-4 w-4" /> },
    { id: 'students', label: 'Student Management', icon: <Users className="h-4 w-4" />, badge: String(state.students.length) },
    { id: 'school', label: 'School Management', icon: <Building className="h-4 w-4" />, badge: String(state.branches.length) },
    { id: 'staff', label: 'Staff Management', icon: <UserPlus className="h-4 w-4" />, badge: String(state.staff.length) },
    { id: 'attendance', label: 'Attendance Management', icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: 'exams', label: 'Examination Management', icon: <BookOpenCheck className="h-4 w-4" /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'calendar', label: 'Holidays & Calendar', icon: <CalendarDays className="h-4 w-4" /> },
  ];

  const totalFees = state.fees.reduce((s, f) => s + f.amount, 0);
  const collectedFees = state.fees.reduce((s, f) => s + f.paidAmount, 0);
  const totalBranchStudents = state.branches.reduce((s, b) => s + b.studentCount, 0);
  const overallAtt = computeAttendanceSummary(isEmpty ? [] : state.attendance);
  const overallScore = computeScoreAverage(isEmpty ? [] : state.testResults);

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
      workspaceName="School Group Control Plane"
      userName="Dr. Kavita"
      userSubtitle="Principal & Super Admin"
      navItems={superAdminNav}
      activeNavId={activeNav}
      onSelectNav={(id) => setActiveNav(id as SuperNavId)}
      embedded={embedded}
      darkRail
      isEmptyState={isEmpty}
      onToggleEmptyState={() => setIsEmpty((prev) => !prev)}
      headerActions={
        <button
          type="button"
          onClick={() => setShowProvisionDrawer(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2F5BFF] transition"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Campus
        </button>
      }
    >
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

      {/* STUDENTS / ATTENDANCE / EXAMS */}
      {(activeNav === 'students' || activeNav === 'attendance' || activeNav === 'exams') && (
        <section className="swiss-card overflow-hidden">
          <div className="border-b border-[#EAECEF] px-6 py-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#09090B]">
              {activeNav === 'exams' ? 'Published Examination Results' : 'School-Wide Student & Attendance Roster'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            {activeNav === 'exams' ? (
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
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAFAFC] text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-6 py-3">Student</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">Attendance %</th>
                    <th className="px-4 py-3">Avg Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECEF]">
                  {state.students.map((s) => {
                    const sa = computeAttendanceSummary(state.attendance, s.id);
                    const ss = computeScoreAverage(state.testResults, s.id);
                    return (
                      <tr key={s.id}>
                        <td className="px-6 py-3"><div className="font-bold">{s.name}</div><div className="font-mono text-[11px] text-zinc-400">{s.rollNumber}</div></td>
                        <td className="px-4 py-3 text-xs">{s.className} · {s.section}</td>
                        <td className="px-4 py-3"><StatusBadge label={`${sa.percentage}%`} tone={sa.percentage >= 75 ? 'eligible' : sa.percentage >= 50 ? 'review' : 'ineligible'} /></td>
                        <td className="px-4 py-3 text-xs font-extrabold">{ss.averagePct}% ({ss.grade})</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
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
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#181824] px-4 py-2 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" /> Download CSV Report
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
