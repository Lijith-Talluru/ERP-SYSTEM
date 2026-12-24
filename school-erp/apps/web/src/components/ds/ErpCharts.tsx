'use client';

import React, { useState } from 'react';

interface TrendPoint {
  month: string;
  attendancePct: number;
  avgScorePct: number;
}

const DEFAULT_TREND: TrendPoint[] = [
  { month: 'Jul', attendancePct: 84, avgScorePct: 76 },
  { month: 'Aug', attendancePct: 87, avgScorePct: 79 },
  { month: 'Sep', attendancePct: 89, avgScorePct: 82 },
  { month: 'Oct', attendancePct: 86, avgScorePct: 80 },
  { month: 'Nov', attendancePct: 91, avgScorePct: 85 },
  { month: 'Dec', attendancePct: 92, avgScorePct: 87 },
];

export function SchoolVelocityChart({ isEmpty = false }: { isEmpty?: boolean }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const points = isEmpty
    ? DEFAULT_TREND.map((p) => ({ ...p, attendancePct: 0, avgScorePct: 0 }))
    : DEFAULT_TREND;

  const width = 560;
  const height = 210;
  const padX = 34;
  const padY = 22;
  const minY = isEmpty ? 0 : 60;
  const maxY = 100;

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * (width - padX * 2);
    const norm = (val: number) => Math.max(0, Math.min(1, (val - minY) / (maxY - minY)));
    const yAtt = height - padY - norm(p.attendancePct) * (height - padY * 2);
    const ySco = height - padY - norm(p.avgScorePct) * (height - padY * 2);
    return { x, yAtt, ySco, ...p };
  });

  const buildSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    return pts.reduce((acc, pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  };

  const attLine = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yAtt })));
  const scoLine = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.ySco })));
  const areaPath = `${attLine} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`;

  return (
    <div className="relative">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#0F172A]">Attendance &amp; Academic Performance Curve</h3>
          <p className="text-xs text-slate-500">Monthly class attendance % vs. average test score %</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2F5BFF]" /> Attendance %
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Avg Score %
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="erpVelArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F5BFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#2F5BFF" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = height - padY - t * (height - padY * 2);
          return (
            <line
              key={t}
              x1={padX}
              x2={width - padX}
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
            <path d={areaPath} fill="url(#erpVelArea)" />
            <path d={attLine} fill="none" stroke="#2F5BFF" strokeWidth="3" strokeLinecap="round" />
            <path d={scoLine} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {coords.map((c, idx) => (
          <g
            key={c.month}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            className="cursor-pointer"
          >
            <text
              x={c.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-slate-400 text-[11px] font-semibold"
            >
              {c.month}
            </text>
            {!isEmpty && (
              <>
                <circle
                  cx={c.x}
                  cy={c.yAtt}
                  r={hoveredIdx === idx ? 5.5 : 3.5}
                  fill="#2F5BFF"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <circle
                  cx={c.x}
                  cy={c.ySco}
                  r={hoveredIdx === idx ? 5 : 3}
                  fill="#10B981"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
              </>
            )}
          </g>
        ))}
      </svg>

      {hoveredIdx !== null && !isEmpty && (
        <div className="mt-2 flex items-center justify-between rounded-xl bg-[#F5F6FB] px-3.5 py-2 text-xs">
          <span className="font-bold text-[#0F172A]">{coords[hoveredIdx].month} 2026</span>
          <div className="flex items-center gap-4 tabular-nums">
            <span className="font-semibold text-[#2F5BFF]">
              {coords[hoveredIdx].attendancePct}% attendance
            </span>
            <span className="font-semibold text-[#047857]">
              {coords[hoveredIdx].avgScorePct}% avg score
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
