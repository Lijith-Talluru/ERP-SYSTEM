'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, X, XCircle } from 'lucide-react';
import type { AttendanceRecord, StudentRecord } from '@school-erp/design-system';
import { computeAttendanceSummary, computeScoreAverage, type TestResultRecord } from '@school-erp/design-system';
import { AbstractLogoMark } from './AbstractLogoMark';
import { StudentAvatar } from './StudentAvatar';

interface StudentIdCardModalProps {
  open: boolean;
  onClose: () => void;
  onManageDetails?: () => void;
  schoolName: string;
  student: StudentRecord;
  attendance: AttendanceRecord[];
  testResults: TestResultRecord[];
  compact?: boolean;
}

type CardTab = 'pass' | 'attendance' | 'details';

/**
 * 1:1 Apple Wallet / Titanium-Pearl Digital Student ID Pass.
 * Replaced "Drives Attended" with live Attendance % and full Attendance Log tab.
 */
export function StudentIdCardModal({
  open,
  onClose,
  onManageDetails,
  schoolName,
  student,
  attendance,
  testResults,
  compact = false,
}: StudentIdCardModalProps) {
  const [tab, setTab] = useState<CardTab>('pass');

  if (!open) return null;

  const attSummary = computeAttendanceSummary(attendance, student.id);
  const scoreSummary = computeScoreAverage(testResults, student.id);
  const recentLogs = attendance
    .filter((a) => a.studentId === student.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 12);

  const handleClose = () => {
    setTab('pass');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm" onClick={handleClose} />

      <div className={`relative z-10 w-full ${compact ? 'max-w-[356px]' : 'max-w-[408px]'}`}>
        <div className="mb-2.5 flex justify-end">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close ID Card"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-hidden rounded-[30px] border border-white/60 bg-white shadow-[0_34px_80px_-18px_rgba(15,14,35,0.65)]">
          {/* Matte Obsidian Metallic Header Band */}
          <div
            className="relative px-6 pt-4 pb-5 text-white"
            style={{
              background: 'linear-gradient(135deg, #141320 0%, #242136 65%, #372D4F 100%)',
            }}
          >
            <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-white/25" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <AbstractLogoMark size={30} />
                <div className="min-w-0">
                  <div className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                    Student ID Pass
                  </div>
                  <div className="truncate text-xs font-bold text-white">{schoolName}</div>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-400/25">
                <ShieldCheck className="h-3 w-3" /> Verified
              </span>
            </div>
          </div>

          {/* Brushed Pearl Card Body */}
          <div
            className="px-6 pt-5 pb-6 space-y-5"
            style={{
              background: 'linear-gradient(165deg, #FFFFFF 45%, #F4F1FB 100%)',
            }}
          >
            {/* Segmented Pill Switcher inside Card */}
            <div className="grid grid-cols-3 gap-1 rounded-full bg-[#EFECE8]/70 p-1">
              {(
                [
                  ['pass', 'ID Pass'],
                  ['attendance', `Attendance (${attSummary.percentage}%)`],
                  ['details', 'Details'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full py-1.5 text-[10.5px] font-bold transition ${
                    tab === key
                      ? 'bg-[#181824] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#181824]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'pass' && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <StudentAvatar size={76} />
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                      <span>{student.className} · Sec {student.section}</span>
                    </div>
                    <h3 className="mt-0.5 text-2xl font-black tracking-tight text-[#141320] truncate">
                      {student.name}
                    </h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-slate-500">
                      {student.rollNumber}
                    </div>
                  </div>
                </div>

                {/* Live Attendance % replaces Drives Attended */}
                <div className="grid grid-cols-3 divide-x divide-slate-200/80 rounded-2xl border border-slate-200/70 bg-white/80 py-3 text-center shadow-xs">
                  <div>
                    <div
                      className={`text-xl font-black tabular-nums ${
                        attSummary.percentage >= 75
                          ? 'text-emerald-600'
                          : attSummary.percentage >= 50
                            ? 'text-amber-600'
                            : 'text-rose-600'
                      }`}
                    >
                      {attSummary.percentage}%
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Attendance
                    </div>
                  </div>
                  <div>
                    <div className="text-xl font-black text-[#141320] tabular-nums">
                      {String(scoreSummary.testsCount).padStart(2, '0')}
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Tests
                    </div>
                  </div>
                  <div>
                    <div className="text-xl font-black text-[#4F46E5] tabular-nums">
                      {scoreSummary.averagePct}%
                    </div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Avg Score
                    </div>
                  </div>
                </div>

                {/* Barcode / Pass Footer */}
                <div className="flex items-center justify-between border-t border-dashed border-slate-200 pt-4">
                  <svg width="84" height="24" viewBox="0 0 84 24" fill="#181824" aria-hidden="true">
                    <rect x="0" y="2" width="2" height="20" />
                    <rect x="4" y="2" width="4" height="20" />
                    <rect x="10" y="2" width="1.5" height="20" />
                    <rect x="14" y="2" width="3" height="20" />
                    <rect x="19" y="2" width="2" height="20" />
                    <rect x="24" y="2" width="4.5" height="20" />
                    <rect x="31" y="2" width="1.5" height="20" />
                    <rect x="35" y="2" width="3" height="20" />
                    <rect x="41" y="2" width="2" height="20" />
                    <rect x="45" y="2" width="4" height="20" />
                    <rect x="52" y="2" width="1.5" height="20" />
                    <rect x="56" y="2" width="3.5" height="20" />
                    <rect x="62" y="2" width="2" height="20" />
                    <rect x="67" y="2" width="4" height="20" />
                    <rect x="73" y="2" width="1.5" height="20" />
                    <rect x="77" y="2" width="3" height="20" />
                    <rect x="82" y="2" width="2" height="20" />
                  </svg>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      House · Year
                    </div>
                    <div className="text-xs font-extrabold text-[#141320]">
                      {student.house} · {student.academicYear}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === 'attendance' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-500">
                    {attSummary.presentDays + attSummary.lateDays} / {attSummary.totalDays} Days Attended
                  </span>
                  <span className="rounded-full bg-[#181824] px-2.5 py-0.5 font-extrabold text-white tabular-nums">
                    {attSummary.percentage}%
                  </span>
                </div>

                {recentLogs.length > 0 ? (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {recentLogs.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white p-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.status === 'present' ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                          ) : item.status === 'late' ? (
                            <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-[#141320] truncate">{item.subjectCode}</div>
                            <div className="text-[11px] text-slate-500 truncate">{item.date}</div>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold capitalize ${
                            item.status === 'present'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.status === 'late'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-center text-xs text-slate-500">
                    No attendance records marked yet.
                  </div>
                )}
              </div>
            )}

            {tab === 'details' && (
              <div className="space-y-3.5">
                <div className="rounded-2xl border border-slate-200/70 bg-white p-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="col-span-2 border-b border-slate-100 pb-2">
                    <div className="text-[10.5px] text-slate-400">School Email</div>
                    <div className="font-bold text-[#141320] truncate">{student.email}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400">Parent / Guardian</div>
                    <div className="font-bold text-[#141320] truncate">{student.parentName}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400">Parent Phone</div>
                    <div className="font-bold text-[#141320]">{student.parentPhone}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400">Blood Group</div>
                    <div className="font-bold text-rose-600">{student.bloodGroup}</div>
                  </div>
                  <div>
                    <div className="text-[10.5px] text-slate-400">Date of Birth</div>
                    <div className="font-bold text-[#141320]">{student.dob}</div>
                  </div>
                </div>

                {onManageDetails && (
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onManageDetails();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#181824] py-2.5 text-xs font-bold text-white hover:bg-[#3A2557] transition"
                  >
                    Manage Personal Details <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
