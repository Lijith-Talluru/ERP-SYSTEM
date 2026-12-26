'use client';

import React, { useState } from 'react';
import { Check, GraduationCap, ShieldCheck } from 'lucide-react';
import {
  ALL_CLASS_SECTIONS,
  ALL_SECTIONS,
  ALL_STANDARDS,
  useSchoolErp,
} from '@/lib/SchoolErpContext';

export function TeacherAssignmentPanel({ actorLabel }: { actorLabel: 'Admin' | 'Super Admin' }) {
  const { teacherAssignments, updateTeacherAssignment } = useSchoolErp();
  const [selectedEmail, setSelectedEmail] = useState(teacherAssignments[0]?.email ?? '');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const selectedTeacher =
    teacherAssignments.find((t) => t.email === selectedEmail) ?? teacherAssignments[0];

  const notify = (msg: string) => {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 2600);
  };

  const toggleClassSection = (cls: string) => {
    if (!selectedTeacher) return;
    const exists = selectedTeacher.assignedClasses.includes(cls);
    const next = exists
      ? selectedTeacher.assignedClasses.filter((c) => c !== cls)
      : [...selectedTeacher.assignedClasses, cls];
    updateTeacherAssignment(selectedTeacher.email, { assignedClasses: next }, actorLabel);
    notify(`Updated ${selectedTeacher.name}'s classes (${next.length} assigned).`);
  };

  const handleClassTeacherChange = (val: string) => {
    if (!selectedTeacher) return;
    const nextTarget = val === 'NONE' ? null : val;
    const nextClasses =
      nextTarget && !selectedTeacher.assignedClasses.includes(nextTarget)
        ? [...selectedTeacher.assignedClasses, nextTarget]
        : selectedTeacher.assignedClasses;
    updateTeacherAssignment(
      selectedTeacher.email,
      { classTeacherOf: nextTarget, assignedClasses: nextClasses },
      actorLabel
    );
    notify(
      nextTarget
        ? `${selectedTeacher.name} is now Class Teacher of ${nextTarget}.`
        : `${selectedTeacher.name} set to Subject Teacher only.`
    );
  };

  return (
    <div className="space-y-6">
      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Subject Teachers List */}
        <section className="swiss-card p-5 xl:col-span-4 space-y-3 h-fit">
          <div>
            <h2 className="text-sm font-bold text-[#09090B]">Subject Teachers (6)</h2>
            <p className="text-xs text-zinc-500">Select a teacher to assign Grades 1–10 (A, B, C)</p>
          </div>
          <div className="space-y-2">
            {teacherAssignments.map((t) => {
              const active = t.email === selectedTeacher?.email;
              return (
                <button
                  key={t.email}
                  type="button"
                  onClick={() => setSelectedEmail(t.email)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-[#181824] bg-[#181824] text-white shadow-sm'
                      : 'border-[#EAECEF] bg-[#FAFAFC] text-[#09090B] hover:border-[#4F46E5]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{t.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        active ? 'bg-white/15 text-white' : 'bg-[#EEF0FF] text-[#3730A3]'
                      }`}
                    >
                      {t.subjectName}
                    </span>
                  </div>
                  <div className={`mt-1 text-[11px] truncate ${active ? 'text-white/75' : 'text-zinc-500'}`}>
                    {t.email}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold">
                    <span className={active ? 'text-emerald-300' : 'text-slate-600'}>
                      {t.assignedClasses.length} classes
                    </span>
                    {t.classTeacherOf && (
                      <span
                        className={`rounded-full px-2 py-0.5 ${
                          active ? 'bg-indigo-500/40 text-white' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        Class Teacher: {t.classTeacherOf}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Grades 1-10 (Sections A, B, C) & Class Teacher Assignment */}
        {selectedTeacher && (
          <section className="swiss-card p-6 xl:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAECEF] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[#4F46E5]" />
                  <h2 className="text-base font-extrabold text-[#09090B]">
                    {selectedTeacher.name} · {selectedTeacher.subjectName}
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Toggle any Grade 1–10 section (A, B, C) below. Only checked sections appear in this teacher&apos;s portal.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span className="text-xs font-bold text-slate-600">Class Teacher Of:</span>
                <select
                  value={selectedTeacher.classTeacherOf ?? 'NONE'}
                  onChange={(e) => handleClassTeacherChange(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#181824] outline-none focus:border-[#4F46E5]"
                >
                  <option value="NONE">None (Subject Teacher Only)</option>
                  {ALL_CLASS_SECTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-2">
              {ALL_STANDARDS.map((std) => (
                <div
                  key={std}
                  className="flex items-center justify-between rounded-2xl border border-[#EAECEF] bg-[#FAFAFC] px-4 py-3"
                >
                  <span className="text-xs font-extrabold text-[#181824]">Grade {std}</span>
                  <div className="flex items-center gap-1.5">
                    {ALL_SECTIONS.map((sec) => {
                      const cls = `Grade ${std} · ${sec}`;
                      const assigned = selectedTeacher.assignedClasses.includes(cls);
                      const isCt = selectedTeacher.classTeacherOf === cls;
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => toggleClassSection(cls)}
                          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                            isCt
                              ? 'bg-[#4F46E5] text-white shadow-xs'
                              : assigned
                                ? 'bg-[#181824] text-white'
                                : 'bg-white text-slate-600 border border-slate-200 hover:border-[#4F46E5]'
                          }`}
                          title={isCt ? `${cls} (Class Teacher)` : cls}
                        >
                          Sec {sec} {isCt ? '★' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
