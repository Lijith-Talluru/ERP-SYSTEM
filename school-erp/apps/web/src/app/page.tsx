'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Briefcase, Globe2, GraduationCap, KeyRound, Smartphone } from 'lucide-react';
import { AbstractLogoMark } from '@/components/ds/AbstractLogoMark';
import { MobileDevicePreview } from '@/components/MobileDevicePreview';
import { AuthLoginScreen } from '@/components/screens/AuthLoginScreen';
import { StudentWebHome } from '@/components/screens/StudentWebHome';
import { SuperAdminWebDashboard } from '@/components/screens/SuperAdminWebDashboard';
import { TeacherAdminWebDashboard } from '@/components/screens/TeacherAdminWebDashboard';

type ActiveExperience = 'login' | 'web-student' | 'ios' | 'android' | 'web-teacher' | 'web-super';

const TABS: Array<{
  id: ActiveExperience;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  standaloneHref?: string;
}> = [
  { id: 'login', label: 'Login', Icon: KeyRound, standaloneHref: '/login' },
  { id: 'web-student', label: 'Student / Parent', Icon: GraduationCap, standaloneHref: '/student' },
  { id: 'ios', label: 'iOS App', Icon: Smartphone, standaloneHref: '/mobile' },
  { id: 'android', label: 'Android App', Icon: Smartphone, standaloneHref: '/mobile' },
  { id: 'web-teacher', label: 'Admin / Teacher', Icon: Briefcase, standaloneHref: '/admin' },
  { id: 'web-super', label: 'Super Admin', Icon: Globe2, standaloneHref: '/super-admin' },
];

export default function SchoolErpStudioPage() {
  const [active, setActive] = useState<ActiveExperience>('web-student');
  const currentTab = TABS.find((t) => t.id === active);

  return (
    <div className="min-h-screen youth-canvas text-[#11132E]">
      {/* Sleek Floating Pill Switcher Bar — 1:1 from reference */}
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-15 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 shrink-0">
            <AbstractLogoMark size={30} />
            <span className="hidden sm:inline rounded-full bg-[#EEF0FF] px-2.5 py-0.5 text-[11px] font-bold text-[#3730A3]">
              Oakridge School ERP
            </span>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto rounded-full bg-[#F4F5FB] p-1">
            {TABS.map(({ id, label, Icon }) => {
              const isActive = active === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActive(id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    isActive
                      ? 'bg-[#181824] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#181824]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0 hidden md:flex items-center">
            {currentTab?.standaloneHref ? (
              <Link
                href={currentTab.standaloneHref}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4F4FA] px-3 py-1.5 text-xs font-bold text-[#181824] hover:bg-[#EAE7F3] transition"
              >
                Full Screen
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] p-4 sm:p-6">
        {active === 'login' && (
          <AuthLoginScreen
            embedded
            onAuthenticated={(role) => {
              if (role === 'student' || role === 'parent') setActive('web-student');
              else if (role === 'teacher') setActive('web-teacher');
              else setActive('web-super');
            }}
          />
        )}
        {active === 'web-student' && <StudentWebHome embedded />}
        {active === 'web-teacher' && <TeacherAdminWebDashboard embedded />}
        {active === 'web-super' && <SuperAdminWebDashboard embedded />}
        {(active === 'ios' || active === 'android') && (
          <div className="flex flex-col items-center justify-center py-4">
            <MobileDevicePreview platform={active} />
          </div>
        )}
      </main>
    </div>
  );
}
