'use client';

import React, { useRef, useState } from 'react';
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
  Home,
  PhoneCall,
  User,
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
import type { AuthRole } from '@school-erp/auth';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AbstractLogoMark } from './ds/AbstractLogoMark';
import { OutlineNumber } from './ds/OutlineNumber';
import { StudentAvatar } from './ds/StudentAvatar';
import { StudentIdCardModal } from './ds/StudentIdCardModal';
import { SubjectEmblem } from './ds/SubjectEmblem';
import { AVATARS, ROLE_CONFIGS, ROLE_ORDER } from './auth-flow/data';
import { OtpTwofold, type OtpTwofoldHandle } from './auth-flow/otp-twofold/OtpTwofold';
import { CODE } from './auth-flow/service';

interface MobileDevicePreviewProps {
  platform: 'ios' | 'android';
}

export function MobileDevicePreview({ platform }: MobileDevicePreviewProps) {
  const isAndroid = platform === 'android';
  const { state, signInUser, submitLeaveRequest, raiseConcern, triggerAiCallForConcern } = useSchoolErp();
  const [viewMode, setViewMode] = useState<'app' | 'auth'>('app');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authStep, setAuthStep] = useState<'details' | 'verify' | 'photo'>('details');
  const [authRole, setAuthRole] = useState<AuthRole>('student');
  const [authEmail, setAuthEmail] = useState(ROLE_CONFIGS.student.demoEmail);
  const [authPass, setAuthPass] = useState('oakridge123');
  const [authName, setAuthName] = useState('');
  const [authIdCode, setAuthIdCode] = useState(ROLE_CONFIGS.student.defaultId);
  const [authExtra, setAuthExtra] = useState(ROLE_CONFIGS.student.extraOptions[0]);
  const [authAvatar, setAuthAvatar] = useState(AVATARS[0].src);
  const mobileOtpRef = useRef<OtpTwofoldHandle>(null);

  const [activeTab, setActiveTab] = useState<'home' | 'results' | 'analytics' | 'leave'>('home');
  const [chipFilter, setChipFilter] = useState<'all' | 'strong' | 'watch'>('all');
  const [selectedSubject, setSelectedSubject] = useState<SubjectInfo | null>(null);
  const [isParentMode, setIsParentMode] = useState(false);
  const [showIdCard, setShowIdCard] = useState(false);
  const [leaveReason, setLeaveReason] = useState('');
  const [concernSubject, setConcernSubject] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [dockVisible, setDockVisible] = useState(true);
  const lastScrollTop = useRef(0);

  const student = state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0];
  const attSummary = computeAttendanceSummary(state.attendance, student.id);
  const scoreSummary = computeScoreAverage(state.testResults, student.id);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const current = e.currentTarget.scrollTop;
    if (current > 32 && current > lastScrollTop.current + 5) {
      setDockVisible(false);
    } else if (current < lastScrollTop.current - 5 || current <= 24) {
      setDockVisible(true);
    }
    lastScrollTop.current = current;
  };

  const filteredSubjects = state.subjects.filter((sub) => {
    const pct = computeAttendanceSummary(state.attendance, student.id, sub.code).percentage;
    if (chipFilter === 'strong') return pct >= 75;
    if (chipFilter === 'watch') return pct < 75;
    return true;
  });

  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-[#181824] px-3.5 py-1 text-xs font-bold text-white">
          {isAndroid ? 'Android · Material You' : 'iOS · iPhone'}
        </span>
        <button
          type="button"
          onClick={() => setViewMode((v) => (v === 'app' ? 'auth' : 'app'))}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            viewMode === 'auth' ? 'bg-[#181824] text-white' : 'bg-white text-slate-700 shadow-xs'
          }`}
        >
          {viewMode === 'auth' ? 'View App Home' : 'Mobile Login / Signup'}
        </button>
        {viewMode === 'app' && (
          <button
            type="button"
            onClick={() => setIsParentMode((p) => !p)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              isParentMode ? 'bg-[#4F46E5] text-white' : 'bg-white text-slate-600 shadow-xs'
            }`}
          >
            {isParentMode ? 'Parent Mode' : 'Student Mode'}
          </button>
        )}
      </div>

      {/* Phone Shell */}
      <div
        className={`relative w-[390px] max-w-full overflow-hidden bg-[#F4F4FA] shadow-[0_32px_70px_-18px_rgba(22,20,56,0.34)] ring-[8px] ring-[#161438] ${
          isAndroid ? 'rounded-[34px]' : 'rounded-[48px]'
        }`}
      >
        {isAndroid ? (
          <div className="flex items-center justify-between bg-transparent px-7 pt-3 pb-1 text-[11px] font-semibold text-[#14132B]">
            <span>9:41</span>
            <div className="h-3 w-3 rounded-full bg-[#14132B]" />
            <span>5G · 96%</span>
          </div>
        ) : (
          <div className="flex items-center justify-between bg-transparent px-8 pt-3.5 pb-1.5 text-[12px] font-bold text-[#14132B]">
            <span>9:41</span>
            <div className="h-5 w-24 rounded-full bg-[#14132B]" />
            <span>5G</span>
          </div>
        )}

        {/* Screen Canvas */}
        <div
          onScroll={handleScroll}
          className="h-[650px] overflow-y-auto px-4 pt-2 pb-24"
          style={{
            background:
              'radial-gradient(95% 260px at 88% 6%, rgba(124, 58, 237, 0.16) 0%, transparent 70%), radial-gradient(85% 240px at 10% 42%, rgba(79, 70, 229, 0.12) 0%, transparent 70%), radial-gradient(90% 220px at 55% 95%, rgba(139, 92, 246, 0.14) 0%, transparent 72%), #F4F4FA',
          }}
        >
          {viewMode === 'auth' ? (
            <div className="space-y-4 pb-6">
              {/* Mobile Hero */}
              <div
                className="relative overflow-hidden rounded-[24px] p-4 text-white"
                style={{ background: 'linear-gradient(135deg, #181824 0%, #27253B 62%, #3B355B 100%)' }}
              >
                <div className="flex items-center justify-between">
                  <AbstractLogoMark size={28} />
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                    {ROLE_CONFIGS[authRole].panelChip}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-extrabold leading-tight">
                  {ROLE_CONFIGS[authRole].panelHeadline[0]} {ROLE_CONFIGS[authRole].panelHeadline[1]}
                </h2>
                <p className="mt-1 text-[11px] text-white/75">{ROLE_CONFIGS[authRole].loginSubtitle}</p>
              </div>

              {/* Log in / Sign up Switch */}
              <div className="grid grid-cols-2 rounded-full bg-white p-1 shadow-xs">
                {(['login', 'signup'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setAuthMode(m);
                      setAuthStep('details');
                    }}
                    className={`rounded-full py-1.5 text-xs font-bold transition ${
                      authMode === m ? 'bg-[#181824] text-white' : 'text-slate-500'
                    }`}
                  >
                    {m === 'login' ? 'Log in' : 'Sign up'}
                  </button>
                ))}
              </div>

              {/* 4-Role Pills */}
              <div className="grid grid-cols-4 gap-1 rounded-full bg-white p-1 shadow-xs">
                {ROLE_ORDER.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setAuthRole(r);
                      setAuthEmail(ROLE_CONFIGS[r].demoEmail);
                      setAuthIdCode(ROLE_CONFIGS[r].defaultId);
                      setAuthExtra(ROLE_CONFIGS[r].extraOptions[0]);
                    }}
                    className={`rounded-full py-1.5 text-[10.5px] font-bold transition ${
                      authRole === r ? 'bg-[#181824] text-white' : 'text-slate-600'
                    }`}
                  >
                    {ROLE_CONFIGS[r].shortLabel}
                  </button>
                ))}
              </div>

              {authMode === 'login' ? (
                <div className="space-y-2.5 rounded-[22px] bg-white p-4 shadow-xs">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">
                      {ROLE_CONFIGS[authRole].shortLabel} Email
                    </div>
                    <input
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#F4F5FB] px-3 py-2 text-xs font-semibold text-[#181824] outline-none"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">Password</div>
                    <input
                      type="password"
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-[#F4F5FB] px-3 py-2 text-xs font-semibold text-[#181824] outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      signInUser({
                        name: ROLE_CONFIGS[authRole].label,
                        email: authEmail,
                        username: authEmail.split('@')[0] || 'member',
                        role: authRole,
                        idCode: authIdCode,
                        extraOption: authExtra,
                        photo: '/student-avatar.jpg',
                      });
                      setIsParentMode(authRole === 'parent');
                      setViewMode('app');
                    }}
                    className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white shadow-sm"
                  >
                    Log in as {ROLE_CONFIGS[authRole].shortLabel}
                  </button>
                </div>
              ) : (
                <div className="space-y-3 rounded-[22px] bg-white p-4 shadow-xs">
                  {authStep === 'details' && (
                    <>
                      <input
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded-xl bg-[#F4F5FB] px-3 py-2 text-xs font-semibold text-[#181824] outline-none"
                      />
                      <input
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="School email"
                        className="w-full rounded-xl bg-[#F4F5FB] px-3 py-2 text-xs font-semibold text-[#181824] outline-none"
                      />
                      <input
                        value={authIdCode}
                        onChange={(e) => setAuthIdCode(e.target.value)}
                        placeholder={ROLE_CONFIGS[authRole].idLabel}
                        className="w-full rounded-xl bg-[#F4F5FB] px-3 py-2 text-xs font-semibold text-[#181824] outline-none"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        {ROLE_CONFIGS[authRole].extraOptions.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAuthExtra(opt)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              authExtra === opt ? 'bg-[#EEF0FF] text-[#3730A3]' : 'bg-[#F4F5FB] text-slate-600'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setAuthStep('verify')}
                        className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white"
                      >
                        Continue to OTP →
                      </button>
                    </>
                  )}
                  {authStep === 'verify' && (
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => mobileOtpRef.current?.paste(CODE)}
                        className="w-full rounded-xl bg-[#EEF0FF] py-1.5 text-[11px] font-bold text-[#3730A3]"
                      >
                        Tap to autofill {CODE}
                      </button>
                      <div className="origin-top scale-[0.95]">
                        <OtpTwofold
                          ref={mobileOtpRef}
                          verify={async (c) => ({ ok: c === CODE, attemptsLeft: c === CODE ? 3 : 2 })}
                          resend={async () => {}}
                          onContinue={() => setAuthStep('photo')}
                        />
                      </div>
                    </div>
                  )}
                  {authStep === 'photo' && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 rounded-2xl bg-[#181824] p-3 text-white">
                        <img src={authAvatar} alt="" className="size-10 rounded-full object-cover" />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold">{authName || 'Oakridge Member'}</div>
                          <div className="truncate text-[10px] text-white/70">
                            {authIdCode} · {authExtra}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        {AVATARS.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setAuthAvatar(a.src)}
                            className={`rounded-full p-0.5 ${authAvatar === a.src ? 'ring-2 ring-[#181824]' : ''}`}
                          >
                            <img src={a.src} alt="" className="size-9 rounded-full object-cover" />
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          signInUser({
                            name: authName || 'Oakridge Member',
                            email: authEmail,
                            username: (authName || 'member').toLowerCase().replace(/\s+/g, '.'),
                            role: authRole,
                            idCode: authIdCode,
                            extraOption: authExtra,
                            photo: authAvatar,
                          });
                          setIsParentMode(authRole === 'parent');
                          setViewMode('app');
                        }}
                        className="w-full rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white"
                      >
                        Finish &amp; Open App
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : selectedSubject ? (
            (() => {
              const sa = computeAttendanceSummary(state.attendance, student.id, selectedSubject.code);
              const subRes = state.testResults.filter(
                (r) => r.studentId === student.id && r.subjectCode === selectedSubject.code && r.published
              );
              const subLogs = state.attendance
                .filter((a) => a.studentId === student.id && a.subjectCode === selectedSubject.code)
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 8);
              return (
                <div className="space-y-3.5 pb-6">
                  <button
                    type="button"
                    onClick={() => setSelectedSubject(null)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-extrabold text-[#14132B] shadow-xs"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>

                  <div
                    className="rounded-[24px] p-4 text-white space-y-2 shadow-md"
                    style={{ background: 'linear-gradient(135deg, #161523 0%, #241F38 56%, #3D285C 100%)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-white p-0.5"><SubjectEmblem code={selectedSubject.code} size="md" /></div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base font-black truncate">{selectedSubject.name}</h4>
                        <p className="text-[11px] text-purple-100">{selectedSubject.teacherName}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-black text-emerald-300 tabular-nums">{sa.percentage}%</div>
                        <div className="text-[9px] uppercase text-zinc-300">Attend</div>
                      </div>
                    </div>
                  </div>

                  <div className="aurora-glass-card p-4 space-y-2">
                    <div className="text-xs font-extrabold text-[#14132B]">Test Results</div>
                    {subRes.map((r) => {
                      const pct = Math.round((r.marksObtained / Math.max(1, r.maxMarks)) * 100);
                      return (
                        <div key={r.id} className="rounded-xl bg-white/90 p-3 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-[#14132B]">{r.examName}</div>
                            <div className="text-[10.5px] text-slate-500">{r.date}</div>
                          </div>
                          <span className="font-black text-[#4F46E5] tabular-nums">
                            {r.marksObtained}/{r.maxMarks} ({getLetterGrade(pct)})
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="aurora-glass-card p-4 space-y-2">
                    <div className="text-xs font-extrabold text-[#14132B]">Recent Attendance</div>
                    {subLogs.map((l) => (
                      <div key={l.id} className="flex items-center justify-between rounded-xl bg-white/90 px-3 py-2 text-xs">
                        <span className="inline-flex items-center gap-2 font-bold">
                          {l.status === 'present' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          ) : l.status === 'late' ? (
                            <Clock className="h-3.5 w-3.5 text-amber-500" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-rose-500" />
                          )}
                          {l.date}
                        </span>
                        <span className="capitalize font-bold text-slate-600">{l.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="space-y-4">
              {/* Top Bar */}
              <div className="flex items-center justify-between pt-0.5">
                <div className="flex items-center gap-2">
                  <AbstractLogoMark size={32} />
                  <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-bold text-[#3730A3] backdrop-blur-md">
                    {student.className} · {student.section}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIdCard(true)}
                  aria-label="Notifications"
                  className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-[#14132B] shadow-xs"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
                </button>
              </div>

              {feedback && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-bold text-emerald-700">
                  ✓ {feedback}
                </div>
              )}

              {/* Open-Canvas Hero — Hollow Outlined Right Number Shows ATTENDANCE % */}
              <div className="py-1">
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => setShowIdCard(true)}
                      className="rounded-[18px] transition hover:scale-105"
                    >
                      <StudentAvatar size={52} />
                    </button>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold leading-tight text-slate-600">
                        Good Morning,
                      </p>
                      <h3 className="text-[24px] font-black leading-[1.06] tracking-tight text-[#14132B] truncate">
                        {isParentMode ? student.parentName.split(' ')[0] : student.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab('leave')}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-[#181824] px-2.5 py-1 text-[10px] font-bold text-white"
                      >
                        {isParentMode ? 'Raise Concern' : 'Apply Leave'} <ArrowRight className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>

                  {/* Clean Hollow Border Hero Attendance % */}
                  <div className="shrink-0 flex flex-col items-end">
                    <OutlineNumber
                      value={activeTab === 'results' ? scoreSummary.averagePct : attSummary.percentage}
                      suffix="%"
                      size="sm"
                      strokeColor={getAttendanceBorderColor(
                        activeTab === 'results' ? scoreSummary.averagePct : attSummary.percentage
                      )}
                    />
                    <div className="mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      {activeTab === 'results' ? 'Avg Score' : 'Attendance'}
                    </div>
                  </div>
                </div>
              </div>

              {activeTab === 'home' && (
                <div className="space-y-4">
                  {/* Midnight Charcoal Card */}
                  <button
                    type="button"
                    onClick={() => setShowIdCard(true)}
                    className="w-full text-left relative overflow-hidden rounded-[24px] p-4 text-white shadow-[0_20px_42px_-14px_rgba(24,24,36,0.45)] border border-white/15"
                    style={{ background: 'linear-gradient(128deg, #181824 0%, #27253B 58%, #4B306A 100%)' }}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          Attendance
                        </span>
                        <div className="mt-1.5 text-xl font-black tabular-nums">
                          {attSummary.percentage}% Present
                        </div>
                        <div className="mt-0.5 text-[11px] text-indigo-100/85">
                          {attSummary.presentDays + attSummary.lateDays} of {attSummary.totalDays} days attended
                        </div>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#161438]">
                        <CalendarCheck2 className="h-4.5 w-4.5" />
                      </span>
                    </div>
                  </button>

                  {/* 2-Up Core Action Cards */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveTab('results')}
                      className="aurora-glass-card text-left p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F1EDF9] text-[#4B306A]">
                          <BookOpenCheck className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-[#4B306A]">{scoreSummary.grade}</span>
                      </div>
                      <div className="mt-2.5 text-xs font-extrabold text-[#181824]">Test Results</div>
                      <div className="text-[10.5px] text-slate-500">{scoreSummary.averagePct}% Average</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('leave')}
                      className="aurora-glass-card text-left p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4F46E5]">
                          {isParentMode ? <PhoneCall className="h-4 w-4" /> : <CalendarDays className="h-4 w-4" />}
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700">Live</span>
                      </div>
                      <div className="mt-2.5 text-xs font-extrabold text-[#14132B]">
                        {isParentMode ? 'AI Call Help' : 'Apply Leave'}
                      </div>
                      <div className="text-[10.5px] text-slate-500">
                        {isParentMode ? 'Raise concern' : 'Fast approval'}
                      </div>
                    </button>
                  </div>

                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5">
                    {([
                      ['all', `All (${state.subjects.length})`],
                      ['strong', '75%+'],
                      ['watch', 'Below 75%'],
                    ] as const).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setChipFilter(key)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                          chipFilter === key ? 'bg-[#181824] text-white' : 'bg-white/80 text-slate-600'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Subject Cards */}
                  <div className="space-y-2.5">
                    {filteredSubjects.map((sub) => {
                      const sa = computeAttendanceSummary(state.attendance, student.id, sub.code);
                      const ss = computeScoreAverage(state.testResults, student.id, sub.code);
                      const urgency = getAttendanceUrgency(sa.percentage);
                      const tone =
                        urgency === 'urgent'
                          ? 'border-rose-300/80 bg-gradient-to-br from-white/95 to-rose-50/75'
                          : urgency === 'half'
                            ? 'border-amber-300/80 bg-gradient-to-br from-white/95 to-amber-50/75'
                            : 'border-emerald-300/80 bg-gradient-to-br from-white/95 to-emerald-50/70';

                      return (
                        <div
                          key={sub.id}
                          onClick={() => setSelectedSubject(sub)}
                          className={`cursor-pointer rounded-[22px] border p-3.5 space-y-2 shadow-sm ${tone}`}
                        >
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <SubjectEmblem code={sub.code} size="sm" />
                              <div className="min-w-0">
                                <div className="truncate text-sm font-extrabold text-[#14132B]">{sub.name}</div>
                                <div className="truncate text-[10.5px] text-slate-500">{sub.teacherName}</div>
                              </div>
                            </div>
                            <span className="rounded-full bg-[#181824] px-2.5 py-0.5 text-[10.5px] font-bold text-white tabular-nums">
                              {sa.percentage}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/60">
                            <span className="font-semibold text-slate-600">
                              Score: <strong className="text-[#4F46E5]">{ss.averagePct}% ({ss.grade})</strong>
                            </span>
                            <span className="font-extrabold text-[#181824]">Details →</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'results' && (
                <div className="space-y-2.5">
                  <h4 className="text-lg font-extrabold text-[#14132B]">Test Results</h4>
                  {state.testResults
                    .filter((r) => r.studentId === student.id && r.published)
                    .map((r) => {
                      const pct = Math.round((r.marksObtained / Math.max(1, r.maxMarks)) * 100);
                      return (
                        <div key={r.id} className="aurora-glass-card p-3.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SubjectEmblem code={r.subjectCode} size="sm" />
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold text-[#14132B] truncate">{r.subjectName}</div>
                              <div className="text-[10.5px] text-slate-500">{r.examName} · {r.date}</div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-black text-[#4F46E5] tabular-nums">
                              {r.marksObtained}/{r.maxMarks}
                            </div>
                            <div className="text-[10px] font-bold text-slate-500">{getLetterGrade(pct)}</div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-3">
                  <h4 className="text-lg font-extrabold text-[#14132B]">Attendance Analytics</h4>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="aurora-glass-card p-3">
                      <div className="text-lg font-black text-emerald-600 tabular-nums">{attSummary.percentage}%</div>
                      <div className="text-[9.5px] font-bold text-slate-500">Attend %</div>
                    </div>
                    <div className="aurora-glass-card p-3">
                      <div className="text-lg font-black text-[#14132B] tabular-nums">{scoreSummary.averagePct}%</div>
                      <div className="text-[9.5px] font-bold text-slate-500">Avg Score</div>
                    </div>
                    <div className="aurora-glass-card p-3">
                      <div className="text-lg font-black text-[#4B306A] tabular-nums">{scoreSummary.grade}</div>
                      <div className="text-[9.5px] font-bold text-slate-500">Grade</div>
                    </div>
                  </div>
                  <div className="aurora-glass-card p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-[#14132B]">Attendance by Subject</div>
                    {state.subjects.map((sub) => {
                      const pct = computeAttendanceSummary(state.attendance, student.id, sub.code).percentage;
                      return (
                        <div key={sub.id} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-bold">
                            <span>{sub.name}</span>
                            <span className="tabular-nums">{pct}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'leave' && (
                <div className="space-y-3">
                  <div className="aurora-glass-card p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-[#14132B]">Apply for Leave</div>
                    <input
                      value={leaveReason}
                      onChange={(e) => setLeaveReason(e.target.value)}
                      placeholder="Reason for leave..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!leaveReason.trim()) return;
                        submitLeaveRequest({
                          requesterRole: 'student',
                          requesterId: student.id,
                          requesterName: student.name,
                          classOrDept: `${student.className} · ${student.section}`,
                          fromDate: '2026-12-28',
                          toDate: '2026-12-29',
                          reason: leaveReason.trim(),
                        });
                        setLeaveReason('');
                        setFeedback('Leave request sent!');
                        setTimeout(() => setFeedback(null), 2600);
                      }}
                      className="w-full rounded-full bg-[#181824] py-2 text-xs font-bold text-white"
                    >
                      Submit Leave
                    </button>
                  </div>

                  <div className="aurora-glass-card p-4 space-y-2.5">
                    <div className="text-xs font-extrabold text-[#4F46E5] inline-flex items-center gap-1.5">
                      <PhoneCall className="h-3.5 w-3.5" /> Parent Concern (AI Call)
                    </div>
                    <input
                      value={concernSubject}
                      onChange={(e) => setConcernSubject(e.target.value)}
                      placeholder="Describe concern topic..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!concernSubject.trim()) return;
                        const c = raiseConcern({
                          studentId: student.id,
                          studentName: student.name,
                          className: `${student.className} · ${student.section}`,
                          parentName: student.parentName,
                          parentPhone: student.parentPhone,
                          category: 'Academics',
                          subject: concernSubject.trim(),
                          message: concernSubject.trim(),
                        });
                        setConcernSubject('');
                        setFeedback('AI call queued to parent!');
                        setTimeout(() => triggerAiCallForConcern(c.id), 2500);
                        setTimeout(() => setFeedback(null), 3200);
                      }}
                      className="w-full rounded-full bg-[#4F46E5] py-2 text-xs font-bold text-white"
                    >
                      Queue Automated AI Call
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Floating Glass Dock */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3 transition-all duration-300 ${
            dockVisible ? 'translate-y-0 opacity-100' : 'translate-y-16 opacity-0'
          }`}
        >
          <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-[#141324]/80 p-1.5 backdrop-blur-xl border border-white/25 shadow-lg">
            {([
              { id: 'home', label: 'Home', Icon: Home },
              { id: 'results', label: 'Results', Icon: BookOpenCheck },
              { id: 'analytics', label: 'Analytics', Icon: BarChart3 },
              { id: 'leave', label: 'Leave', Icon: User },
            ] as const).map(({ id, label, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSelectedSubject(null);
                    setActiveTab(id);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-bold transition ${
                    active ? 'bg-white text-[#141324]' : 'text-white/75'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {active && <span>{label}</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <StudentIdCardModal
        open={showIdCard}
        onClose={() => setShowIdCard(false)}
        onManageDetails={() => setActiveTab('leave')}
        schoolName={state.schoolName}
        student={student}
        attendance={state.attendance}
        testResults={state.testResults}
        compact
      />
    </div>
  );
}
