'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { StudentWebHome } from '@/components/screens/StudentWebHome';
import { SuperAdminWebDashboard } from '@/components/screens/SuperAdminWebDashboard';
import { TeacherAdminWebDashboard } from '@/components/screens/TeacherAdminWebDashboard';
import { TeacherPortalDashboard } from '@/components/screens/TeacherPortalDashboard';
import { useSchoolErp } from '@/lib/SchoolErpContext';

export default function HomePage() {
  const router = useRouter();
  const { authUser, hydrated } = useSchoolErp();

  useEffect(() => {
    if (hydrated && !authUser) {
      router.replace('/login');
    }
  }, [hydrated, authUser, router]);

  if (!hydrated || !authUser) {
    return (
      <div className="min-h-screen aurora-canvas flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#181824] border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      key={authUser.role}
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      {(authUser.role === 'student' || authUser.role === 'parent') && <StudentWebHome />}
      {authUser.role === 'teacher' && <TeacherPortalDashboard />}
      {authUser.role === 'admin' && <TeacherAdminWebDashboard />}
      {authUser.role === 'super_admin' && <SuperAdminWebDashboard />}
    </motion.div>
  );
}
