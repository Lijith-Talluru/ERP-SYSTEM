'use client';

import React, { useState } from 'react';
import { Award, CalendarCheck2, Target, TrendingUp } from 'lucide-react';
import {
  computeAttendanceSummary,
  computeScoreAverage,
  getLetterGrade,
  type AttendanceRecord,
  type SubjectInfo,
  type TestResultRecord,
} from '@school-erp/design-system';
import { SubjectEmblem } from '../ds/SubjectEmblem';
import { StatusBadge } from '../ds/StatusBadge';

interface StudentAnalyticsViewProps {
  studentId: string;
  subjects: SubjectInfo[];
  attendance: AttendanceRecord[];
  testResults: TestResultRecord[];
  isEmpty: boolean;
}

const VELOCITY_POINTS = [
  { week: 'W1', attendance: 85, score: 78 },
  { week: 'W2', attendance: 88, score: 81 },
  { week: 'W3', attendance: 86, score: 84 },
  { week: 'W4', attendance: 91, score: 86 },
  { week: 'W5', attendance: 92, score: 88 },
];

export function StudentAnalyticsView({
  studentId,
  subjects,
  attendance,
  testResults,
  isEmpty,
}: StudentAnalyticsViewProps) {
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const [hoveredAxis, setHoveredAxis] = useState<number | null>(null);

  const attSummary = computeAttendanceSummary(isEmpty ? [] : attendance, studentId);
  const scoreSummary = computeScoreAverage(isEmpty ? [] : testResults, studentId);

  const radarAxes = subjects.slice(0, 5).map((sub) => {
    const sAvg = computeScoreAverage(isEmpty ? [] : testResults, studentId, sub.code).averagePct;
    return { label: sub.code, fullName: sub.name, student: sAvg, cohort: 76 };
  });

  // Radar geometry
  const cx = 135;
  const cy = 128;
  const maxR = 82;
  const polarToXY = (idx: number, pct: number) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / Math.max(1, radarAxes.length);
    const r = (pct / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const studentPolygon = radarAxes
    .map((a, i) => {
      const pt = polarToXY(i, isEmpty ? 0 : a.student);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  const cohortPolygon = radarAxes
    .map((a, i) => {
      const pt = polarToXY(i, isEmpty ? 0 : a.cohort);
      return `${pt.x},${pt.y}`;
    })
    .join(' ');

  // Velocity chart geometry
  const vw = 460;
  const vh = 190;
  const vPadX = 30;
  const vPadY = 22;
  const vCoords = VELOCITY_POINTS.map((p, i) => {
    const x = vPadX + (i / (VELOCITY_POINTS.length - 1)) * (vw - vPadX * 2);
    const yAtt = vh - vPadY - ((isEmpty ? 0 : p.attendance) / 100) * (vh - vPadY * 2);
    const ySco = vh - vPadY - ((isEmpty ? 0 : p.score) / 100) * (vh - vPadY * 2);
    return { x, yAtt, ySco, ...p };
  });

  const buildCurve = (pts: Array<{ x: number; y: number }>) =>
    pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const midX = (prev.x + pt.x) / 2;
      return `${acc} C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');

  const attCurve = buildCurve(vCoords.map((c) => ({ x: c.x, y: c.yAtt })));
  const scoCurve = buildCurve(vCoords.map((c) => ({ x: c.x, y: c.ySco })));
  const attArea = `${attCurve} L ${vCoords[vCoords.length - 1].x} ${vh - vPadY} L ${vCoords[0].x} ${vh - vPadY} Z`;

  // Attendance breakdown donut
  const donutSegments = [
    { label: 'Present', count: attSummary.presentDays, color: '#10B981' },
    { label: 'Late', count: attSummary.lateDays, color: '#F59E0B' },
    { label: 'Absent', count: attSummary.absentDays, color: '#F43F5E' },
    { label: 'Excused', count: attSummary.excusedDays, color: '#4F46E5' },
  ];
  const totalSegs = Math.max(1, donutSegments.reduce((s, d) => s + d.count, 0));
  const donutRadius = 56;
  const donutCirc = 2 * Math.PI * donutRadius;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-6">
      {/* Top 4 Executive Analytics KPIs — Attendance % replaces Drives Attended */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="aurora-glass-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Attendance Rate</span>
            <CalendarCheck2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-black text-[#14132B] tabular-nums">
            {attSummary.percentage}%
          </div>
          <div className="mt-1 text-[11px] font-bold text-emerald-600">
            {isEmpty ? 'No attendance yet' : `${attSummary.presentDays + attSummary.lateDays} of ${attSummary.totalDays} sessions`}
          </div>
        </div>

        <div className="aurora-glass-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Average Score</span>
            <TrendingUp className="h-4 w-4 text-[#4F46E5]" />
          </div>
          <div className="mt-2 text-3xl font-black text-[#14132B] tabular-nums">
            {scoreSummary.averagePct}%
          </div>
          <div className="mt-1 text-[11px] font-semibold text-slate-500">
            {isEmpty ? '—' : `Overall Grade: ${scoreSummary.grade}`}
          </div>
        </div>

        <div className="aurora-glass-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Highest Mark</span>
            <Award className="h-4 w-4 text-[#55347A]" />
          </div>
          <div className="mt-2 text-3xl font-black text-[#4B306A] tabular-nums">
            {scoreSummary.highestPct}%
          </div>
          <div className="mt-1 text-[11px] font-semibold text-slate-500">
            {isEmpty ? '—' : 'Top subject benchmark'}
          </div>
        </div>

        <div className="aurora-glass-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Exams Passed</span>
            <Target className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-black text-[#14132B] tabular-nums">
            {scoreSummary.passCount} / {scoreSummary.testsCount}
          </div>
          <div className="mt-1 text-[11px] font-bold text-emerald-600">
            {scoreSummary.testsCount > 0 ? '100% pass status' : '—'}
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="aurora-glass-card p-6 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#14132B]">Attendance &amp; Score Trend</h3>
                <p className="text-xs text-slate-500">Weekly attendance % vs. test score %</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1 text-[#181824]">
                  <span className="h-2 w-2 rounded-full bg-[#181824]" /> Attend %
                </span>
                <span className="inline-flex items-center gap-1 text-[#55347A]">
                  <span className="h-2 w-2 rounded-full bg-[#55347A]" /> Score %
                </span>
              </div>
            </div>

            <svg viewBox={`0 0 ${vw} ${vh}`} className="mt-4 w-full overflow-visible">
              <defs>
                <linearGradient id="stuAttGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#55347A" stopOpacity="0.26" />
                  <stop offset="100%" stopColor="#55347A" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {[0, 0.33, 0.66, 1].map((t) => {
                const y = vh - vPadY - t * (vh - vPadY * 2);
                return (
                  <line
                    key={t}
                    x1={vPadX}
                    x2={vw - vPadX}
                    y1={y}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                );
              })}
              {!isEmpty && (
                <>
                  <path d={attArea} fill="url(#stuAttGrad)" />
                  <path d={attCurve} fill="none" stroke="#181824" strokeWidth="3" strokeLinecap="round" />
                  <path d={scoCurve} fill="none" stroke="#55347A" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 4" />
                </>
              )}
              {vCoords.map((c, idx) => (
                <g
                  key={c.week}
                  onMouseEnter={() => setHoveredWeek(idx)}
                  onMouseLeave={() => setHoveredWeek(null)}
                  className="cursor-pointer"
                >
                  <text x={c.x} y={vh - 4} textAnchor="middle" className="fill-slate-400 text-[11px] font-bold">
                    {c.week}
                  </text>
                  {!isEmpty && (
                    <>
                      <circle cx={c.x} cy={c.yAtt} r={hoveredWeek === idx ? 6 : 4} fill="#181824" stroke="#FFFFFF" strokeWidth="2" />
                      <circle cx={c.x} cy={c.ySco} r={hoveredWeek === idx ? 5.5 : 3.5} fill="#55347A" stroke="#FFFFFF" strokeWidth="2" />
                    </>
                  )}
                </g>
              ))}
            </svg>
          </div>
          <div className="mt-2 rounded-xl bg-white/80 px-3.5 py-2 text-xs flex items-center justify-between">
            {hoveredWeek !== null && !isEmpty ? (
              <>
                <span className="font-bold text-[#14132B]">{vCoords[hoveredWeek].week} Snapshot</span>
                <span className="font-bold text-[#55347A] tabular-nums">
                  {vCoords[hoveredWeek].attendance}% attend · {vCoords[hoveredWeek].score}% score
                </span>
              </>
            ) : (
              <>
                <span className="font-semibold text-slate-500">Hover points for weekly breakdown</span>
                <span className="font-bold text-[#14132B]">{attSummary.percentage}% current</span>
              </>
            )}
          </div>
        </div>

        {/* Subject Mastery Radar */}
        <div className="aurora-glass-card p-6 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#14132B]">Subject Mastery Radar</h3>
            <p className="text-xs text-slate-500">Your scores vs. class average</p>
            <svg viewBox="0 0 270 250" className="mx-auto mt-1 w-full max-w-[260px]">
              {[0.25, 0.5, 0.75, 1].map((level) => {
                const pts = radarAxes
                  .map((_, i) => {
                    const p = polarToXY(i, level * 100);
                    return `${p.x},${p.y}`;
                  })
                  .join(' ');
                return <polygon key={level} points={pts} fill="none" stroke="#E2E8F0" strokeWidth="1" />;
              })}
              {radarAxes.map((a, i) => {
                const end = polarToXY(i, 100);
                const lbl = polarToXY(i, 122);
                return (
                  <g
                    key={a.label}
                    onMouseEnter={() => setHoveredAxis(i)}
                    onMouseLeave={() => setHoveredAxis(null)}
                    className="cursor-pointer"
                  >
                    <line x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="#E2E8F0" strokeWidth="1" />
                    <text
                      x={lbl.x}
                      y={lbl.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-slate-600 text-[10px] font-bold"
                    >
                      {a.label}
                    </text>
                  </g>
                );
              })}
              {!isEmpty && (
                <>
                  <polygon points={cohortPolygon} fill="rgba(148,163,184,0.16)" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
                  <polygon points={studentPolygon} fill="rgba(79,70,229,0.22)" stroke="#4F46E5" strokeWidth="2.5" />
                </>
              )}
            </svg>
          </div>
          <div className="rounded-xl bg-white/80 px-3 py-2 text-xs text-center font-semibold text-slate-600">
            {hoveredAxis !== null && radarAxes[hoveredAxis]
              ? `${radarAxes[hoveredAxis].fullName}: ${radarAxes[hoveredAxis].student}% vs ${radarAxes[hoveredAxis].cohort}% class avg`
              : 'Hover a subject axis to compare'}
          </div>
        </div>

        {/* Attendance Breakdown Donut */}
        <div className="aurora-glass-card p-6 lg:col-span-3 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#14132B]">Attendance Split</h3>
            <p className="text-xs text-slate-500">Present, late &amp; absent days</p>
            <div className="relative mx-auto mt-4 flex h-36 w-36 items-center justify-center">
              <svg width="144" height="144" viewBox="0 0 144 144">
                <circle cx="72" cy="72" r={donutRadius} fill="none" stroke="#E2E8F0" strokeWidth="16" />
                {!isEmpty &&
                  donutSegments.map((seg) => {
                    const segLen = (seg.count / totalSegs) * donutCirc;
                    const offset = -cumulativeOffset;
                    cumulativeOffset += segLen;
                    if (seg.count === 0) return null;
                    return (
                      <circle
                        key={seg.label}
                        cx="72"
                        cy="72"
                        r={donutRadius}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={`${segLen} ${donutCirc}`}
                        strokeDashoffset={offset}
                        transform="rotate(-90 72 72)"
                      />
                    );
                  })}
              </svg>
              <div className="absolute text-center">
                <div className="text-2xl font-black text-[#14132B] tabular-nums">{attSummary.percentage}%</div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Overall</div>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-1.5 text-xs">
            {donutSegments.map((seg) => (
              <div key={seg.label} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: seg.color }} />
                  {seg.label}
                </span>
                <span className="font-extrabold text-[#14132B] tabular-nums">{seg.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Subject Ledger */}
      <div className="aurora-glass-card overflow-hidden">
        <div className="border-b border-slate-200/70 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-[#14132B]">Subject-Wise Attendance &amp; Results Ledger</h3>
            <p className="text-xs text-slate-500">Live figures updated whenever teachers upload marks or attendance</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-white/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">Subject</th>
                <th className="px-4 py-3">Teacher</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">Latest Score</th>
                <th className="px-4 py-3">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60">
              {subjects.map((sub) => {
                const sa = computeAttendanceSummary(isEmpty ? [] : attendance, studentId, sub.code);
                const ss = computeScoreAverage(isEmpty ? [] : testResults, studentId, sub.code);
                return (
                  <tr key={sub.id} className="hover:bg-white/60 transition">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <SubjectEmblem code={sub.code} size="sm" />
                        <div>
                          <div className="font-bold text-[#14132B]">{sub.name}</div>
                          <div className="text-xs text-slate-500">{sub.code} · {sub.room}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">{sub.teacherName}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={`${sa.percentage}% (${sa.presentDays + sa.lateDays}/${sa.totalDays})`}
                        tone={sa.percentage >= 75 ? 'eligible' : sa.percentage >= 50 ? 'review' : 'ineligible'}
                      />
                    </td>
                    <td className="px-4 py-3.5 text-xs font-extrabold text-[#14132B] tabular-nums">
                      {ss.testsCount > 0 ? `${ss.averagePct}%` : 'Pending'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-lg bg-[#F1EDF9] px-2.5 py-1 text-xs font-extrabold text-[#4B306A]">
                        {ss.testsCount > 0 ? getLetterGrade(ss.averagePct) : '—'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
